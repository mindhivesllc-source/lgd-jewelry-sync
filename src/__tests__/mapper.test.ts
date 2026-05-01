import { toShopifyProduct, productHash } from "../sync/mapper";
import { JewelryItem } from "../types";

const sampleItem: JewelryItem = {
  Stock_No: "LGD1002RMH",
  Subitem: "1002RMH",
  Category: "RINGS",
  Jewelry_Type: "FANCY",
  Metal_Type: "14KY",
  Casting_Wt: "0",
  Shape: "ROUND",
  Color: "DEF",
  Clarity: "VS",
  Dia_Pcs: "38",
  Dia_Wt: "2.95",
  Growth_Type: "HPHT",
  Size: "7",
  Certificate: "",
  Inhand_Pcs: "1",
  Memo_Out: "0",
  Price: "1347.71",
  Remarks: "FANCY RING 14KY DEF VS HPHT",
  Image_1: "https://example.com/1.jpg",
  Image_2: "",
  Video_1: "",
};

describe("toShopifyProduct", () => {
  it("includes Stock_No in tags as lgd: prefix", () => {
    const product = toShopifyProduct(sampleItem);
    expect(product.tags).toContain("lgd:LGD1002RMH");
  });

  it("sets status to ACTIVE", () => {
    const product = toShopifyProduct(sampleItem);
    expect(product.status).toBe("ACTIVE");
  });

  it("sets productType to Category", () => {
    const product = toShopifyProduct(sampleItem);
    expect(product.productType).toBe("RINGS");
  });

  it("sets vendor to LGD USA LLC", () => {
    const product = toShopifyProduct(sampleItem);
    expect(product.vendor).toBe("LGD USA LLC");
  });

  it("includes Stock_No metafield", () => {
    const product = toShopifyProduct(sampleItem);
    const metafield = product.metafields?.find(
      (m) => m.namespace === "lgd" && m.key === "stock_no"
    );
    expect(metafield?.value).toBe("LGD1002RMH");
  });

  it("sets variant price from item Price field", () => {
    const product = toShopifyProduct(sampleItem);
    expect(product.variants?.[0].price).toBe("1347.71");
    expect(product.variants?.[0].sku).toBe("LGD1002RMH");
  });

  it("sets variant price to 0.00 when Price is empty", () => {
    const product = toShopifyProduct({ ...sampleItem, Price: "" });
    expect(product.variants?.[0].price).toBe("0.00");
  });

  it("includes image when Image_1 is set", () => {
    const product = toShopifyProduct(sampleItem);
    expect(product.images).toHaveLength(1);
    expect(product.images?.[0].src).toBe("https://example.com/1.jpg");
  });

  it("includes all key fields in descriptionHtml", () => {
    const product = toShopifyProduct(sampleItem);
    expect(product.descriptionHtml).toContain("LGD1002RMH");
    expect(product.descriptionHtml).toContain("RINGS");
    expect(product.descriptionHtml).toContain("14KY");
    expect(product.descriptionHtml).toContain("2.95");
  });

  it("marks inhand_pcs > 0 as inventoryQuantity", () => {
    const product = toShopifyProduct(sampleItem);
    expect(product.variants?.[0].inventoryQuantity).toBe(1);
  });
});

describe("productHash", () => {
  it("produces same hash for identical items", () => {
    expect(productHash(sampleItem)).toBe(productHash({ ...sampleItem }));
  });

  it("produces different hash when Price changes", () => {
    const modified = { ...sampleItem, Price: "1500.00" };
    expect(productHash(sampleItem)).not.toBe(productHash(modified));
  });

  it("produces different hash when any field changes", () => {
    const modified = { ...sampleItem, Jewelry_Type: "CLASSIC" };
    expect(productHash(sampleItem)).not.toBe(productHash(modified));
  });
});
