// Shared behavior for the homepage and future project or research pages.
(() => {
  const root = document.documentElement;
  const button = document.getElementById('theme');
  let theme = 'light';
  try { if (localStorage.getItem('portfolio-theme') === 'dark') theme = 'dark'; } catch (_) {}
  function applyTheme() {
    root.dataset.theme = theme;
    if (button) {
      button.textContent = theme === 'dark' ? 'Light' : 'Dark';
      button.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`);
    }
  }
  applyTheme();
  button?.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    try { localStorage.setItem('portfolio-theme', theme); } catch (_) {}
  });
  const header = document.querySelector('.top');
  function measureHeader() {
    root.style.setProperty('--header-clearance', `${(header?.offsetHeight || 64) + 16}px`);
  }
  measureHeader();
  window.addEventListener('resize', measureHeader, { passive: true });
  if (header && 'ResizeObserver' in window) new ResizeObserver(measureHeader).observe(header);
  document.querySelectorAll('.copy-code').forEach(control => {
    let reset;
    control.addEventListener('click', async () => {
      const code = control.closest('.codebox')?.querySelector('code');
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code.textContent);
        control.textContent = 'Copied';
      } catch (_) {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges(); selection.addRange(range);
        control.textContent = 'Selected — copy manually';
      }
      clearTimeout(reset);
      reset = setTimeout(() => { control.textContent = 'Copy'; }, 2400);
    });
  });
  const toc = Array.from(document.querySelectorAll('.casenav a[href^="#"]'));
  const targets = toc.map(a => document.getElementById(a.hash.slice(1)));
  let pending = false;
  function updateLocation() {
    pending = false;
    const edge = (header?.offsetHeight || 64) + 48;
    let current = -1;
    targets.forEach((target, i) => { if (target && target.getBoundingClientRect().top <= edge) current = i; });
    // At the end of a short final section, its heading may never reach the scroll threshold.
    const scroller = document.scrollingElement;
    if (scroller && scroller.scrollHeight > scroller.clientHeight &&
        scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <= 2 &&
        targets[targets.length - 1]) current = targets.length - 1;
    toc.forEach((a, i) => i === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  }
  if (toc.length) {
    updateLocation();
    window.addEventListener('scroll', () => {
      if (!pending) { pending = true; requestAnimationFrame(updateLocation); }
    }, { passive: true });
    window.addEventListener('resize', updateLocation, { passive: true });
  }
})();
