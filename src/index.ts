import { config } from "./config";
import { runSync } from "./sync/engine";

async function main() {
  console.log(`[main] lgd-jewelry-sync starting at ${new Date().toISOString()}`);

  const result = await runSync(
    config.lgd.apiKey,
    config.shopify.storeDomain,
    config.shopify.accessToken
  );

  console.log("\n[main] Sync complete:");
  console.log(`  Created:  ${result.created}`);
  console.log(`  Updated:  ${result.updated}`);
  console.log(`  Archived: ${result.archived}`);
  console.log(`  Skipped:  ${result.skipped}`);
  console.log(`  Errors:   ${result.errors.length}`);
  console.log(`  Duration: ${result.durationMs}ms`);

  if (result.errors.length > 0) {
    console.error("\n[main] Errors encountered:");
    result.errors.forEach((e) => console.error("  -", e));
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("[main] Fatal error:", err.message);
  process.exit(1);
});
