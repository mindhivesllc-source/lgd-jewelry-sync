export interface JewelryItem {
  Stock_No: string;
  Subitem: string;
  Category: string;
  Jewelry_Type: string;
  Metal_Type: string;
  Casting_Wt: string;
  Shape: string;
  Color: string;
  Clarity: string;
  Dia_Pcs: string;
  Dia_Wt: string;
  Growth_Type: string;
  Size: string;
  Certificate: string;
  Inhand_Pcs: string;
  Memo_Out: string;
  Price: string;
  Remarks: string;
  Image_1: string;
  Image_2: string;
  Video_1: string;
  [key: string]: string | number | null | undefined;
}

export interface LgdApiResponse {
  page_no: string;
  total_page: number;
  per_page: number;
  total_results: string;
  data: JewelryItem[];
}

export interface SyncResult {
  created: number;
  updated: number;
  archived: number;
  skipped: number;
  errors: string[];
  durationMs: number;
}

export interface ShopifyProductInput {
  title: string;
  descriptionHtml: string;
  productType: string;
  tags: string[];
  status: "ACTIVE" | "ARCHIVED" | "DRAFT";
  vendor?: string;
  metafields?: MetafieldInput[];
  variants?: VariantInput[];
  images?: ImageInput[];
}

export interface VariantInput {
  price: string;
  sku: string;
  inventoryQuantity?: number;
  inventoryPolicy?: "DENY" | "CONTINUE";
}

export interface ImageInput {
  src: string;
  altText?: string;
}

export interface MetafieldInput {
  namespace: string;
  key: string;
  value: string;
  type: string;
}
