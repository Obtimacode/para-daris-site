import React, { useEffect, useState } from "react";
import { getDocFromServer, runTransaction } from "firebase/firestore";
import { db } from "./lib/firebase";
import { services, serviceRef, readTypes } from "./Services";

export default function AdminServices({
  withDeadline,
  serviceIndex,
  selectService,
}) {
  const service = services[serviceIndex];
  const [original, setOriginal] = useState(null);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [retry, reload] = useState(0);
  const dirty = JSON.stringify(original) !== JSON.stringify(draft);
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
        setDraft(types);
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
    change(draft.map((t, i) => (i === index ? { ...t, [key]: value } : t)));
  }
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");
    const types = draft.map((t) => ({
      name: t.name.trim(),
      description: t.description.trim(),
    }));
    if (types.some((t) => !t.name || !t.description))
      return setError(
        "Renseignez le nom et la description de chaque prestation.",
      );
    setBusy(true);
    try {
      const ref = serviceRef(service.id);
      await withDeadline(
        runTransaction(db, async (tx) => {
          const snapshot = await tx.get(ref);
          const current = readTypes(snapshot, service);
          if (
            JSON.stringify(current) === JSON.stringify(types) &&
            snapshot.exists()
          )
            return;
          if (JSON.stringify(current) !== JSON.stringify(original))
            throw Error(
              "Cette rubrique a changé. Copiez vos modifications puis rechargez les prestations.",
            );
          tx.set(ref, { types });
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
      if (JSON.stringify(saved) !== JSON.stringify(types))
        throw Error(
          "Les données du serveur ont changé. Rechargez les prestations.",
        );
      setDraft(saved);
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
      if (busy || (dirty && !confirm("Abandonner les modifications en cours ?")))
        event.preventDefault();
    }
    summary?.addEventListener("click", beforeClose);
    return () => summary?.removeEventListener("click", beforeClose);
  }, [busy, dirty]);
  return (
    <form ref={editor} className="editor service-editor" onSubmit={save}>
      <h2>{service.name}</h2>
      <label>
        Service
        <select
          disabled={busy}
          value={service.id}
          onChange={(e) => {
            if (discard()) selectService(e.target.selectedIndex);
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
        <fieldset key={i} disabled={busy}>
          <label>
            Nom de la prestation
            <input
              required
              value={t.name}
              onChange={(e) => update(i, "name", e.target.value)}
            />
          </label>
          <label>
            Description complète
            <textarea
              required
              rows={5}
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
          onClick={() => change([...draft, { name: "", description: "" }])}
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
