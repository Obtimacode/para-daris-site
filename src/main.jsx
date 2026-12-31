import { ServiceDetails } from "./Services";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/plus-jakarta-sans";
import "./style.css";
import "./editorial.css";
import { Atmosphere, useGallery, usePanel, scrollBehavior } from "./Glass";
import "./fetes.css";
import "./noel.css";
import { StoreInfo, Trust, topics } from "./Trust";
import "./refine.css";
import { DeliveryRates, deliveryZones } from "./Delivery";
import Detail, { productId, productLink } from "./Detail";
import { Snow, Corners, Holiday } from "./Noel";
import { Atelier, Services, Benefits } from "./Atelier";
import { Eye, Check, MapPin } from "lucide-react";
import { categories, categoryLabel, makeCatalog } from "./data/products";
import { loadShop } from "./catalog";
import {
  Truck,
  Heart,
  ShoppingBag,
  Search,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Banknote,
  Headset,
  Tags,
  X,
  Plus,
  Minus,
  Trash2,
  CheckCircle,
  Phone,
  MessageCircle,
  Menu,
  Sparkles,
  LayoutGrid,
} from "lucide-react";

const money = (n) =>
  n.toLocaleString("fr-MA", { maximumFractionDigits: 2 }) + " DH";
const wa = "https://wa.me/212633137906";
const priorityNavCategories = [
  ["Soins du corps", "Soin du corps"],
  ["Soins du visage", "Soins du visage"],
  ["Soins des cheveux", "Soin des cheveux"],
  ["Soin des ongles", "Soin des ongles"],
];
const navLinks = [
  ["home", "Accueil"],
  ["all", "Tous les produits"],
  ...priorityNavCategories.map(([category, label]) => [categories.indexOf(category), label]),
  ...categories.flatMap((category, index) =>
    priorityNavCategories.some(([priority]) => priority === category)
      ? []
      : [[index, categoryLabel(category)]],
  ),
  ["sale", "Promos"],
];

const categoryCoverFiles = {
  "Chaussures médicales": "chaussures-medicales.jpg",
  "Matériel orthopédique": "materiel-orthopedique.jpg",
};

function CategoryImage({ images }) {
  const [index, setIndex] = useState(0);
  const image = images[index];
  return image ? (
    <img
      alt=""
      src={image}
      loading="lazy"
      decoding="async"
      onError={() => setIndex((previous) => previous + 1)}
    />
  ) : (
    <div className="category-image-space" aria-hidden="true" />
  );
}

function ContactLinks() {
  return (
    <div className="contact-links">
      <a href="tel:+212633137906" aria-label="Appeler le +212 633-137906">
        <Phone size={16} />
        <bdi>+212 633-137906</bdi>
      </a>
      <a
        href={wa}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp au +212 633-137906"
      >
        <MessageCircle size={17} />
        WhatsApp
      </a>
    </div>
  );
}
const buildSlides = (solar) => [
  [
    "L’art du soin,",
    "au quotidien.",
    "Retrouvez vos soins préférés parmi les grandes marques de parapharmacie.",
    "Découvrir la boutique",
    "all",
  ],
  [
    "Votre peau",
    "sous le soleil",
    "Choisissez la protection solaire qui convient à votre peau.",
    "Voir les solaires",
    solar >= 0 ? solar : categories.indexOf("Soins du visage"),
  ],
  [
    "Vos essentiels",
    "à prix doux",
    "Profitez de nos offres sur une sélection de soins du quotidien.",
    "Voir les offres",
    "sale",
  ],
];
function useSaved(key, initial) {
  const [value, set] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [value]);
  return [value, set];
}
function Logo() {
  const id = React.useId();
  return (
    <span className="daris-mark">
      <img
        className="logo"
        src={import.meta.env.BASE_URL + "logo.svg?v=2"}
        alt="Daris Parapharmacie"
        width="160"
        height="75"
      />
      <svg aria-hidden="true" className="bonnet" viewBox="0 0 72 54">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0.9" y2="0.5">
            <stop stopColor="#8f1b30" />
            <stop offset=".65" stopColor="#dc3944" />
            <stop offset="1" stopColor="#aa2032" />
          </linearGradient>
        </defs>
        <path
          d="M9 35Q11 10 29 5Q42 1 62 31L19 43L24 20Q15 24 9 35Z"
          fill={"url(#" + id + ")"}
        />
        <path
          d="M19 41Q22 27 30 17Q27 29 36 36Z"
          fill="#7d1425"
          opacity=".55"
        />
        <path
          d="M17 40Q35 28 60 26Q68 25 68 34Q68 39 62 39Q42 40 23 51Q15 54 13 47Q12 43 17 40"
          fill="#fffdf6"
          stroke="#e4cfab"
          strokeWidth="1.5"
        />
        <circle cx="9" cy="34" r="8" fill="#fffdf6" stroke="#e4cfab" />
        <path
          d="M40 14L41.6 19L47 20L41.6 21.5L40 27L38.5 21.5L33 20L38.5 19Z"
          fill="#ffe4a2"
        />
      </svg>
    </span>
  );
}
function Modal({ close, drawer, children, modalRef: ref }) {
  useEffect(() => {
    const d = ref.current;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={drawer ? "drawer" : ""}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="inside">
        <button className="close" aria-label="Fermer" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}
function Quantity({ n, set }) {
  return (
    <div className="qty">
      <button aria-label="Augmenter la quantité" onClick={() => set(n + 1)}>
        <Plus />
      </button>
      {n}
      <button
        aria-label="Réduire la quantité"
        disabled={n <= 1}
        onClick={() => set(n - 1)}
      >
        <Minus />
      </button>
    </div>
  );
}
function Price({ p }) {
  return (
    <div className="price">
      {money(p.price)} {!!p.old && <del>{money(p.old)}</del>}
    </div>
  );
}
function Checkout({ items, total, discount, subtotal, complete }) {
  const [other, set] = useState(false);
  const [zoneId, setZoneId] = useState("");
  const zone = deliveryZones.find(({ id }) => id === zoneId);
  const shipping = zone && (zone.fee === 0 ? "Gratuite" : money(zone.fee));
  const finalTotal = zone ? total + zone.fee : null;
  function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (!zone) return;
    const id =
      "PD-" +
      crypto
        .getRandomValues(new Uint32Array(1))[0]
        .toString()
        .padStart(10, "0")
        .slice(-7);
    const message = [
      "*Parapharmacie Daris · Commande " + id + "*",
      "",
      "*Articles*",
      ...items.map(
        ({ p, n }) =>
          "• " +
          p.name +
          " — " +
          n +
          " × " +
          money(p.price) +
          " = " +
          money(p.price * n),
      ),
      "",
      "*Récapitulatif*",
      "Sous-total : " + money(subtotal),
      discount
        ? "DARIS2026 (−5 %) : −" + money(discount)
        : "DARIS2026 : non applicable (dès 300 DH)",
      "Zone de livraison : " + zone.name,
      "Livraison : " + shipping,
      "*Total à régler : " + money(finalTotal) + "*",
      "Paiement à la livraison",
      "",
      "*Coordonnées de livraison*",
      "Nom : " + data.name,
      "Ville : " + (data.other || data.city),
      "Téléphone : " + data.phone,
      "Adresse : " + data.address,
    ].join("\n");
    const url = wa + "?text=" + encodeURIComponent(message);
    window.open(url, "_blank", "noopener,noreferrer");
    complete({ id, url });
  }
  return (
    <form onSubmit={submit} className="grid gap-4">
      <h2>Passer commande</h2>
      <label>
        Zone de livraison
        <select
          name="zone"
          required
          value={zoneId}
          onChange={(event) => setZoneId(event.target.value)}
        >
          <option value="" disabled>
            Choisissez votre zone
          </option>
          {deliveryZones.map(({ id, name, fee }) => (
            <option key={id} value={id}>
              {name} — {money(fee)}
            </option>
          ))}
        </select>
      </label>
      <label>
        Nom et prénom
        <input required name="name" autoComplete="name" pattern=".*\S.*" />
      </label>
      <label>
        Ville
        <select
          name="city"
          required
          defaultValue=""
          onChange={(e) => set(e.target.value === "other")}
        >
          <option disabled value="">
            Choisissez une ville
          </option>
          {"Nouaceur,Casablanca,Rabat,Marrakech,Tanger,Fès,Agadir,Salé,Meknès,Oujda,Tétouan,Kénitra,El Jadida,Safi,Mohammédia"
            .split(",")
            .map((c) => (
              <option key={c}>{c}</option>
            ))}
          <option value="other">Autre ville</option>
        </select>
      </label>
      {other && (
        <label>
          Nom de la ville
          <input name="other" required pattern=".*\S.*" />
        </label>
      )}
      <label>
        Numéro de téléphone
        <input
          dir="ltr"
          type="tel"
          required
          name="phone"
          autoComplete="tel"
          placeholder="06 00 00 00 00"
          pattern="(0|\+?212)\s*[567](\s*[0-9]){8}"
          title="Saisissez un numéro de téléphone marocain valide"
        />
      </label>
      <label>
        Adresse complète
        <textarea
          required
          name="address"
          autoComplete="street-address"
          onChange={(e) =>
            e.target.setCustomValidity(
              e.target.value.trim() ? "" : "Saisissez votre adresse",
            )
          }
        />
      </label>
      <div className="summary">
        {items.map(({ p, n }) => (
          <p key={p.id}>
            {p.name} × {n}
          </p>
        ))}
        <Savings {...{ subtotal, discount }} />
        <div aria-live="polite">
          <p>Livraison : {shipping ?? "Choisissez votre zone"}</p>
          <b>
            {zone
              ? "Total à régler · " + money(finalTotal)
              : "Total hors livraison · " + money(total)}
          </b>
        </div>
      </div>
      <p>
        Vos coordonnées et votre panier seront transmis à WhatsApp à l’ouverture
        du lien. Envoyez le message à Daris pour demander confirmation. Paiement
        à la livraison.
      </p>
      <button className="primary">
        Continuer sur WhatsApp <MessageCircle />
      </button>
    </form>
  );
}
function Savings({ subtotal, discount }) {
  return (
    <>
      {discount > 0 && (
        <div className="savings">
          <p>
            Sous-total <span>{money(subtotal)}</span>
          </p>
          <p>
            DARIS2026 (−5 %) <span>−{money(discount)}</span>
          </p>
        </div>
      )}
    </>
  );
}
function imageFallback(event) {
  const img = event.target;
  if (img instanceof HTMLImageElement && !img.src.endsWith("/logo.svg")) {
    img.src = import.meta.env.BASE_URL + "logo.svg";
    img.title = "Image indisponible";
  }
}
function MobileNav({ close, children }) {
  const ref = React.useRef(null);
  useEffect(() => {
    const d = ref.current;
    const media = matchMedia("(min-width:901px)");
    d.showModal();
    document.body.style.overflow = "hidden";
    media.addEventListener("change", close);
    return () => {
      d.close();
      document.body.style.overflow = "";
      media.removeEventListener("change", close);
    };
  }, []);
  return (
    <dialog
      ref={ref}
      id="mobile-nav"
      aria-label="Navigation"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="nav-body">
        <button className="close" aria-label="Fermer le menu" onClick={close}>
          <X />
        </button>
        <Logo />
        <nav>{children}</nav>
        <ContactLinks />
      </div>
    </dialog>
  );
}
function App({ catalog }) {
  const { products, filters, maxPrice, promotions, solar, featured, categoryImages } = catalog;
  const slides = buildSlides(solar);
  const [toast, notify] = useState(null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => notify(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);
  const [cart, save] = useSaved("daris.cart", {});
  const [fav, like] = useSaved("daris.fav", []);
  const [page, setPage] = useState("home"),
    [cat, category] = useState("all"),
    [sort, order] = useState("top"),
    [max, limit] = useState(maxPrice);
  const [q, search] = useState(""),
    [term, setTerm] = useState(""),
    [menu, toggle] = useState(false);
  const [panel, show, modalRef] = usePanel(),
    [qty, setQty] = useState(1),
    [slide, setSlide] = useState(0);
  const [title, highlight, subtitle, action, target] = slides[slide];
  const items = products
    .filter((p) => cart[p.id])
    .map((p) => ({ p, n: cart[p.id] }));
  const subtotal =
    items.reduce((s, { p, n }) => s + Math.round(p.price * 100) * n, 0) / 100;
  const discount =
    subtotal >= 300 ? Math.round(Math.round(subtotal * 100) / 20) / 100 : 0;
  const total = subtotal - discount;
  function change(p, n) {
    save({ ...cart, [p.id]: n });
  }
  function add(p, n = 1) {
    change(p, (cart[p.id] || 0) + n);
    show(null);
    notify({ p, n });
  }

  const [id, setId] = useState(productId);
  const selected = products.find((p) => String(p.id) === id);
  const pending = React.useRef(null);
  function remember() {
    history.replaceState(
      { ...history.state, store: { page, cat, sort, max, term, y: scrollY } },
      "",
    );
  }
  function navigate(next, replace = false) {
    if (next === id) {
      search("");
      show(null);
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
      return;
    }
    remember();
    if (replace) history.replaceState({}, "", productLink(next));
    else history.pushState({ fromShop: true }, "", productLink(next));
    pending.current = { top: 0, behavior: scrollBehavior() };
    setId(next);
    search("");
    notify(null);
    toggle(false);
    show(null);
  }
  function back() {
    if (history.state?.fromShop) history.back();
    else navigate(null, true);
  }
  useEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    function restore(e) {
      const state = e.state?.store;
      if (state) {
        setPage(state.page);
        category(state.cat);
        order(state.sort);
        limit(state.max);
        setTerm(state.term);
      }
      search("");
      toggle(false);
      show(null);
      notify(null);
      pending.current = { top: state?.y || 0, behavior: "instant" };
      setId(productId());
    }
    window.addEventListener("popstate", restore);
    return () => {
      window.removeEventListener("popstate", restore);
      history.scrollRestoration = previous;
    };
  }, []);
  React.useLayoutEffect(() => {
    if (!pending.current) return;
    document.querySelector(".detail-copy h1")?.focus({ preventScroll: true });
    window.scrollTo(pending.current);
    pending.current = null;
  }, [id]);
  useEffect(() => {
    if (id === null) remember();
  }, [id, page, cat, sort, max, term]);
  function go(to, query = "") {
    if (id !== null) navigate(null);

    category(typeof to === "number" ? to : "all");
    setPage(typeof to === "number" ? "all" : to);
    search("");
    setTerm(query);
    order("top");
    limit(maxPrice);
    show(null);
    toggle(false);
    window.scrollTo(0, 0);
  }
  function open(p) {
    setQty(1);
    show(p);
    search("");
  }
  const clean = (s) =>
    s
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]/gu, "");
  const match = (p, t) =>
    clean([p.name, ...p.categories, p.desc].join(" ")).includes(clean(t));
  const results = products.filter((p) => match(p, q));
  const list = products
    .filter(
      (p) =>
        match(p, term) &&
        (cat === "all" || p.filterIds.includes(cat)) &&
        p.price <= max &&
        (page !== "sale" || p.old) &&
        (page !== "fav" || fav.includes(p.id)),
    )
    .sort((a, b) =>
      sort === "top" ? 0 : (a.price - b.price) * (sort === "low" ? 1 : -1),
    );
  const galleryKey = [page, cat, term, list.map((p) => p.id).join("-")].join(
    "/",
  );
  const gallery = useGallery(JSON.stringify([id, galleryKey]));
  function grid(arr, section = "catalog") {
    return (
      <div
        key={section + galleryKey}
        className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5"
      >
        {arr.map((p) => (
          <article
            key={p.id}
            onClick={(e) => {
              if (!e.target.closest("button,a")) navigate(String(p.id));
            }}
          >
            <button
              className="heart"
              aria-label={"Favoris " + p.name}
              aria-pressed={fav.includes(p.id)}
              onClick={() =>
                like(
                  fav.includes(p.id)
                    ? fav.filter((x) => x !== p.id)
                    : [...fav, p.id],
                )
              }
            >
              <Heart fill={fav.includes(p.id) ? "currentColor" : "none"} />
            </button>
            {!!p.old && (
              <span className="discount" dir="ltr">
                -{p.percent}%
              </span>
            )}
            <button
              className="quick"
              aria-label={"Aperçu rapide " + p.name}
              onClick={() => open(p)}
            >
              <Eye size={17} /> <span>Aperçu rapide</span>
            </button>
            <a
              className="product"
              href={productLink(p.id)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                navigate(String(p.id));
              }}
            >
              <img src={p.image} loading="lazy" alt={p.name} />
              <small>
                {categoryLabel(
                  cat !== "all" && p.filterIds.includes(cat)
                    ? filters[cat].split(" > ")[0]
                    : p.group,
                )}
              </small>
              <h3>{p.name}</h3>
            </a>
            <Price p={p} />
            {p.old && (
              <span className="saving">Économie de {money(p.saving)}</span>
            )}
            <button
              className="buy"
              data-added={toast?.p.id === p.id}
              onClick={() => add(p)}
            >
              {toast?.p.id === p.id ? (
                <>
                  <Check size={18} />
                  Ajouté
                </>
              ) : (
                <>
                  <ShoppingBag size={18} />
                  Ajouter au panier
                </>
              )}
            </button>
          </article>
        ))}
      </div>
    );
  }
  function heading(t, to) {
    return (
      <div className="heading">
        <h2>{t}</h2>
        <button onClick={() => go(to)}>
          Tout voir <ArrowRight size={18} />
        </button>
      </div>
    );
  }
  const links = (
    <div className="wrap">
      {navLinks.map(([to, label]) => {
        return (
          <button
            key={to}
            className={[
              (cat === "all" ? page : cat) === to && "active",
              to === "sale" && "nav-promo",
            ].filter(Boolean).join(" ")}
            onClick={() => go(to)}
          >
            {to === "all" && <LayoutGrid size={17} />}
            {to === "sale" && <Tags size={18} />}
            {label}
          </button>
        );
      })}
      <button
        onClick={() => {
          go("home");
          requestAnimationFrame(() =>
            document
              .getElementById("soins")
              ?.scrollIntoView({ behavior: scrollBehavior() }),
          );
        }}
      >
        Nos soins
      </button>
    </div>
  );
  return (
    <div
      className={selected ? "detail-page" : undefined}
      onErrorCapture={imageFallback}
    >
      <Atmosphere />
      <Snow />
      <div className="announcement">
        <button onClick={() => go("sale")}>
          <Sparkles size={15} />
          Offres de fin d’année · DARIS2026 · −5 % dès 300 DH
          <Sparkles size={15} />
        </button>
        <DeliveryRates />
      </div>
      <header>
        <Corners />
        <div className="wrap top">
          <button
            className="mobile"
            aria-label="Menu"
            aria-expanded={menu}
            aria-controls="mobile-nav"
            onClick={() => toggle(!menu)}
          >
            <Menu />
          </button>
          <button onClick={() => go("home")}>
            <Logo />
          </button>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              go("all", q.trim());
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) search("");
            }}
          >
            <Search size={21} />
            <input
              type="search"
              placeholder="Rechercher un produit, une marque…"
              value={q}
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") search("");
              }}
            />
            {q.trim() && (
              <div className="results">
                {results.slice(0, 5).map((p) => (
                  <button
                    key={p.id}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => navigate(String(p.id))}
                    type="button"
                  >
                    <img src={p.image} width="44" />
                    {p.name}
                    <b>{money(p.price)}</b>
                  </button>
                ))}
                {!results.length ? (
                  "Aucun résultat"
                ) : (
                  <button>Voir tous les résultats ({results.length})</button>
                )}
              </div>
            )}
          </form>
          <ContactLinks />
          <div className="actions">
            <button aria-label="Favoris" onClick={() => go("fav")}>
              <Heart />
            </button>
            <button
              className="cart"
              onClick={() => {
                notify(null);
                show("cart");
              }}
            >
              <span>
                <ShoppingBag />
                <i>{items.reduce((s, i) => s + i.n, 0)}</i>
              </span>
              Panier
            </button>
          </div>
        </div>
        <nav>{links}</nav>
        {menu && <MobileNav close={() => toggle(false)}>{links}</MobileNav>}
      </header>
      <main ref={gallery} className="wrap">
        {selected ? (
          <Detail
            key={id}
            p={selected}
            {...{ products, back, grid, add, Price, Quantity }}
            added={toast?.p.id === selected.id}
          />
        ) : id !== null ? (
          <div className="empty">
            <h2>Produit introuvable</h2>
            <button className="primary" onClick={back}>
              Retour à la boutique
            </button>
          </div>
        ) : page === "home" ? (
          <>
            <section className={"hero slide" + slide}>
              <Corners />
              <Atelier
                image={
                  [
                    featured[0] ?? products[0],
                    products.find((p) => p.filterIds.includes(solar)) ??
                      featured[categories.indexOf("Soins du visage")] ??
                      products[0],
                    promotions[0] ?? products[0],
                  ][slide]?.image
                }
              />
              <div className="copy" key={slide}>
                <div className="tag">
                  <MapPin size={15} /> Parapharmacie Daris · Nouaceur
                </div>
                <h1>
                  {title}
                  <br />
                  <span>{highlight}</span>
                </h1>
                <p>{subtitle}</p>
                <button className="primary" onClick={() => go(target)}>
                  {action}
                  <ArrowRight size={21} />
                </button>
              </div>
              <div className="dots">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    aria-label={"Diapositive " + (i + 1)}
                    className={i === slide ? "selected" : ""}
                    onClick={() => setSlide(i)}
                  />
                ))}
              </div>
              <div className="arrows">
                <button
                  aria-label="Précédent"
                  onClick={() => setSlide((slide + 2) % 3)}
                >
                  <ChevronLeft />
                </button>
                <button
                  aria-label="Suivant"
                  onClick={() => setSlide((slide + 1) % 3)}
                >
                  <ChevronRight />
                </button>
              </div>
            </section>
            <Services
              open={(service) => show({ id: "service-" + service.id, service })}
            />
            <Holiday open={() => go("sale")} />
            {heading("Nos catégories", "all")}
            <div className="categories">
              {categories.map((name, i) => (
                <button key={name} onClick={() => go(i)}>
                  <span>
                    {categoryLabel(name)}
                    <ArrowRight size={19} />
                  </span>
                  <CategoryImage
                    images={
                      categoryCoverFiles[name]
                        ? [
                            import.meta.env.BASE_URL +
                              "images/categories/" + categoryCoverFiles[name],
                            ...categoryImages[i],
                          ]
                        : categoryImages[i]
                    }
                  />
                </button>
              ))}
            </div>
            {heading("Notre sélection", "all")}
            {grid(
              [...new Set([...featured.filter(Boolean), ...products])].slice(
                0,
                4,
              ),
              "selection",
            )}
            {promotions.length > 0 && heading("Nos promotions", "sale")}
            {grid(promotions.slice(0, 4), "promotions")}
            <section className="features">
              {[ShieldCheck, Banknote, Headset, Truck].map((Icon, i) => (
                <a key={i} href={i === 2 ? wa : undefined}>
                  <Icon />
                  {
                    [
                      "Produits 100 % authentiques",
                      "Paiement à la livraison",
                      "Conseils gratuits",
                      "Livraison rapide",
                    ][i]
                  }
                </a>
              ))}
            </section>
          </>
        ) : (
          <>
            <div className="heading">
              <h2>
                {term
                  ? "Résultats pour « " + term + " »"
                  : page === "sale"
                    ? "Nos promotions"
                    : page === "fav"
                      ? "Favoris"
                      : "Tous les produits"}
              </h2>
              <button onClick={() => go("home")}>Accueil</button>
            </div>
            <div className="filters">
              <select
                aria-label="Catégorie"
                value={cat}
                onChange={(e) =>
                  category(e.target.value === "all" ? "all" : +e.target.value)
                }
              >
                <option value="all">Toutes les catégories</option>
                {filters.map((c, i) => (
                  <option key={c} value={i}>
                    {categoryLabel(c)}
                  </option>
                ))}
              </select>
              <label>
                Prix jusqu’à {money(max)}
                <input
                  type="range"
                  min="0"
                  max={maxPrice}
                  value={max}
                  onChange={(e) => limit(+e.target.value)}
                />
              </label>
              <select
                aria-label="Trier par"
                value={sort}
                onChange={(e) => order(e.target.value)}
              >
                <option value="top">Notre sélection</option>
                <option value="low">Prix croissant</option>
                <option value="high">Prix décroissant</option>
              </select>
            </div>
            {list.length ? (
              grid(list)
            ) : (
              <div className="empty">
                Aucun produit pour le moment
                <button className="primary" onClick={() => go("all")}>
                  Voir tous les produits
                </button>
              </div>
            )}
          </>
        )}
        <section id="contact" aria-labelledby="contact-title">
          <div>
            <h2 id="contact-title">Contactez-nous</h2>
            <StoreInfo />
            <p>Livraison en 24 à 48 h au Maroc · Paiement à la livraison</p>
          </div>
          <ContactLinks />
        </section>
      </main>

      <footer>
        <div className="wrap">
          <Logo />
          <div>
            <b>Liens utiles</b>
            <button onClick={() => go("all")}>Tous les produits</button>
            <button onClick={() => go("sale")}>Promos</button>
          </div>
          <div>
            <b>Contact</b>
            <ContactLinks />
          </div>
          <div>
            <b>Notre magasin</b>
            <StoreInfo />
            <DeliveryRates />
          </div>
        </div>
        <div className="wrap policies">
          {topics.map((topic, i) => (
            <button
              key={topic.title}
              onClick={() => show({ id: "trust-" + i, topic })}
            >
              {topic.title}
            </button>
          ))}
        </div>
      </footer>
      {toast && !panel && (
        <div role="status" key={toast.p.id} className="toast">
          <Check size={18} />
          <span>
            {toast.n} × {toast.p.name} · Ajouté au panier
          </span>
          <button
            onClick={() => {
              notify(null);
              show("cart");
            }}
          >
            Voir le panier
          </button>
        </div>
      )}
      {panel && (
        <Modal
          modalRef={modalRef}
          key={typeof panel === "string" ? panel : panel.id || "detail"}
          drawer={typeof panel === "string"}
          close={() => show(null)}
        >
          {panel.service ? (
            <ServiceDetails service={panel.service} wa={wa} />
          ) : panel.topic ? (
            <Trust topic={panel.topic}>
              <ContactLinks />
            </Trust>
          ) : panel === "cart" ? (
            <>
              <h2>Mon panier</h2>
              <Benefits amount={subtotal} money={money} />
              {items.length ? (
                <>
                  {items.map(({ p, n }) => (
                    <div key={p.id} className="row">
                      <img width="72" src={p.image} />
                      <div className="grow">
                        <b>{p.name}</b>
                        <Price p={p} />
                        <Quantity n={n} set={(v) => change(p, v)} />
                      </div>
                      <button
                        aria-label="Supprimer"
                        onClick={() => change(p, 0)}
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  ))}
                  <Savings {...{ subtotal, discount }} />
                  <DeliveryRates />
                  <div className="cart-total">
                    Total hors livraison <span>{money(total)}</span>
                  </div>
                  <button
                    className="primary w-full"
                    onClick={() => show("checkout")}
                  >
                    Passer commande <MessageCircle />
                  </button>
                  <button className="mx-auto mt-5" onClick={() => show(null)}>
                    Continuer mes achats
                  </button>
                </>
              ) : (
                <div className="empty">
                  <ShoppingBag />
                  Votre panier est vide
                  <button className="primary" onClick={() => go("all")}>
                    Découvrir la boutique
                  </button>
                </div>
              )}
              <StoreInfo />
            </>
          ) : panel === "checkout" ? (
            <>
              <Checkout
                items={items}
                total={total}
                discount={discount}
                subtotal={subtotal}
                complete={(result) => {
                  save({});
                  show(result);
                }}
              />
              <button className="mt-4" onClick={() => show("cart")}>
                Retour au panier
              </button>
            </>
          ) : panel.url ? (
            <div className="empty">
              <CheckCircle size={46} />
              <h2>Commande préparée</h2>
              <b dir="ltr">{panel.id}</b>Envoyez le message préparé sur WhatsApp
              pour transmettre votre commande à la boutique.
              <a
                className="primary"
                href={panel.url}
                target="_blank"
                rel="noreferrer"
              >
                Ouvrir WhatsApp
              </a>
            </div>
          ) : (
            <div className="details">
              <img src={panel.image} alt={panel.name} />
              <div>
                <small>{panel.categories.map(categoryLabel).join(" · ")}</small>
                <h2>{panel.name}</h2>
                <Price p={panel} />
                <p>{panel.desc}</p>
                <button
                  className="detail-back"
                  onClick={() => navigate(String(panel.id))}
                >
                  Voir la fiche produit <ArrowRight size={16} />
                </button>

                <div className="flex flex-wrap gap-3 mt-5">
                  <Quantity n={qty} set={setQty} />
                  <button
                    className="primary grow"
                    onClick={() => add(panel, qty)}
                  >
                    Ajouter au panier
                  </button>
                </div>
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

const Admin = React.lazy(() => import("./Admin"));
function Shop() {
  const [catalog, setCatalog] = useState(null);
  useEffect(() => {
    let active = true;
    loadShop().then((records) => {
      if (active) setCatalog(makeCatalog(records));
    });
    return () => {
      active = false;
    };
  }, []);
  return catalog ? <App catalog={catalog} /> : <Loading />;
}
function Loading() {
  return (
    <div className="shop-loading" role="status">
      <Logo />
      <p>Chargement…</p>
    </div>
  );
}
function Router() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const change = () => {
      setHash(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return hash === "#/admin" ? (
    <React.Suspense fallback={<Loading />}>
      <Admin />
    </React.Suspense>
  ) : (
    <Shop />
  );
}
createRoot(document.getElementById("root")).render(<Router />);
