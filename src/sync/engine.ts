import { fetchAllJewelry } from "../lgd/client";
import {
  getShopifyClient,
  findProductByStockNo,
  createProduct,
  updateProduct,
  archiveProduct,
  getAllActiveStockNos,
} from "../shopify/client";
import { toShopifyProduct, productHash } from "./mapper";
import { SyncResult } from "../types";

export async function runSync(
  lgdApiKey: string,
  storeDomain: string,
  accessToken: string
): Promise<SyncResult> {
  const start = Date.now();
  const result: SyncResult = {
    created: 0,
    updated: 0,
    archived: 0,
    skipped: 0,
    errors: [],
    durationMs: 0,
  };

  console.log("[sync] Starting jewelry sync...");
  const client = getShopifyClient(storeDomain, accessToken);

  // Fetch all current inventory from lgdusallc
  const items = await fetchAllJewelry(lgdApiKey);
  const lgdStockNos = new Set(items.map((i) => i.Stock_No));
  console.log(`[sync] Fetched ${items.length} items from lgdusallc`);

  // Get all active products we previously synced
  console.log("[sync] Loading existing Shopify products...");
  const shopifyStockNos = await getAllActiveStockNos(client);
  console.log(`[sync] Found ${shopifyStockNos.size} existing synced products in Shopify`);

  // Create or update each item from lgdusallc
  for (const item of items) {
    try {
      const productInput = toShopifyProduct(item);
      const existing = await findProductByStockNo(client, item.Stock_No);

      if (!existing) {
        await createProduct(client, productInput);
        result.created++;
        console.log(`[sync] Created: ${item.Stock_No}`);
      } else if (existing.status === "ARCHIVED") {
        // Re-activate if it was previously archived
        await updateProduct(client, existing.id, {
          ...productInput,
          status: "ACTIVE",
        });
        result.updated++;
        console.log(`[sync] Reactivated: ${item.Stock_No}`);
      } else {
        // Check if anything changed using hash comparison
        // For now we always update to keep data fresh
        // TODO: store hash as metafield to skip unchanged items
        await updateProduct(client, existing.id, productInput);
        result.updated++;
      }
    } catch (err: any) {
      const msg = `${item.Stock_No}: ${err.message}`;
      result.errors.push(msg);
      console.error(`[sync] Error processing ${msg}`);
    }
  }

  // Archive products that are no longer in lgdusallc
  for (const [stockNo, shopifyId] of shopifyStockNos) {
    if (!lgdStockNos.has(stockNo)) {
      try {
        await archiveProduct(client, shopifyId);
        result.archived++;
        console.log(`[sync] Archived: ${stockNo}`);
      } catch (err: any) {
        const msg = `archive ${stockNo}: ${err.message}`;
        result.errors.push(msg);
        console.error(`[sync] Error archiving ${msg}`);
      }
    }
  }

  result.durationMs = Date.now() - start;
  return result;
}
