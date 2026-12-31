import AdminServices from "./AdminServices";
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
import { categories, categoryLabel, pricing } from "./data/products";
import { productCollection, backup, readProducts } from "./catalog";
import "./admin.css";
import AdminImage, {
  inlineImage,
  fitsDocument,
  prepareImage,
} from "./AdminImage";

const marker = doc(db, "catalogMeta", "productsImport");
const dh = (n) =>
  n.toLocaleString("fr-MA", { maximumFractionDigits: 2 }) + " DH";
const logo = import.meta.env.BASE_URL + "logo.svg";
const clean = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
function validUrl(value) {
  if (inlineImage(value)) return true;
  try {
    const url = new URL(value);
    return (
      value.startsWith("https://") &&
      url.protocol === "https:" &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}
function dashboardImage(product) {
  const url = product.images?.[0]?.trim();
  if (!url || !validUrl(url)) return "";
  if (inlineImage(url)) return url;

  const pathname = new URL(url).pathname;
  const filename = pathname.split("/").pop();
  const placeholder =
    /^(?:logo\.svg|(?:placeholder|no[-_]?image|default[-_]?(?:image|product)|woocommerce-placeholder)(?:[-_]\d+x\d+)?\.(?:svg|png|jpe?g|webp|gif))$/i;
  return placeholder.test(filename) || /\/placeholder\/?$/i.test(pathname)
    ? ""
    : url;
}

function Picture({ url, onUnavailable, loading = "eager" }) {
  const [failed, fail] = useState("");
  return validUrl(url) && failed !== url ? (
    <img
      alt="Aperçu"
      loading={loading}
      src={url}
      onError={() => {
        fail(url);
        onUnavailable?.(url);
      }}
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
function priceNumber(value) {
  const text = String(value).trim().replace(",", ".");
  return /^(?:\d+\.?\d*|\.\d+)$/.test(text) ? Number(text) : NaN;
}
function Editor({ product, onCancel, run, busy }) {
  const [working, processing] = useState(false);
  const [saveError, setSaveError] = useState("");
  const originalUrl = product.images?.[0]?.trim() || "";
  const [url, setUrl] = useState(originalUrl);
  const [regular, setRegular] = useState(product.regularPrice ?? "");
  const [sale, setSale] = useState(product.salePrice ?? "");
  const original = product.categories?.[0]?.split(" > ")[0];
  const regularPrice = priceNumber(regular);
  const salePrice = String(sale).trim() === "" ? null : priceNumber(sale);
  const invalid =
    salePrice !== null &&
    (!Number.isFinite(salePrice) ||
      salePrice <= 0 ||
      salePrice >= regularPrice);
  const form = useRef(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    const node = form.current;
    if (!viewport) return;
    function resize() {
      const gap = Math.max(
        0,
        window.innerHeight - viewport.height - viewport.offsetTop,
      );
      node.style.paddingBottom = gap > 60 ? gap + 24 + "px" : "";
    }
    resize();
    viewport.addEventListener("resize", resize);
    return () => viewport.removeEventListener("resize", resize);
  }, []);
  useEffect(() => {
    if (saveError)
      form.current
        .querySelector(".save-error")
        ?.scrollIntoView({ block: "nearest" });
  }, [saveError]);
  const editing = product.id != null;
  const newRef = useRef(null);
  const selectedUrl = url.trim() || originalUrl;
  const invalidUrl = !validUrl(selectedUrl);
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
          : !Number.isFinite(regularPrice) || regularPrice <= 0
            ? "Le prix normal doit être supérieur à zéro."
            : invalid
              ? "Le prix promo doit être positif et inférieur au prix normal."
              : invalidUrl
                ? "Choisissez une image ou saisissez un lien HTTPS valide."
                : "";
    if (validation) {
      setSaveError(validation);
      return;
    }
    run(async () => {
      try {
        const ref = editing
          ? doc(productCollection, String(product.id))
          : (newRef.current ??= doc(productCollection));
        const row = {
          id: product.id ?? ref.id,
          name: data.name.trim(),
          shortDescription: data.desc.trim(),
          regularPrice,
          salePrice,
          categories:
            original === data.category ? product.categories : [data.category],
        };
        const replace = !editing || selectedUrl !== originalUrl;
        // Existing WebP data URLs must pass the JPEG-only Firestore write rule.
        const convert = selectedUrl.startsWith("data:image/webp;");
        const image =
          replace || convert ? await prepareImage(selectedUrl) : null;
        if (image) row.images = [image, ...(product.images?.slice(1) || [])];
        if (!fitsDocument({ ...product, ...row })) {
          throw Error(
            "Fiche trop volumineuse. Réduisez la description ou choisissez une image plus légère.",
          );
        }
        await withDeadline(
          editing
            ? runTransaction(db, async (tx) => {
                const current = await tx.get(ref);
                if (!current.exists()) throw Error("Produit introuvable.");
                if (image) {
                  const images = current.data().images || [];
                  if (
                    (images[0]?.trim() || "") !== originalUrl &&
                    images[0] !== image
                  ) {
                    throw Error(
                      "L’image a changé sur un autre appareil. Rechargez le produit.",
                    );
                  }
                  const updated = {
                    ...row,
                    images: [image, ...images.slice(1)],
                  };
                  if (!fitsDocument({ ...current.data(), ...updated }))
                    throw Error("Fiche trop volumineuse.");
                  tx.update(ref, updated);
                } else {
                  tx.update(ref, row);
                }
              })
            : setDoc(ref, row),
          "Confirmation en attente. Vérifiez votre connexion. Firestore peut encore enregistrer le produit.",
        );
        const saved = await withDeadline(
          getDocFromServer(ref),
          "Enregistrement à vérifier. Rechargez le produit.",
        );
        if (
          saved.metadata.hasPendingWrites ||
          !saved.exists() ||
          (image && saved.data().images?.[0] !== image)
        )
          throw Error(
            "Image non confirmée par le serveur. Rechargez le produit.",
          );
        return { ...saved.data(), id: row.id };
      } catch (error) {
        const hint =
          error.code === "permission-denied" && inlineImage(url.trim())
            ? "Vérifiez les règles Firestore pour les images intégrées ou utilisez un lien HTTPS."
            : "";
        setSaveError(
          [error.code, error.message || String(error), hint]
            .filter(Boolean)
            .join(" · "),
        );
        throw Error("editor-save-failed");
      }
    }, "Produit enregistré.");
  }
  return (
    <form ref={form} className="editor" onSubmit={save} noValidate>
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
            <option key={c} value={c}>
              {categoryLabel(c)}
            </option>
          ))}
        </select>
      </label>
      <AdminImage
        url={url}
        originalUrl={originalUrl}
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
            type="text"
            inputMode="decimal"
            required
            value={regular}
            onChange={(e) => setRegular(e.target.value)}
          />
        </label>
        <label>
          Prix promo (facultatif)
          <input
            type="text"
            inputMode="decimal"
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
        Number.isFinite(regularPrice) &&
        regularPrice > 0 && (
          <Amount regularPrice={regularPrice} salePrice={salePrice} />
        )
      )}
      {saveError && (
        <p className="save-error" role="alert">
          {saveError}
        </p>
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
    </form>
  );
}
function Dashboard({ user }) {
  const [manageServices, setManageServices] = useState(false);
  const [serviceId, selectService] = useState("laser");
  const [rows, setRows] = useState(null),
    [done, setDone] = useState(false),
    [query, search] = useState(""),
    [editing, edit] = useState(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [missingImages, setMissingImages] = useState(() => new Map());

  function markImageMissing(id, url) {
    setMissingImages((previous) => {
      if (previous.get(id) === url) return previous;
      return new Map(previous).set(id, url);
    });
  }

  async function load() {
    if (user.uid !== "lENpCZiRF2MQ2NQob3bC8bsM6pI2") throw Error("access");
    const [data, flag] = await withDeadline(
      Promise.all([readProducts(), getDocFromServer(marker)]),
      "Le catalogue ne répond pas. Vérifiez votre connexion et actualisez.",
    );
    setDone(flag.exists());
    setMissingImages(new Map());
    setRows(data);
  }
  async function run(fn, message) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (fn) {
        const saved = await fn();
        edit(null);
        setNotice(message);
        if (saved?.id != null) {
          setRows((previous) =>
            [...previous.filter((p) => p.id !== saved.id), saved].sort((a, b) =>
              String(a.id).localeCompare(String(b.id), "en", { numeric: true }),
            ),
          );
          return;
        }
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
  const searchTerm = clean(query.trim());
  const withImages = [];
  const withoutImages = [];
  for (const product of rows ?? []) {
    const searchable = clean(
      [product.name, ...product.categories, product.id].join(" "),
    );
    if (!searchable.includes(searchTerm)) continue;

    const image = dashboardImage(product);
    const available = image && missingImages.get(product.id) !== image;
    (available ? withImages : withoutImages).push({ product, image });
  }
  const shown = [...withImages, ...withoutImages];
  return (
    <div className="desk">
      <div className="admin-top">
        <img src={logo} alt="Daris" />
        <button onClick={() => signOut(auth)}>
          <LogOut size={17} />
          Déconnexion
        </button>
      </div>
      {rows && (
        <details
          className="care-manager"
          hidden={!!editing}
          onToggle={(event) => {
            setManageServices(event.currentTarget.open);
          }}
        >
          <summary>Gérer les soins en institut</summary>
          {manageServices && (
            <AdminServices
              withDeadline={withDeadline}
              key={serviceId}
              serviceId={serviceId}
              selectService={selectService}
            />
          )}
        </details>
      )}
      <div className="admin-title">
        <h1>Catalogue</h1>
        {rows && !editing && (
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
              {shown.map(({ product: p, image }) => (
                <li key={p.id}>
                  <Picture
                    url={image}
                    loading="eager"
                    onUnavailable={(url) => markImageMissing(p.id, url)}
                  />
                  <div>
                    <small>{p.categories.map(categoryLabel).join(" · ")}</small>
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
