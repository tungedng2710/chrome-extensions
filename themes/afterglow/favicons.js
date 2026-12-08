const endpoint = globalThis.chrome?.runtime?.getURL?.("/_favicon/");
let placeholderRequest;

function faviconUrl(pageUrl, fallbackToHost = false) {
  const url = new URL(endpoint);
  url.searchParams.set("pageUrl", pageUrl);
  url.searchParams.set("size", "64");
  if (fallbackToHost) url.searchParams.set("fallbackToHost", "1");
  return url.href;
}

async function readFavicon(url) {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (response.ok) return new Uint8Array(await response.arrayBuffer());
  } catch {
    // The site or bundled icon is still available if Chrome's cache is inaccessible.
  }
}

export async function getCachedFavicon(pageUrl) {
  if (!endpoint) return;

  // Chrome returns a generic globe on a cache miss. Sample it using an unvisited URL.
  placeholderRequest ??= readFavicon(faviconUrl("https://afterglow-favicon-placeholder.invalid/")).then((bytes) => {
    if (!bytes) placeholderRequest = undefined;
    return bytes;
  });
  const url = faviconUrl(pageUrl, true);
  const [placeholder, bytes] = await Promise.all([placeholderRequest, readFavicon(url)]);
  if (!placeholder || !bytes) return;

  if (bytes.length !== placeholder.length || bytes.some((byte, index) => byte !== placeholder[index])) {
    return url;
  }
}
