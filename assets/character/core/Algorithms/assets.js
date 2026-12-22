 
const files = new Map();
 
 
const checksums = new Map([
  ['0cbe3578bf9e2bfd2a9aaac53a9a7cdf2e44ecb33851730afce806debc52fde2', 1105269968],
  ['f668185dad70c8eca15eff44345a612c84867116bd443303e65121b938381a32', 1189537044],
  ['17a9e18f49fc46dc2465285acb7797dfb7f003370865c9e571a92446e8f66739', 597531412],
  ['baf090c80172dc8f98c01905ef6d632ca96d4d12623229fa9e2aca8c7a832b82', 3109770682],
  ['a6587f44be73bebb2b465d3393a322e77b40fc828004295b4882033fe1db5809', 1228094477],
  ['773262e31cdb528872e569e63cbb987be10cc14c3e7f1d56dde61ca99eb7594f', 4257767172],
  ['cb97fd1ec57f3217e0636beb40803e2d9ad7ea8510542a5d711df733e9694ddf', 3307267063],
  ['7152fc8354045b067c9540544466a8b3911b93b4998df07a250b48f3183bce74', 1255187171],
  ['cd611d6217c09d21ce39c633cf2c86a5bfc6ad9904294a7acb2a66daa1e1a525', 2645743581],
  ['88a596b5ca913afe09304eeb012fcb0b3bad15d70bb27bbfe17df891bd11eb81', 2500298713],
  ['3cae8bc6715d9e5ffba68ca4a3b9392c007e2307312e1071409e0638e6fb1dc3', 2491822174],
  ['9207da9d902e79630043f1c72978c645bee3df9327072825b684f276a38bcfb6', 55552807],
  ['545c4195423b6087233a3db6901a429d99664b4fc0f639fb4b76a520a70922bf', 1344979610],
  ['d7198f5c8b2ccececee44b223cc0d3f0c36635907a6d1f766d1fbd6e718736fd', 3135512174],
  ['9374a90674e13545f1c8c12630aa4558ea51c599652093fba81e899f8654299b', 1682097583],
  ['8d438c9402b0e0a13367e2ee1db312e21bc9388744e5f7867f6eb7c38dca6fb2', 2267380831],
  ['29cf95beec552bd1ebc15492399782c59945780b27a2dc316015d10524ffcb0d', 3762318147],
  ['0ffc10fed7bbb5a81e77de78a4d9a1b0c916db1f87a904740c53ff0c49ab4514', 1783863026],
  ['507b2738c22eab7302c985ad365cc83a37c5f97f89ff6fdee89b5f5a4a7be091', 3142979254],
  ['b6a52aae5a86da29c22d1de61f3381025227d7de27d56ba593342325e0bac152', 1377567053],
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
