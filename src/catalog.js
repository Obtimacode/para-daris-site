import { collection, getDocsFromServer } from "firebase/firestore";
import { db } from "./lib/firebase";
export const productCollection = collection(db, "products");
export const backup = async () =>
  (await import("./data/products.json")).default;
export async function readProducts() {
  const snapshot = await getDocsFromServer(productCollection);
  return snapshot.docs
    .map((doc) => {
      const r = doc.data();
      return {
        ...r,
        id: typeof r.id === "number" && String(r.id) === doc.id ? r.id : doc.id,
        categories: Array.isArray(r.categories) ? r.categories : [],
        images: Array.isArray(r.images) ? r.images : [],
        name: String(r.name ?? ""),
        regularPrice: Number(r.regularPrice) || 0,
        salePrice: Number(r.salePrice) || null,
        shortDescription: String(r.shortDescription ?? ""),
      };
    })
    .sort((a, b) =>
      String(a.id).localeCompare(String(b.id), "en", { numeric: true }),
    );
}
export async function loadShop() {
  let timer;
  try {
    const records = await Promise.race([
      readProducts(),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("Timeout")), 8000);
      }),
    ]);
    if (records.length) return records;
  } catch {
    /* The public catalogue remains available during an outage. */
  } finally {
    clearTimeout(timer);
  }
  return backup();
}
