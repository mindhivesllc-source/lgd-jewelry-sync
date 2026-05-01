import { JewelryItem, LgdApiResponse } from "../types";

const BASE_URL = "https://lgdusallc.com/developer-api";

export async function fetchAllJewelry(apiKey: string): Promise<JewelryItem[]> {
  const allItems: JewelryItem[] = [];
  let page = 1;
  let totalPages = 1;

  while (page <= totalPages) {
    const url = `${BASE_URL}/jewelry?type=all&page=${page}&key=${apiKey}`;
    const res = await fetch(url);

    if (!res.ok) {
      throw new Error(
        `lgdusallc API error on page ${page}: ${res.status} ${res.statusText}`
      );
    }

    const body = (await res.json()) as LgdApiResponse;

    if (page === 1) {
      totalPages = body.total_page;
      console.log(
        `[lgd] Fetching ${body.total_results} jewelry items across ${totalPages} page(s)`
      );
    }

    allItems.push(...body.data);
    page++;
  }

  return allItems;
}
