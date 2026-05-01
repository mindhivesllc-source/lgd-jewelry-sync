import "dotenv/config";

function require_env(name: string): string {
  const val = process.env[name];
  if (!val) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return val;
}

export const config = {
  lgd: {
    apiKey: require_env("LGD_API_KEY"),
  },
  shopify: {
    storeDomain: require_env("SHOPIFY_STORE_DOMAIN"),
    accessToken: require_env("SHOPIFY_ACCESS_TOKEN"),
  },
  logLevel: process.env.LOG_LEVEL ?? "info",
};
