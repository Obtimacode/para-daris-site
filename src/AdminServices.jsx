import React, { useEffect, useState } from "react";
import { getDocFromServer, runTransaction } from "firebase/firestore";
import { db } from "./lib/firebase";
import { services, serviceRef, readTypes } from "./Services";

function sameTypes(a, b) {
  return (
    a === b ||
    (a &&
      b &&
      a.length === b.length &&
      a.every(
        (row, i) =>
          row.name === b[i].name && row.description === b[i].description,
      ))
  );
}

function editable(types) {
  return types.map((type, position) => ({
    ...type,
    position,
    key: crypto.randomUUID(),
  }));
}

function mergeTypes(original, draft, types, current) {
  if (sameTypes(current, original) || sameTypes(current, types)) return types;
  const conflict =
    "Modification simultanée. Vos saisies sont conservées. Vérifiez les changements avant de recharger.";
  if (
    current.length !== original.length ||
    draft.length !== original.length ||
    draft.some((row, i) => row.position !== i)
  )
    throw Error(conflict);
  return types.map((row, i) => {
    const merged = { ...current[i] };
    for (const field of ["name", "description"]) {
      if (row[field] === original[i][field]) continue;
      if (
        current[i][field] !== original[i][field] &&
        current[i][field] !== row[field]
      )
        throw Error(conflict);
      merged[field] = row[field];
    }
    return merged;
  });
}

export default function AdminServices({
  withDeadline,
  serviceId,
  selectService,
}) {
  const service = services.find((item) => item.id === serviceId);
  const [original, setOriginal] = useState(null);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [retry, reload] = useState(0);
  const dirty = !sameTypes(original, draft);
  useEffect(() => {
    let active = true;
    setError("");
    setNotice("");
    setDraft(null);
    setOriginal(null);
    withDeadline(
      getDocFromServer(serviceRef(service.id)),
      "Connexion expirée. Réessayez.",
    )
      .then((snapshot) => {
        if (!active) return;
        const types = readTypes(snapshot, service);
        setOriginal(types);
        setDraft(editable(types));
      })
      .catch((err) => {
        if (active)
          setError(
            err.code === "permission-denied"
              ? "Accès refusé. Vérifiez les règles Firestore de la collection services."
              : err.message,
          );
      });
    return () => {
      active = false;
    };
  }, [service, retry]);
  function change(next) {
    setNotice("");
    setError("");
    setDraft(next);
  }
  function update(index, key, value) {
    change((rows) =>
      rows.map((t, i) => (i === index ? { ...t, [key]: value } : t)),
    );
  }
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");
    const fields = new FormData(event.currentTarget);
    const types = draft.map((t) => ({
      name: fields.get("name-" + t.key).trim(),
      description: fields.get("description-" + t.key).trim(),
    }));
    if (types.some((t) => !t.name || !t.description))
      return setError(
        "Renseignez le nom et la description de chaque prestation.",
      );
    setBusy(true);
    try {
      const ref = serviceRef(service.id);
      const committed = await withDeadline(
        runTransaction(db, async (tx) => {
          const snapshot = await tx.get(ref);
          const current = readTypes(snapshot, service);
          const merged = mergeTypes(original, draft, types, current);
          tx.set(ref, { types: merged });
          return merged;
        }),
        "Enregistrement non confirmé. Vérifiez votre connexion puis rechargez les prestations.",
      );
      const confirmed = await withDeadline(
        getDocFromServer(ref),
        "Le serveur ne confirme pas encore la sauvegarde. Rechargez les prestations.",
      );
      if (!confirmed.exists() || confirmed.metadata.hasPendingWrites)
        throw Error("Enregistrement non confirmé par Firestore.");
      const saved = readTypes(confirmed, service);
      if (!sameTypes(saved, committed))
        throw Error(
          "Les données du serveur ont changé. Rechargez les prestations.",
        );
      setDraft(editable(saved));
      setOriginal(saved);
      setNotice("Prestations enregistrées · " + service.name);
    } catch (err) {
      setError([err.code, err.message].filter(Boolean).join(" · "));
    } finally {
      setBusy(false);
    }
  }
  const discard = () =>
    !dirty || confirm("Abandonner les modifications en cours ?");
  const editor = React.useRef(null);
  useEffect(() => {
    const summary = editor.current.closest("details")?.querySelector("summary");
    function beforeClose(event) {
      if (
        busy ||
        (dirty && !confirm("Abandonner les modifications en cours ?"))
      )
        event.preventDefault();
    }
    summary?.addEventListener("click", beforeClose);
    return () => summary?.removeEventListener("click", beforeClose);
  }, [busy, dirty]);
  return (
    <form
      ref={editor}
      className="editor service-editor"
      onSubmit={save}
      noValidate
      autoComplete="off"
    >
      <h2>{service.name}</h2>
      <label>
        Service
        <select
          disabled={busy}
          value={service.id}
          onChange={(e) => {
            if (discard()) selectService(e.target.value);
          }}
        >
          {services.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>
      {draft?.map((t, i) => (
        <fieldset key={t.key} disabled={busy}>
          <label>
            Nom de la prestation
            <input
              required
              name={"name-" + t.key}
              value={t.name}
              onChange={(e) => update(i, "name", e.target.value)}
            />
          </label>
          <label>
            Description complète
            <textarea
              required
              rows={5}
              name={"description-" + t.key}
              value={t.description}
              onChange={(e) => update(i, "description", e.target.value)}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              if (
                (!t.name && !t.description) ||
                confirm("Supprimer cette prestation ?")
              )
                change(draft.filter((_, n) => n !== i));
            }}
          >
            Supprimer
          </button>
        </fieldset>
      ))}
      {draft && (
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            change([
              ...draft,
              {
                key: crypto.randomUUID(),
                position: null,
                name: "",
                description: "",
              },
            ])
          }
        >
          Ajouter une prestation
        </button>
      )}
      {error && (
        <>
          <p role="alert">{error}</p>
          <button
            type="button"
            onClick={() => {
              if (discard()) reload(retry + 1);
            }}
          >
            Recharger les prestations
          </button>
        </>
      )}
      {draft && (
        <button type="submit" className="primary" disabled={busy}>
          {busy ? "Enregistrement…" : "Enregistrer les prestations"}
        </button>
      )}
      <div role="status">{!draft && !error ? "Chargement…" : notice}</div>
    </form>
  );
}
