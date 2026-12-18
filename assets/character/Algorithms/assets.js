// This map belongs to the current document. Reuse in-flight downloads and successful
// buffers across all consumers. A failed request is never pinned for the next try.
const files = new Map();

export function assetBytes(input, expected = 0, priority = 'auto') {
  const url = new URL(input, import.meta.url);
  if (url.origin !== location.origin) throw new Error('A local asset is required.');
  const key = url.href;
  if (!files.has(key)) {
    const pending = fetch(key, {
      credentials: 'omit',
      priority,
      redirect: 'error'
    })
      .then(async response => {
        if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || ''))
          throw new Error('Unavailable asset ' + url.pathname + ' (' + response.status + ')');
        const bytes = await response.arrayBuffer();
        if (!bytes.byteLength || (expected && bytes.byteLength !== expected))
          throw new Error('Invalid size for ' + url.pathname);
        return bytes;
      })
      .catch(error => {
        files.delete(key);
        throw error;
      });
    files.set(key, pending);
  }
  return files.get(key);
}

export async function assetJSON(input) {
  return JSON.parse(new TextDecoder().decode(await assetBytes(input)));
}

export function releaseBytes(input) {
  files.delete(new URL(input, import.meta.url).href);
}
