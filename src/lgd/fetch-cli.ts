import "dotenv/config";
import { fetchAllJewelry } from "./client";

async function main() {
  const apiKey = process.env.LGD_API_KEY;
  if (!apiKey) {
    console.error("Error: LGD_API_KEY environment variable is not set");
    process.exit(1);
  }

  console.log("[lgd] Starting jewelry fetch...");
  const items = await fetchAllJewelry(apiKey);
  console.log(`[lgd] Fetched ${items.length} items`);
  console.log(JSON.stringify(items, null, 2));
}

main().catch((err) => {
  console.error("[lgd] Fetch failed:", err.message);
  process.exit(1);
});
