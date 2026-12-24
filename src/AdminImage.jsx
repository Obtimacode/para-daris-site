import React, { useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";

export function inlineImage(value) {
  return /^data:image\/(?:webp|jpeg);base64,[A-Za-z0-9+/]+=*$/.test(
    value || "",
  );
}

export function fitsDocument(product) {
  // Reserve space for Firestore metadata and account for all embedded images.
  return new TextEncoder().encode(JSON.stringify(product)).length <= 930 * 1024;
}

async function compress(file) {
  if (file.type && !file.type.startsWith("image/"))
    throw Error("Sélectionnez un fichier image.");
  const source = URL.createObjectURL(file);
  const image = new Image();
  const canvas = document.createElement("canvas");
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => finish(reject), 10000);
      function finish(callback) {
        clearTimeout(timeout);
        image.onload = image.onerror = null;
        callback();
      }
      image.onload = () => finish(resolve);
      image.onerror = () => finish(reject);
      image.src = source;
    });
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Canvas indisponible.");
    let scale = Math.min(
      1,
      800 / image.naturalWidth,
      1600 / image.naturalHeight,
    );
    for (let attempt = 0; attempt < 8; attempt++) {
      canvas.width = Math.max(1, Math.floor(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.floor(image.naturalHeight * scale));
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      let data = canvas.toDataURL("image/webp", 0.75);
      if (!data.startsWith("data:image/webp;")) {
        ctx.globalCompositeOperation = "destination-over";
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        data = canvas.toDataURL("image/jpeg", 0.75);
      }
      if (data.length <= 720 * 1024 && inlineImage(data)) return data;
      scale *= 0.8;
    }
  } finally {
    URL.revokeObjectURL(source);
    canvas.width = canvas.height = 0;
  }
  throw Error("Image trop volumineuse.");
}

export default function AdminImage({
  url,
  change,
  working,
  processing,
  busy,
  Picture,
}) {
  const [error, report] = useState("");
  const local = inlineImage(url);
  async function choose(event) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    processing(true);
    report("");
    try {
      await new Promise((resolve) => setTimeout(resolve, 30));
      change(await compress(file));
    } catch {
      report(
        "Impossible de préparer cette image. Essayez un fichier JPEG, PNG ou WebP.",
      );
    } finally {
      processing(false);
    }
  }
  return (
    <fieldset className="photo-control" disabled={busy || working}>
      <legend>Image du produit</legend>
      <div className="photo-layout">
        <div className="photo-preview" aria-live="polite">
          {working ? "Compression…" : <Picture url={url.trim()} />}
        </div>
        <div className="photo-options">
          <label className="primary photo-picker">
            <ImagePlus size={18} aria-hidden="true" />
            {url ? "Changer l’image" : "Choisir une image"}
            <input type="file" accept="image/*" onChange={choose} />
          </label>
          {url && (
            <button
              type="button"
              onClick={() => {
                report("");
                change("");
              }}
            >
              <Trash2 size={16} />
              Supprimer l’image
            </button>
          )}
          <small>
            {local
              ? "Image compressée · " + Math.ceil(url.length / 1024) + " Ko"
              : "Depuis votre galerie ou vos fichiers"}
          </small>
          <label>
            Ou coller un lien HTTPS
            <input
              type="url"
              placeholder="https://…"
              value={local ? "" : url}
              onChange={(e) => {
                report("");
                change(e.target.value);
              }}
            />
          </label>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
    </fieldset>
  );
}
