import { compressed } from './transfers.js?v=777';
import { decodeMesh, packed } from './geometry.js?v=777';
const files = new Map(), warm = new Map();
let retained = 0;
function forget(key) {
  if (warm.has(key)) {
    retained -= warm.get(key);
    warm.delete(key)
  }
  files.delete(key);
}

const checksums = new Map([
  ['57de115f30309753426c193bf171ca6fb152047ef7f122ecae66de477f40114f', 1185735713],
  ['09613e3f1fbb582ca1e8f987c1a67917cb74031ffc9e478d2fbac1329f9a2fe4', 1058074537],
  ['bcdc7d4a0cae6f81c8b761e491b76466c78c8b0bdfe582a718c40a2c7d1d9c3a', 165507598],
  ['7912d0a994cc9a87190fedf51562524033d40756817e80fdf04f5e2153ac2689', 2439908291],
  ['1296e991546084a3851cb262ad3a62515332107dc3f70f773a2230af60e195b4', 209030402],
  ['cafe7a3ae838387ccd42c3f2311c48757e617ea1fc7c2bb24949b8b56a435f93', 2461449862],
  ['7ee6054783e0bc38e1e1fdebc8e99e1311dfd495f974a81e6e45982f29dddb2b', 756254995],
  ['079d55cb832106348cc1d909138bf4efb371df6e84a922a83eb5578b433e012a', 3637312812],
  ['f3b339eab2715e16ab848eb0df7035d34382b43003473fa41cfeac6815bca905', 279898680],
  ['091c06e31b66aa88e1ac400bd139f1aaa34ce3dfa4fcd78da743d225928f995a', 1670422050],
  ['5982556d10e4c7d9713bd23c3471f65e6b2c81460ba89efaf4de51c0ce166b34', 1787547885],
  ['f71cb943b9d4514e19cfe5b8213594f4ddd877f8271a80f1827f2ffad54f67e2', 2969172639],
  ['436a736bf0d051b788846e4aff8eb9dc13dc37c02ac719d0412bf2e8821c718f', 536794274],
  ['3683a127cb8112a2b61b510294ed4e82de712792a0112bcfe0468f517bbe03f2', 1482748246],
  ['1046d3dee2260d09a8f711d84d6b0813648f059e07f665d70042001bd0cb2e55', 2216525191],
  ['234fb781bed4285f6231f49b375b7d50a19225560863cd648f75801618aa3650', 646998229],
  ['f9fc5446f86e951569038e542e45067a21ce0be09d078ad1f2ff967537c83734', 251526678],
  ['5f254373fe2beccd0a4ba8dea2acf660eb8d11ccd50a0baa2e4e17d7366d8d6f', 440367553],
  ['17fdcba228188590f6b65f206f94de5b9392c5c83f5ef14aaaf24e7dbd0c6b8d', 850989561],
  ['cc42b07a686659a57b531def8fab02975e57648a2200c5df13181670d2ab5edb', 2547083170],
  ['0e33267b7201f8fcfc8c932ea251ba24642617d5afa9480f9faa6d6da4958cd8', 4195810633],
  ['279d8ed7a80a206a7a02cbf9a2b711aeacfe51566905c767fc61d10ffd0d2fe5', 103977165],
  ['50d7f60a3722f4c17938b780a16940996c38acc654492ec4aae5a49f563cd33e', 4013045031],
  ['1ade8f9c96387c786135c58c953cec19d60eee5b622b06f3cfcc4d4e23c9fd5d', 2739703720],
  ['3c87bf04b20608e5f467f646b6d2b977cdbf9453985ef18fed62a63f88245745', 2256859478],
  ['6b58fc7da427071805c45e4069e7b644de5d4fff5dd73de77fd9323f5ccdab44', 496283055],
  ['7228381f703220fc13deb03fcd4cd0d265a755d53f3878f1a870060fe92eb705', 1253275029],
  ['d4519d736aeb36a0650ca707e3950b67f7c2f80ffa70601c654987633024c0e3', 3913496951],
  ['2dea3c6efdbe091792bc383fc8c6cd2e50a84d9a8bf2b4fce0dc1a0d47056b5a', 3592139244],
  ['9f5c81c6feb9bb3cdf47fb87fffac8db3dccd2153a3030931659ad8b4b53ceab', 2969226595],
  ['024f9eb64ba527ee42705c3d7a84196d833e2f4ca19b9f1fc27f78f08b3473d2', 2286300611],
  ['b291850b95f1b98cb5139549ffc787c303e31ace8033e9f3788b065af4fd399c', 702739955],
  ['37b286f0c12ab9a178042ed7608730cf921f47c598d958c28377086a9b1d1f79', 205985805],
  ['24ace3f43ab49bf35abb8f6ceccbd911a448efa758a09344af98564fc4c8d3b4', 701103879],
  ['89a6b042b27b68c7e10279341db5af79f1f9ac3f574eb91d5a5107685412f724', 3578894075],
  ['3015ee02a17d64295ed231d3128d1f8096d2902ac71ceffac820ada92d9f1790', 4270031296],
  ['81ef7f76dd11d456728ae758d9b7774274321817a7635811df4b8814718fbb3e', 2495841001],
  ['5fb55adcf2abf2fc1aaba6009e20f2e77de869f3b8d20fe7a27416b4c7ec32a8', 168460538],
  ['c8a07a114415d530b2d7f99584eb222f559a5818986c71dfd4efa6d2bf5dca5f', 3532369909],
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
  ['5e62ae245e8118f138b2ece7a8cfb2e28768811a9e721e209ba4f365edc04d67', 389542183],
  ['17a9e18f49fc46dc2465285acb7797dfb7f003370865c9e571a92446e8f66739', 597531412],
  ['f668185dad70c8eca15eff44345a612c84867116bd443303e65121b938381a32', 1189537044],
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

const decodeTimeout = url => /\.(glb|vrm)$/.test(url.pathname) ? 240000 : 30000;
export function assetBytes(input, expected, digest, attempt = 0) {
  const url = new URL(input, import.meta.url);
  if (url.origin !== location.origin && !(globalThis.localStudio && url.protocol === 'file:')) throw Error('Nonlocal asset');
  const key = url.href;
  if (attempt && warm.has(key)) forget(key);
  if (files.has(key)) {
    if (warm.has(key)) {
      const n = warm.get(key);
      warm.delete(key);
      warm.set(key, n)
    }
    return files.get(key);
  }
  if (attempt) url.searchParams.set('attempt', String(attempt));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), decodeTimeout(url));
  const decode = packed && /[.](glb|vrm)$/.test(url.pathname);
  if (decode) url.pathname += '.bin';
  const task = (decode ? compressed(url, { reload: !!attempt }) : fetch(url, {
    priority: 'low',
    credentials: 'omit',
    redirect: 'error',
    signal: controller.signal,
    cache: attempt ? 'reload' : 'default',
    }))
    .then(async (response) => {
    if (!response.ok || /text\/html/i.test(response.headers.get('content-type') || ''))
      throw Error('Unavailable asset ' + url.pathname);
    const bytes = decode ? await decodeMesh(response, chunk => compressed(chunk, { reload: !!attempt })) : await response.arrayBuffer();
    if (!bytes.byteLength || (expected && bytes.byteLength !== expected)) throw Error('Incomplete asset');
    if (digest && !globalThis.crypto?.subtle) verifyLocalCopy(bytes, digest);
    else if (digest) {
      const hash = await crypto.subtle.digest('SHA-256', bytes);
      const actual = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('');
      if (actual !== digest) throw Error('Damaged asset ' + url.pathname);
    }
    if (/\.glb$/.test(new URL(key).pathname) && files.get(key) === task) {
      warm.set(key, bytes.byteLength);
      retained += bytes.byteLength;
      while (retained > 36 * 1024 * 1024 && warm.size > 1) forget(warm.keys().next().value);
    }
    return bytes;
    })
    .catch ((error) => {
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
  const key = new URL(input, import.meta.url).href;
  if (!warm.has(key)) forget(key);
}

export async function verifyTextures(parser, maxSize) {
  const maps = await parser.getDependencies('texture');
  if (
    !maps.length ||
    maps.some((t) => !t?.image?.width || !t.image.height || Math.max(t.image.width, t.image.height) > maxSize)
    )
    throw Error('Texture decode failed');
}
