/* Suppress native browser link-status preview on pointer hover only.
   The original href is retained in memory; normal keyboard/touch links remain unchanged. */
(() => {
  const held = new WeakMap();
  const cursors = new WeakMap();
  document.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return;
    const a = event.target.closest?.('a[href]');
    if (!a || held.has(a)) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('javascript:')) return;
    held.set(a, href);
    cursors.set(a, {value: a.style.getPropertyValue('cursor'), priority: a.style.getPropertyPriority('cursor')});
    a.style.setProperty('cursor', 'pointer', 'important');
    a.removeAttribute('href');
  }, true);
  document.addEventListener('pointerout', event => {
    const a = event.target.closest?.('a');
    if (!a || !held.has(a) || a.contains(event.relatedTarget)) return;
    a.setAttribute('href', held.get(a));
    const cursor = cursors.get(a);
    if (cursor?.value) a.style.setProperty('cursor', cursor.value, cursor.priority);
    else a.style.removeProperty('cursor');
    cursors.delete(a);
    held.delete(a);
  }, true);
  document.addEventListener('click', event => {
    const a = event.target.closest?.('a');
    if (!a || !held.has(a) || event.defaultPrevented) return;
    const href = held.get(a);
    event.preventDefault();
    if (a.hasAttribute('download')) {
      const temp = document.createElement('a');
      temp.href = href;
      temp.download = a.getAttribute('download') || '';
      document.body.appendChild(temp); temp.click(); temp.remove();
    } else if (event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1 || a.target === '_blank') {
      window.open(href, '_blank', 'noopener');
    } else {
      window.location.assign(href);
    }
  });
  document.addEventListener('auxclick', event => {
    const a = event.target.closest?.('a');
    if (event.button !== 1 || !a || !held.has(a)) return;
    event.preventDefault(); window.open(held.get(a), '_blank', 'noopener');
  });
  document.addEventListener('keydown', event => {
    const a = event.target.closest?.('a');
    if (!a || !held.has(a) || event.key !== 'Enter') return;
    a.setAttribute('href', held.get(a));
    const cursor = cursors.get(a);
    if (cursor?.value) a.style.setProperty('cursor', cursor.value, cursor.priority);
    else a.style.removeProperty('cursor');
    cursors.delete(a);
    held.delete(a);
  }, true);
})();
