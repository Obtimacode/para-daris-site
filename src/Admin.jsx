import React, { useState, useEffect, useRef } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  setPersistence,
  browserSessionPersistence,
} from "firebase/auth";
import {
  doc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  runTransaction,
  serverTimestamp,
} from "firebase/firestore";
import {
  Plus,
  LogOut,
  Trash2,
  Pencil,
  Download,
  Search,
  Check,
  LockKeyhole,
} from "lucide-react";
import { auth, db } from "./lib/firebase";
import { categories, pricing } from "./data/products";
import { productCollection, backup, readProducts } from "./catalog";
import "./admin.css";
import AdminImage, { inlineImage, fitsDocument } from "./AdminImage";

const marker = doc(db, "catalogMeta", "productsImport");
const dh = (n) =>
  n.toLocaleString("fr-MA", { maximumFractionDigits: 2 }) + " DH";
const logo = import.meta.env.BASE_URL + "logo.svg";
const clean = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function validUrl(value) {
  if (inlineImage(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}
function Picture({ url }) {
  const [failed, fail] = useState("");
  return validUrl(url) && failed !== url ? (
    <img
      alt="Aperçu"
      loading="lazy"
      src={url}
      onError={() => fail(url)}
      referrerPolicy="no-referrer"
    />
  ) : (
    <small>{url ? "Image indisponible" : "Aperçu"}</small>
  );
}
function Amount({ regularPrice, salePrice }) {
  const { old, price, percent, saving } = pricing(+regularPrice, +salePrice);
  return (
    <div className="amount">
      <b>{dh(price)}</b>
      {old && (
        <>
          <del>{dh(old)}</del>
          <em>
            −{percent}% · {dh(saving)} économisés
          </em>
        </>
      )}
    </div>
  );
}
async function importOnce() {
  const rows = await backup();
  await runTransaction(db, async (tx) => {
    if ((await tx.get(marker)).exists()) throw Error("already");
    const refs = rows.map((p) => doc(productCollection, String(p.id)));
    const snapshots = await Promise.all(refs.map((ref) => tx.get(ref)));
    snapshots.forEach((snap, i) => {
      if (!snap.exists()) tx.set(refs[i], rows[i]);
    });
    tx.set(marker, { completedAt: serverTimestamp() });
  });
}
function Login() {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function login(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await setPersistence(auth, browserSessionPersistence);
      await signInWithEmailAndPassword(
        auth,
        data.get("email").trim(),
        data.get("password"),
      );
    } catch (e) {
      setError(
        e.code === "auth/network-request-failed"
          ? "Connexion impossible. Vérifiez votre réseau."
          : "Connexion refusée. Vérifiez vos identifiants et la configuration Firebase.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <form className="login-box" onSubmit={login}>
      <img src={logo} alt="Daris" />
      <small>
        <LockKeyhole size={14} /> Espace privé
      </small>
      <h1>Connexion</h1>
      <label>
        Adresse e-mail
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Mot de passe
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy}>
        {busy ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
async function withDeadline(operation, message) {
  let timeout;
  try {
    return await Promise.race([
      operation,
      new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error(message)), 12000);
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}
function Editor({ product, onCancel, run, busy }) {
  const [working, processing] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [url, setUrl] = useState(product.images?.[0] || "");
  const [regular, setRegular] = useState(product.regularPrice ?? "");
  const [sale, setSale] = useState(product.salePrice ?? "");
  const original = product.categories?.[0]?.split(" > ")[0];
  const invalid = sale !== "" && (+sale <= 0 || +sale >= +regular);
  const editing = product.id != null;
  const newRef = useRef(null);
  const invalidUrl = !validUrl(url.trim());
  function save(e) {
    e.preventDefault();
    if (busy) return;
    setSaveError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const validation = working
      ? "Patientez pendant la préparation de l’image."
      : !data.name.trim()
        ? "Saisissez le nom du produit."
        : !categories.includes(data.category)
          ? "Choisissez une catégorie."
          : !Number.isFinite(+regular) || +regular <= 0
            ? "Le prix normal doit être supérieur à zéro."
            : sale !== "" && (!Number.isFinite(+sale) || invalid)
              ? "Le prix promo doit être positif et inférieur au prix normal."
              : invalidUrl
                ? "Choisissez une image ou saisissez un lien HTTPS valide."
                : "";
    if (validation) {
      setSaveError(validation);
      return;
    }
    const ref = editing
      ? doc(productCollection, String(product.id))
      : (newRef.current ??= doc(productCollection));
    const row = {
      id: product.id ?? ref.id,
      name: data.name.trim(),
      shortDescription: data.desc.trim(),
      regularPrice: +regular,
      salePrice: sale === "" ? null : +sale,
      images: [url.trim(), ...(product.images?.slice(1) || [])],
      categories:
        original === data.category ? product.categories : [data.category],
    };
    if (!fitsDocument({ ...product, ...row })) {
      setSaveError(
        "Fiche trop volumineuse. Réduisez la description ou choisissez une image plus légère.",
      );
      return;
    }
    run(async () => {
      try {
        await withDeadline(
          editing ? updateDoc(ref, row) : setDoc(ref, row),
          "Confirmation en attente. Vérifiez votre connexion. Firestore peut encore enregistrer le produit.",
        );
      } catch (error) {
        if (error.code === "permission-denied") {
          setSaveError(
            inlineImage(row.images[0])
              ? "Firestore refuse cette image intégrée ou votre accès. Essayez un lien HTTPS."
              : "Firestore refuse l’enregistrement. Vérifiez votre accès et les règles applicables.",
          );
        } else {
          setSaveError(
            error.code
              ? "Enregistrement impossible. Vérifiez la connexion et réessayez."
              : error.message,
          );
        }
        throw Error("editor-save-failed");
      }
    }, "Produit enregistré.");
  }
  return (
    <form className="editor" onSubmit={save} noValidate>
      <h2>{editing ? "Modifier le produit" : "Nouveau produit"}</h2>
      <label>
        Nom du produit
        <input
          name="name"
          required
          pattern=".*\S.*"
          defaultValue={product.name}
        />
      </label>
      <label>
        Catégorie
        <select name="category" required defaultValue={original || ""}>
          <option disabled value="">
            Choisir une catégorie
          </option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <AdminImage
        url={url}
        working={working}
        processing={processing}
        busy={busy}
        Picture={Picture}
        change={(v) => {
          setSaveError("");
          setUrl(v);
        }}
      />
      {url && invalidUrl && (
        <p role="alert">Utilisez une adresse HTTPS valide.</p>
      )}
      <label>
        Description courte
        <textarea
          rows="4"
          name="desc"
          defaultValue={product.shortDescription}
        />
      </label>
      <div className="prices">
        <label>
          Prix normal (DH)
          <input
            type="number"
            step=".01"
            min=".01"
            required
            value={regular}
            onChange={(e) => setRegular(e.target.value)}
          />
        </label>
        <label>
          Prix promo (facultatif)
          <input
            type="number"
            step=".01"
            min=".01"
            value={sale}
            onChange={(e) => setSale(e.target.value)}
          />
        </label>
      </div>
      {invalid ? (
        <p role="alert">
          Le prix promo doit être positif et inférieur au prix normal.
        </p>
      ) : (
        <Amount regularPrice={regular} salePrice={sale} />
      )}
      <div className="tools">
        <button disabled={busy} className="primary">
          <Check size={18} />
          {busy ? "Enregistrement…" : "Enregistrer"}
        </button>
        <button disabled={busy} type="button" onClick={onCancel}>
          Annuler
        </button>
      </div>
      {saveError && (
        <p className="save-error" role="alert">
          {saveError}
        </p>
      )}
    </form>
  );
}
function Dashboard({ user }) {
  const [rows, setRows] = useState(null),
    [done, setDone] = useState(false),
    [query, search] = useState(""),
    [editing, edit] = useState(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  async function load() {
    if (user.uid !== "lENpCZiRF2MQ2NQob3bC8bsM6pI2") throw Error("access");
    const [data, flag] = await withDeadline(
      Promise.all([readProducts(), getDocFromServer(marker)]),
      "Le catalogue ne répond pas. Vérifiez votre connexion et actualisez.",
    );
    setDone(flag.exists());
    setRows(data);
  }
  async function run(fn, message) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (fn) {
        await fn();
        edit(null);
        setNotice(message);
      }
      await load();
    } catch (e) {
      if (e.message === "editor-save-failed") return;
      if (e.message === "already") {
        setDone(true);
        setError("Import déjà effectué. Actualisez la liste.");
      } else if (e.message === "access" || e.code === "permission-denied") {
        setRows(null);
        setError(
          "Accès refusé. Vérifiez le compte administrateur et les règles Firestore.",
        );
      } else
        setError(
          "Opération interrompue. Vérifiez la connexion et actualisez le catalogue.",
        );
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    run();
  }, []);
  const shown = rows?.filter((p) =>
    clean([p.name, ...p.categories, p.id].join(" ")).includes(
      clean(query.trim()),
    ),
  );
  return (
    <div className="desk">
      <div className="admin-top">
        <img src={logo} alt="Daris" />
        <button onClick={() => signOut(auth)}>
          <LogOut size={17} />
          Déconnexion
        </button>
      </div>
      <div className="admin-title">
        <h1>Catalogue</h1>
        {rows && (
          <div className="tools">
            <button
              disabled={busy || done}
              onClick={() => {
                if (
                  confirm(
                    "Importer les produits manquants une seule fois, sans modifier les fiches existantes ?",
                  )
                )
                  run(importOnce, "Import terminé.");
              }}
            >
              <Download size={17} />
              {done ? "Import terminé" : "Importer products.json"}
            </button>
            <button
              disabled={busy}
              className="primary"
              onClick={() => {
                edit({});
                setNotice("");
              }}
            >
              <Plus size={17} />
              Ajouter un produit
            </button>
          </div>
        )}
      </div>
      {error && (
        <p role="alert">
          {error} <button onClick={() => run()}>Actualiser</button>
        </p>
      )}
      <p role="status">{busy ? "Opération en cours…" : notice}</p>
      {rows &&
        (editing ? (
          <Editor
            key={editing.id || "new"}
            product={editing}
            run={run}
            busy={busy}
            onCancel={() => edit(null)}
          />
        ) : (
          <>
            <div className="admin-search">
              <Search size={19} />
              <input
                type="search"
                value={query}
                onChange={(e) => search(e.target.value)}
                placeholder="Rechercher un produit, une catégorie…"
              />
              <b>
                {shown.length} / {rows.length}
              </b>
            </div>
            <ul>
              {shown.map((p) => (
                <li key={p.id}>
                  <Picture url={p.images[0]} />
                  <div>
                    <small>{p.categories.join(" · ")}</small>
                    <h3>{p.name}</h3>
                  </div>
                  <Amount {...p} />
                  <div className="tools">
                    <button
                      aria-label={"Modifier " + p.name}
                      disabled={busy}
                      onClick={() => {
                        edit(p);
                        setNotice("");
                        window.scrollTo(0, 0);
                      }}
                    >
                      <Pencil size={18} />
                    </button>
                    <button
                      aria-label={"Supprimer " + p.name}
                      disabled={busy}
                      onClick={() => {
                        if (
                          confirm(
                            "Supprimer définitivement « " + p.name + " » ?",
                          )
                        )
                          run(
                            () =>
                              deleteDoc(doc(productCollection, String(p.id))),
                            "Produit supprimé.",
                          );
                      }}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {!shown.length && (
              <p>
                {rows.length
                  ? "Aucun résultat."
                  : "Catalogue Firestore vide. La boutique utilise la copie locale."}
              </p>
            )}
          </>
        ))}
    </div>
  );
}
export default function Admin() {
  const [user, setUser] = useState(undefined);
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  return (
    <div className="admin">
      {user === undefined ? (
        <p>Chargement…</p>
      ) : user ? (
        <Dashboard key={user.uid} user={user} />
      ) : (
        <Login />
      )}
    </div>
  );
}
