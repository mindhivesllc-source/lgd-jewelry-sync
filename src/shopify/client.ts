import "@shopify/shopify-api/adapters/node";
import { shopifyApi, ApiVersion, Session } from "@shopify/shopify-api";
import { ShopifyProductInput } from "../types";

let _client: ReturnType<typeof buildClient> | null = null;

function buildClient(storeDomain: string, accessToken: string) {
  const shopify = shopifyApi({
    apiKey: "lgd-jewelry-sync",
    apiSecretKey: accessToken,
    adminApiAccessToken: accessToken,
    scopes: ["write_products", "read_products"],
    hostName: storeDomain,
    apiVersion: ApiVersion.January25,
    isEmbeddedApp: false,
  });

  const session = new Session({
    id: `offline_${storeDomain}`,
    shop: storeDomain,
    state: "active",
    isOnline: false,
    accessToken,
  });

  const graphql = new shopify.clients.Graphql({ session });
  return graphql;
}

export function getShopifyClient(storeDomain: string, accessToken: string) {
  if (!_client) {
    _client = buildClient(storeDomain, accessToken);
  }
  return _client;
}

export async function findProductByStockNo(
  client: ReturnType<typeof getShopifyClient>,
  stockNo: string
): Promise<{ id: string; status: string } | null> {
  const query = `
    query findByStockNo($query: String!) {
      products(first: 1, query: $query) {
        edges {
          node {
            id
            status
          }
        }
      }
    }
  `;

  const res = await client.request(query, {
    variables: { query: `tag:lgd:${stockNo}` },
  });

  const edges = (res.data as any)?.products?.edges ?? [];
  if (edges.length === 0) return null;
  return edges[0].node;
}

export async function createProduct(
  client: ReturnType<typeof getShopifyClient>,
  input: ShopifyProductInput
): Promise<string> {
  const mutation = `
    mutation createProduct($input: ProductInput!) {
      productCreate(input: $input) {
        product { id }
        userErrors { field message }
      }
    }
  `;

  const res = await client.request(mutation, { variables: { input } });
  const { product, userErrors } = (res.data as any).productCreate;

  if (userErrors?.length > 0) {
    throw new Error(`Shopify createProduct errors: ${JSON.stringify(userErrors)}`);
  }

  return product.id;
}

export async function updateProduct(
  client: ReturnType<typeof getShopifyClient>,
  id: string,
  input: Omit<ShopifyProductInput, "metafields">
): Promise<void> {
  const mutation = `
    mutation updateProduct($input: ProductInput!) {
      productUpdate(input: $input) {
        product { id }
        userErrors { field message }
      }
    }
  `;

  const res = await client.request(mutation, {
    variables: { input: { id, ...input } },
  });
  const { userErrors } = (res.data as any).productUpdate;

  if (userErrors?.length > 0) {
    throw new Error(`Shopify updateProduct errors: ${JSON.stringify(userErrors)}`);
  }
}

export async function archiveProduct(
  client: ReturnType<typeof getShopifyClient>,
  id: string
): Promise<void> {
  const mutation = `
    mutation archiveProduct($input: ProductInput!) {
      productUpdate(input: $input) {
        product { id status }
        userErrors { field message }
      }
    }
  `;

  const res = await client.request(mutation, {
    variables: { input: { id, status: "ARCHIVED" } },
  });
  const { userErrors } = (res.data as any).productUpdate;

  if (userErrors?.length > 0) {
    throw new Error(`Shopify archiveProduct errors: ${JSON.stringify(userErrors)}`);
  }
}

export async function getAllActiveStockNos(
  client: ReturnType<typeof getShopifyClient>
): Promise<Map<string, string>> {
  const stockNoToId = new Map<string, string>();
  let cursor: string | null = null;

  const query = `
    query getProducts($after: String) {
      products(first: 250, after: $after, query: "tag:lgd:* AND status:active") {
        pageInfo { hasNextPage endCursor }
        edges {
          node {
            id
            tags
          }
        }
      }
    }
  `;

  while (true) {
    const response = await client.request(query, {
      variables: { after: cursor },
    });

    const { edges, pageInfo } = (response.data as any).products as {
      edges: Array<{ node: { id: string; tags: string[] } }>;
      pageInfo: { hasNextPage: boolean; endCursor: string };
    };

    for (const { node } of edges) {
      const lgdTag = node.tags.find((t: string) => t.startsWith("lgd:"));
      if (lgdTag) {
        const stockNo = lgdTag.replace("lgd:", "");
        stockNoToId.set(stockNo, node.id);
      }
    }

    if (!pageInfo.hasNextPage) break;
    cursor = pageInfo.endCursor;
  }

  return stockNoToId;
}
