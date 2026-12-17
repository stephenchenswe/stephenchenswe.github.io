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

// A temporary network error or truncated cached response merits one fresh
// request. Consumers still share the entire attempt, including its retry.
async function download(url, expected, priority) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url.href, {
        credentials: 'omit',
        cache: attempt ? 'reload' : 'default',
        priority,
        redirect: 'error'
      });
      if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || '')) {
        throw new Error('Unavailable asset ' + url.pathname + ' (' + response.status + ')');
      }
      const data = await response.arrayBuffer();
      if (!data.byteLength || (expected && data.byteLength !== expected)) {
        throw new Error('Invalid size for ' + url.pathname);
      }
      if (/\.json$/i.test(url.pathname)) JSON.parse(new TextDecoder().decode(data));
      return data;
    } catch (error) {
      if (attempt) throw error;
      await new Promise(resolve => setTimeout(resolve, 450));
    }
  }
}

export async function assetJSON(input) {
  return JSON.parse(new TextDecoder().decode(await assetBytes(input)));
}

export function releaseBytes(input) {
  files.delete(new URL(input, import.meta.url).href);
}
