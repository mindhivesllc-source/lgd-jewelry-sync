import { JewelryItem, ShopifyProductInput } from "../types";

export function toShopifyProduct(item: JewelryItem): ShopifyProductInput {
  const stockNo = item.Stock_No;
  const category = item.Category ?? "Jewelry";
  const jewelryType = item.Jewelry_Type ?? "";
  const metalType = item.Metal_Type ?? "";
  const subitem = item.Subitem ?? "";

  // Build a descriptive title: e.g. "RINGS — FANCY — 14KY"
  const titleParts = [category, jewelryType, metalType].filter(Boolean);
  const title = titleParts.join(" — ") || stockNo;

  const descriptionRows: [string, string][] = [
    ["Stock No", stockNo],
    ["Category", category],
    ["Type", jewelryType],
    ["Metal", metalType],
    ["Shape", item.Shape],
    ["Color", item.Color],
    ["Clarity", item.Clarity],
    ["Diamond Weight", item.Dia_Wt ? `${item.Dia_Wt} cts` : ""],
    ["Diamond Pieces", item.Dia_Pcs],
    ["Growth Type", item.Growth_Type],
    ["Size", item.Size],
    ["Certificate", item.Certificate],
    ["Remarks", item.Remarks],
  ].filter(([, v]) => v != null && v !== "") as [string, string][];

  const rows = descriptionRows
    .map(([k, v]) => `<tr><td><strong>${k}</strong></td><td>${v}</td></tr>`)
    .join("");
  const descriptionHtml = `<table>${rows}</table>`;

  // Tags for searchability and sync tracking
  const tags = [
    `lgd:${stockNo}`,
    category ? `category:${category}` : "",
    jewelryType ? `type:${jewelryType}` : "",
    metalType ? `metal:${metalType}` : "",
    item.Shape ? `shape:${item.Shape}` : "",
    item.Growth_Type ? `growth:${item.Growth_Type}` : "",
  ].filter(Boolean) as string[];

  // Images
  const images = [item.Image_1, item.Image_2]
    .filter(Boolean)
    .map((src, i) => ({ src, altText: `${title} ${i === 0 ? "front" : "side"}` }));

  // Price — use 0.00 as a safe default if not set
  const price = item.Price && parseFloat(item.Price) > 0
    ? parseFloat(item.Price).toFixed(2)
    : "0.00";

  const inStock = parseInt(item.Inhand_Pcs ?? "0") > 0;

  return {
    title,
    descriptionHtml,
    productType: category,
    vendor: "LGD USA LLC",
    tags,
    status: "ACTIVE",
    metafields: [
      { namespace: "lgd", key: "stock_no", value: stockNo, type: "single_line_text_field" },
      { namespace: "lgd", key: "metal_type", value: metalType, type: "single_line_text_field" },
      { namespace: "lgd", key: "growth_type", value: item.Growth_Type ?? "", type: "single_line_text_field" },
      { namespace: "lgd", key: "dia_wt", value: item.Dia_Wt ?? "", type: "single_line_text_field" },
    ],
    variants: [
      {
        price,
        sku: stockNo,
        inventoryQuantity: inStock ? parseInt(item.Inhand_Pcs) : 0,
        inventoryPolicy: inStock ? "DENY" : "CONTINUE",
      },
    ],
    ...(images.length > 0 ? { images } : {}),
  };
}

export function productHash(item: JewelryItem): string {
  // Stable string over all fields — used to detect changes between syncs
  return Object.entries(item)
    .filter(([, v]) => v != null)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("|");
}
