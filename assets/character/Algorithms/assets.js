// This map belongs to the current document. Reuse in-flight downloads and successful
// buffers across all consumers. A failed request is never pinned for the next try.
const files = new Map();

export function assetBytes(input, expected = 0, priority = 'auto') {
  const url = new URL(input, import.meta.url);
  if (url.origin !== location.origin) throw new Error('A local asset is required.');
  const key = url.href;
  if (!files.has(key)) {
    const pending = download(url, expected, priority).catch(error => {
      files.delete(key);
      throw error;
    });
    files.set(key, pending);
  }
  return files.get(key);
}

async function download(url, expected, priority, fresh = false) {
  try {
    const response = await fetch(url.href, {
      credentials: 'omit',
      priority,
      redirect: 'error',
      cache: fresh ? 'reload' : 'default'
    });
    if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || '')) {
      throw new Error('Unavailable asset ' + url.pathname + ' (' + response.status + ')');
    }
    const bytes = await response.arrayBuffer();
    if (!bytes.byteLength || (expected && bytes.byteLength !== expected)) {
      throw new Error('Invalid size for ' + url.pathname);
    }
    if (url.pathname.endsWith('.json')) JSON.parse(new TextDecoder().decode(bytes));
    return bytes;
  } catch (error) {
    if (fresh) throw error;
    await new Promise(resolve => setTimeout(resolve, 450));
    return download(url, expected, priority, true);
  }
}

export async function assetJSON(input) {
  return JSON.parse(new TextDecoder().decode(await assetBytes(input)));
}

export function releaseBytes(input) {
  files.delete(new URL(input, import.meta.url).href);
}
