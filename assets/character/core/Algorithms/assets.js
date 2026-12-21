// A bad response is never reused. Successful files are shared within one renderer.
const files = new Map();
// Local HTTP previews may have no Web Crypto. Check for truncated or
// accidentally corrupted core downloads there as well.
const checksums = new Map([
  ['0cbe3578bf9e2bfd2a9aaac53a9a7cdf2e44ecb33851730afce806debc52fde2', 1105269968],
  ['f668185dad70c8eca15eff44345a612c84867116bd443303e65121b938381a32', 1189537044],
  ['30454407ece6f41f52c20e0dc95a7a77d9f56a523e3b4f3e78c5f768acfa6864', 100526397],
  ['929a718a30fd48a83d7d8fb586130b337b1a3fa18868878a36c39cb5707ce6c4', 2583700398],
]);
function verifyLocalCopy(bytes, digest) {
  if (!checksums.has(digest)) return;
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    table[i] = c;
  }
  let crc = 0xffffffff;
  const data = new Uint8Array(bytes);
  for (let i = 0; i < data.length; i++) crc = table[(crc ^ data[i]) & 255] ^ (crc >>> 8);
  if ((crc ^ 0xffffffff) >>> 0 !== checksums.get(digest)) throw Error('Damaged asset');
}

export function assetBytes(input, expected, digest, attempt = 0) {
  const url = new URL(input, import.meta.url);
  if (url.origin !== location.origin) throw Error('Nonlocal asset');
  const key = url.href;
  if (files.has(key)) return files.get(key);
  if (attempt) url.searchParams.set('attempt', String(attempt));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  const task = fetch(url, {
    priority: 'low',
    credentials: 'omit',
    redirect: 'error',
    signal: controller.signal,
    cache: attempt ? 'reload' : 'default',
  })
    .then(async (response) => {
      if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || ''))
        throw Error('Unavailable asset ' + url.pathname);
      const bytes = await response.arrayBuffer();
      if (!bytes.byteLength || (expected && bytes.byteLength !== expected)) throw Error('Incomplete asset');
      if (digest && !globalThis.crypto?.subtle) verifyLocalCopy(bytes, digest);
      else if (digest) {
        const hash = await crypto.subtle.digest('SHA-256', bytes);
        const actual = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
        if (actual !== digest) throw Error('Damaged asset ' + url.pathname);
      }
      return bytes;
    })
    .catch((error) => {
      files.delete(key);
      throw error;
    })
    .finally(() => clearTimeout(timer));
  files.set(key, task);
  return task;
}

export async function assetJSON(input, attempt = 0) {
  if (attempt) releaseBytes(input);
  try {
    return JSON.parse(new TextDecoder().decode(await assetBytes(input, 0, null, attempt)));
  } catch (error) {
    releaseBytes(input);
    throw error;
  }
}

export function releaseBytes(input) {
  files.delete(new URL(input, import.meta.url).href);
}

export async function verifyTextures(parser, maxSize) {
  const maps = await parser.getDependencies('texture');
  if (
    !maps.length ||
    maps.some((t) => !t?.image?.width || !t.image.height || Math.max(t.image.width, t.image.height) > maxSize)
  )
    throw Error('Texture decode failed');
}
