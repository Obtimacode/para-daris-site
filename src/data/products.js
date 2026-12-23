import records from "./products.json";

const parent = (path) => path.split(" > ")[0];
export const categories = [
  ...new Set(records.flatMap((r) => r.categories.map(parent))),
];
export const filters = [
  ...categories,
  ...new Set(
    records.flatMap((r) => r.categories.filter((c) => c.includes(" > "))),
  ),
];

function plainText(value) {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/\\[rn]/g, " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&gt;", ">")
    .replace(/\s+/g, " ")
    .trim();
}
export const products = records.map((r) => {
  const price = r.salePrice ?? r.regularPrice;
  return {
    ...r,
    price,
    old: price < r.regularPrice ? r.regularPrice : null,
    image: r.images[0],
    group: parent(r.categories[0]),
    desc: plainText(r.shortDescription),
    filterIds: r.categories.flatMap((path) => [
      filters.indexOf(path),
      filters.indexOf(parent(path)),
    ]),
  };
});
export const maxPrice = Math.ceil(
  Math.max(...products.map((p) => p.regularPrice)),
);
export const promotions = products.filter((p) => p.old);
export const solar = filters.findIndex((c) => c.includes("Protection Solaire"));
export const featured = categories.map((_, i) =>
  products.find((p) => p.filterIds.includes(i)),
);
