# lgd-jewelry-sync

Hourly inventory sync from lgdusallc.com to Shopify. Pulls all jewelry items via the lgdusallc Jewelry API and creates, updates, or archives corresponding Shopify products.

## How It Works

1. Fetches all jewelry items from `lgdusallc.com/developer-api/jewelry?type=all`
2. Compares against existing Shopify products (identified by `lgd:<Stock_No>` tag)
3. Creates new products, updates changed ones, archives removed ones
4. Runs hourly on Railway

## Setup

### 1. Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

| Variable | Description |
|----------|-------------|
| `LGD_API_KEY` | lgdusallc.com API key |
| `SHOPIFY_STORE_DOMAIN` | Your store domain (e.g. `your-store.myshopify.com`) |
| `SHOPIFY_ACCESS_TOKEN` | Shopify Admin API access token (`shpat_...`) |

### 2. Get Shopify Access Token

1. In Shopify Admin → Apps → Develop apps
2. Create an app, enable Admin API with scopes: `write_products`, `read_products`
3. Install the app and copy the access token

### 3. Install & Build

```bash
npm install
npm run build
```

### 4. Test the lgdusallc Fetch

```bash
npm run fetch
```

Prints all jewelry items as JSON. Should show 1000+ items.

### 5. Run a Sync

```bash
npm run sync
```

### 6. Deploy to Railway

```bash
railway login
railway init
railway up
```

Set the environment variables in the Railway dashboard, then the cron triggers automatically every hour.

## Development

```bash
npm test          # run unit tests
npm run lint      # type-check
npm run fetch     # test lgdusallc connection
```

## Architecture

```
src/
  config.ts           # env var loading (fails fast if missing)
  types.ts            # shared types
  index.ts            # entrypoint
  lgd/
    client.ts         # lgdusallc API client (paginated fetch)
    fetch-cli.ts      # standalone fetch CLI
  shopify/
    client.ts         # Shopify GraphQL Admin API client
  sync/
    engine.ts         # sync orchestration (create/update/archive)
    mapper.ts         # lgdusallc → Shopify field mapping
  __tests__/
    mapper.test.ts    # unit tests for mapping and change detection
```

## Product Identification

Each Shopify product synced from lgdusallc gets:
- Tag: `lgd:<Stock_No>` — used for fast lookup
- Metafield: `lgd.stock_no` — for display and filtering
