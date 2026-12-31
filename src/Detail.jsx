import React, { useState, useMemo } from "react";
import {
  ArrowLeft,
  ShoppingBag,
  Truck,
  Check,
  MessageCircle,
} from "lucide-react";
import "./detail.css";
import { DeliveryRates } from "./Delivery";
import { categoryLabel } from "./data/products";

export function productId() {
  return new URLSearchParams(location.search).get("product");
}
export function productLink(id) {
  const url = new URL(location.href);
  url.hash = "";
  if (id == null) url.searchParams.delete("product");
  else url.searchParams.set("product", id);
  return url.pathname + url.search;
}
const keywords = (name) =>
  new Set(
    name
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu)
      ?.filter(
        (w) =>
          w.length > 2 &&
          !["les", "des", "pour", "avec", "aux", "une", "sur"].includes(w),
      ),
  );
function similar(p, products) {
  const words = keywords(p.name);
  const groups = new Set(
    p.categories.map((path) => path.split(" > ")[0]).filter(Boolean),
  );
  return products
    .filter((item) => item.id !== p.id)
    .map((item) => {
      const same = item.categories.some((path) =>
        groups.has(path.split(" > ")[0]),
      );
      const tokens = keywords(item.name);
      const matches = [...tokens].filter((word) => words.has(word)).length;
      return {
        item,
        same,
        score: matches / Math.max(1, words.size + tokens.size - matches),
      };
    })
    .sort((a, b) => Number(b.same) - Number(a.same) || b.score - a.score)
    .slice(0, 8)
    .map((entry) => entry.item);
}

export default function Detail({
  p,
  products,
  back,
  grid,
  add,
  Price,
  Quantity,
  added,
}) {
  const [index, select] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const related = useMemo(() => similar(p, products), [p, products]);
  const images = [...new Set([p.image, ...p.images].filter(Boolean))];
  return (
    <>
      <button className="detail-back" onClick={back}>
        <ArrowLeft size={18} />
        Retour
      </button>
      <section className="detail-layout">
        <div>
          <div className="detail-photo">
            {!!p.old && <span className="discount">−{p.percent}%</span>}
            <img
              key={index}
              src={images[index]}
              alt={p.name}
              fetchPriority="high"
            />
          </div>
          {images.length > 1 && (
            <div className="detail-thumbs">
              {images.map((src, i) => (
                <button
                  key={i}
                  aria-label={"Photo " + (i + 1)}
                  aria-pressed={index === i}
                  onClick={() => select(i)}
                >
                  <img src={src} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="detail-copy">
          <small>{p.categories.map(categoryLabel).join(" · ")}</small>
          <h1 tabIndex={-1}>{p.name}</h1>
          <Price p={p} />
          <div className="detail-availability">
            <MessageCircle size={16} />
            Disponibilité à confirmer sur WhatsApp
          </div>
          <div className="detail-actions">
            <Quantity n={quantity} set={setQuantity} />
            <button className="primary" onClick={() => add(p, quantity)}>
              {added ? (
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
          </div>
          <div className="detail-delivery">
            <Truck size={18} />
            Livraison en 24 à 48 h · Paiement à la livraison
          </div>
          <DeliveryRates />
          <h3>Description</h3>
          <p>
            {p.desc ||
              "Contactez-nous sur WhatsApp pour plus de renseignements sur ce produit."}
          </p>
        </div>
      </section>
      {!!related.length && (
        <section className="detail-related">
          <h2>Produits similaires</h2>
          {grid(related, "related")}
        </section>
      )}
    </>
  );
}
