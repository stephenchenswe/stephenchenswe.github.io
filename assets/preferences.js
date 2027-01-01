import { factoryDefaults } from './studio/factory.js?v=777';

const original = factoryDefaults;
export const author = globalThis.wardrobeAuthor === true;
export const prefix = 'stephen.v193.v777.' + (author ? 'studio.' : '');
export const sourceLayout = globalThis.wardrobeLayout || {};
export const revision = JSON.stringify(sourceLayout);
export const record = prefix + 'wardrobe-layout';
export function recorded() {
  if (author) return sourceLayout;
  try {
    const saved = JSON.parse(localStorage.getItem(record));
    if (saved?.base === revision) return saved.value;
  } catch {}
  return sourceLayout;
}

const config = await (async () => {
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 6000);
  try {
    const r = await fetch(new URL('./studio/defaults.json', import.meta.url), {
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!r.ok) throw Error('Studio preset unavailable');
    const values = await r.json();
    return Object.fromEntries(
      Object.entries(values).filter(([k, v]) => typeof v === 'string' && /^[a-zA-Z0-9_.-]{1,64}$/.test(v))
    );
  } catch {
    return {};
  } finally {
    clearTimeout(timer);
  }
})();
const supplied = sourceLayout.factoryDefaults ? original : { ...original, ...config };
const overrides = Object.fromEntries(Object.entries(sourceLayout.defaults || {}).filter(
  ([key, value]) => Object.hasOwn(original, key) && typeof value === 'string' && /^[a-zA-Z0-9_.-]{1,64}$/.test(value)
));
export const defaults = Object.freeze({ ...supplied, ...overrides });
export function recall(key, fallback) {
  if (author) return fallback;
  try {
    return localStorage.getItem(prefix + key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function remember(key, value) {
  if (author) return false;
  try {
    localStorage.setItem(prefix + key, value);
    return true;
  } catch {
    return false;
  }
}
