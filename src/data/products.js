const parent = (path) => path.split(" > ")[0];
export const categories = [
  "Soins de bébé",
  "Soin des ongles",
  "Soins du visage",
  "Soins des cheveux",
  "Hygiène dentaire",
  "Compléments alimentaires",
  "Matériel orthopédique",
  "Chaussures médicales",
  "Diabétologie",
  "Soins du corps",
  "Le maquillage",
];
export const categoryLabel = (path) =>
  path.replace(/^Le maquillage(?= > |$)/, "Maquillage");

function plainText(value) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\\[rn]/g, " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&gt;", ">")
    .replace(/\s+/g, " ")
    .trim();
}

export function pricing(regularPrice, salePrice) {
  const valid = salePrice > 0 && salePrice < regularPrice;
  const saving = valid ? Math.round((regularPrice - salePrice) * 100) / 100 : 0;
  return {
    price: valid ? salePrice : regularPrice,
    old: valid ? regularPrice : null,
    saving,
    percent: valid ? Math.round((saving / regularPrice) * 100) : 0,
  };
}
export function makeCatalog(records) {
  const filters = [
    ...categories,
    ...categories.flatMap((root) => [
      ...new Set(
        records.flatMap((r) =>
          r.categories.filter((path) => path.startsWith(root + " > ")),
        ),
      ),
    ]),
  ];

  const products = records.map((r) => {
    return {
      ...r,
      ...pricing(r.regularPrice, r.salePrice),
      image: r.images[0] || import.meta.env.BASE_URL + "logo.svg",
      group: parent(r.categories[0] || ""),
      desc: plainText(r.shortDescription),
      filterIds: r.categories.flatMap((path) => [
        filters.indexOf(path),
        filters.indexOf(parent(path)),
      ]),
    };
  });
  const maxPrice = Math.ceil(Math.max(...products.map((p) => p.regularPrice)));
  const promotions = products.filter((p) => p.old);
  const solar = filters.findIndex((c) => c.includes("Protection Solaire"));
  const featured = categories.map((_, i) =>
    products.find((p) => p.filterIds.includes(i)),
  );

  const categoryImages = categories.map((_, index) => {
    const images = products
      .filter((product) => product.filterIds.includes(index))
      .map((product) => product.images[0]?.trim())
      .filter((image) => /^(?:data:image\/(?:jpeg|webp);base64,|https:\/\/)/.test(image ?? ""));
    const embedded = images.filter((image) => image.startsWith("data:"));
    const linked = images.filter((image) => image.startsWith("https:"));
    return [...new Set([...embedded, ...linked])];
  });

  return { products, filters, maxPrice, promotions, solar, featured, categoryImages };
}
