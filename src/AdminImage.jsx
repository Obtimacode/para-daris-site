import React, { useId, useState } from "react";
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

export async function prepareImage(value) {
  if (inlineImage(value) && value.startsWith("data:image/jpeg;")) return value;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  let blob;
  try {
    const response = await fetch(value, {
      signal: controller.signal,
      referrerPolicy: "no-referrer",
      credentials: "omit",
    });
    if (
      !response.ok ||
      !response.headers.get("content-type")?.startsWith("image/")
    ) {
      throw Error("Invalid image");
    }
    blob = await response.blob();
  } catch {
    throw Error(
      "Impossible d’importer cette image. Choisissez le fichier sur votre appareil ou un lien direct accessible.",
    );
  } finally {
    clearTimeout(timer);
  }
  return compress(blob);
}

async function compress(file) {
  if (file.type && !file.type.startsWith("image/"))
    throw Error("Sélectionnez un fichier image.");
  const source = URL.createObjectURL(file);
  const image = new Image();
  const canvas = document.createElement("canvas");
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => finish(false), 10000);
      function finish(ok) {
        clearTimeout(timeout);
        image.onload = image.onerror = null;
        if (ok) resolve();
        else reject(Error("Image illisible. Essayez un fichier JPEG ou PNG."));
      }
      image.onload = () => finish(true);
      image.onerror = () => finish(false);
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
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = await new Promise((resolve, reject) => {
        const timer = setTimeout(
          () => reject(Error("Compression trop longue.")),
          10000,
        );
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              clearTimeout(timer);
              reject(Error("JPEG indisponible."));
              return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
              clearTimeout(timer);
              reader.result
                ? resolve(reader.result)
                : reject(Error("Lecture impossible."));
            };
            reader.readAsDataURL(blob);
          },
          "image/jpeg",
          0.72,
        );
      });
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
  originalUrl,
}) {
  const [error, report] = useState("");
  const id = useId();
  const local = inlineImage(url);
  async function choose(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    processing(true);
    report("");
    try {
      await new Promise((resolve) => setTimeout(resolve, 30));
      change(await compress(file));
    } catch {
      report(
        "Image illisible ou trop grande. Pour un fichier HEIC, exportez-le en JPEG ou PNG et réessayez.",
      );
    } finally {
      input.value = "";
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
          <label
            htmlFor={id}
            className="primary photo-picker"
            role="button"
            tabIndex={busy || working ? -1 : 0}
            aria-disabled={busy || working}
            onKeyDown={(event) => {
              if (
                !busy &&
                !working &&
                (event.key === "Enter" || event.key === " ")
              ) {
                event.preventDefault();
                event.currentTarget.click();
              }
            }}
          >
            <ImagePlus size={18} aria-hidden="true" />
            <span>
              {working
                ? "Compression…"
                : url
                  ? "Changer l’image"
                  : "Choisir une image"}
            </span>
            <input
              id={id}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={choose}
            />
          </label>
          {url && url !== originalUrl && (
            <button
              type="button"
              onClick={() => {
                report("");
                change(originalUrl || "");
              }}
            >
              <Trash2 size={16} />
              {originalUrl ? "Rétablir l’image actuelle" : "Supprimer l’image"}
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
          {originalUrl && !url.trim() && (
            <small>L’image actuelle sera conservée.</small>
          )}
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
    </fieldset>
  );
}
