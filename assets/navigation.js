// The existing navigation and its guide remain mounted across page changes.
(() => {
  document.addEventListener(
    'click',
    (event) => {
      if (!window.__portfolioReady && event.target.closest('#research-guide-launcher'))
        window.__portfolioQuestionRequested = true;
    },
    true
  );
  const header = document.querySelector('header.top');
  const menu = document.getElementById('phone-menu');
  const nav = document.getElementById('main-navigation');
  if (!header || !menu || !nav) return;

  const phone = matchMedia(
    '(max-width: 600px), (pointer: coarse) and (max-width: 960px) and (max-height: 540px)'
  );
  const expanded = () => menu.getAttribute('aria-expanded') === 'true';
  function close(restoreFocus = false) {
    if (!expanded()) return;
    menu.setAttribute('aria-expanded', 'false');
    if (restoreFocus) menu.focus({ preventScroll: true });
  }

  menu.addEventListener('click', () => {
    if (expanded()) close();
    else {
      nav.scrollTop = 0;
      menu.setAttribute('aria-expanded', 'true');
    }
  });
  header.addEventListener('click', (event) => {
    if (!expanded() || menu.contains(event.target)) return;
    if (event.target.closest('a, button')) close(true);
  });
  const outside = (event) => {
    if (expanded() && !header.contains(event.target)) close();
  };
  document.addEventListener('pointerdown', outside, true);
  document.addEventListener('focusin', outside);
  document.addEventListener('click', outside);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && expanded()) {
      event.preventDefault();
      close(true);
    }
  });
  for (const type of ['popstate', 'hashchange', 'pagehide']) window.addEventListener(type, () => close());

  function setLayout() {
    const inNav = nav.contains(document.activeElement);
    const onButton = document.activeElement === menu;
    close();
    header.classList.toggle('phone-layout', phone.matches);
    if (phone.matches && inNav) menu.focus({ preventScroll: true });
    if (!phone.matches && onButton) nav.querySelector('a')?.focus({ preventScroll: true });
  }
  if (phone.addEventListener) phone.addEventListener('change', setLayout);
  else phone.addListener(setLayout);
  setLayout();
})();
