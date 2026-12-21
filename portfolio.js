// Shared portfolio behavior. Content and navigation remain available without JavaScript.

(() => {
  const root = document.documentElement;
  let theme = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  function applyTheme() {
    root.dataset.theme = theme;
    const button = document.getElementById('theme');
    if (button) {
      button.hidden = false;
      const nextTheme = theme === 'dark' ? 'light' : 'dark';
      if (!button.classList.contains('theme-icon'))
        button.textContent = nextTheme === 'dark' ? 'Dark' : 'Light';
      button.setAttribute('aria-pressed', String(theme === 'dark'));
      button.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
    }
  }
  applyTheme();
  document.addEventListener('click', (event) => {
    if (!event.target.closest?.('#theme')) return;
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  });
  const header = document.querySelector('.top');

  function measureHeader() {
    const sticky = header && getComputedStyle(header).position === 'sticky';
    root.style.setProperty('--header-clearance', `${sticky ? header.offsetHeight + 16 : 12}px`);
    if (header) root.style.setProperty('--header-height', `${header.offsetHeight}px`);
  }

  // Enable sticky navigation only after its controls and clearance are ready.
  root.dataset.headerReady = 'true';
  measureHeader();

  function initPage(pageName) {
    const controller = new AbortController(),
      signal = controller.signal,
      cleanup = [];
    const on = (target, type, fn, options = {}) =>
      target?.addEventListener(type, fn, {
        ...options,
        signal
      });
    // Focus only scrollable regions when scripting is available. Without JS, all remain focusable.
    const regions = [...document.querySelectorAll('[data-scroll-region]')];
    const tocNav = document.querySelector('.casenav');
    if (tocNav) regions.push(tocNav);

    // Keep the native scroll container and text selection. The glass thumb is a sibling
    // so code copying, table semantics and keyboard scrolling use the original element.
    function attachRail(area) {
      const frame = document.createElement('div');
      frame.className = 'reading-frame' + (area.matches('pre') ? ' on-code' : '');
      area.before(frame);
      frame.append(area);
      const rail = document.createElement('div');
      rail.className = 'reading-rail';
      rail.setAttribute('aria-hidden', 'true');
      const thumb = document.createElement('span');
      rail.append(thumb);
      frame.append(rail);
      rail.hidden = true;
      let start = null;
      function paint() {
        const range = area.scrollWidth - area.clientWidth;
        const visible = range > 1;
        if (rail.hidden === visible) rail.hidden = !visible;
        if (!visible) return;
        const width = rail.clientWidth;
        const size = Math.min(width, Math.max(32, (width * area.clientWidth) / area.scrollWidth));
        thumb.style.width = size + 'px';
        const fraction = Math.max(0, Math.min(1, area.scrollLeft / range));
        thumb.style.transform = 'translate3d(' + fraction * (width - size) + 'px,0,0)';
      }
      on(area, 'scroll', paint, { passive: true });
      on(rail, 'pointerdown', (event) => {
        if (event.button !== 0) return;
        const handle = thumb.getBoundingClientRect();
        const dx = event.clientX - handle.left;
        start = dx >= 0 && dx <= handle.width ? dx : handle.width / 2;
        rail.setPointerCapture(event.pointerId);
        move(event);
        event.preventDefault();
      });
      function move(event) {
        if (start === null) return;
        const bound = rail.getBoundingClientRect();
        const distance = bound.width - thumb.getBoundingClientRect().width;
        const fraction = (event.clientX - bound.left - start) / Math.max(1, distance);
        area.scrollLeft = fraction * (area.scrollWidth - area.clientWidth);
      }
      on(rail, 'pointermove', move);
      on(rail, 'lostpointercapture', () => {
        start = null;
      });
      area.classList.add('glass-scroll');
      return paint;
    }

    const rails = [
      ...document.querySelectorAll('.casepage .codebox pre, .casepage .tablewrap, .casepage .formula')
    ].map(attachRail);

    function measureRegions() {
      if (signal.aborted) return;
      rails.forEach((paint) => paint());
      regions.forEach((el) => {
        const scrollable = el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
        if (scrollable) el.setAttribute('tabindex', '0');
        else if (el !== document.activeElement) el.removeAttribute('tabindex');
      });
    }
    measureRegions();
    on(
      window,
      'resize',
      () => {
        measureHeader();
        measureRegions();
      },
      {
        passive: true
      }
    );
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(() => {
        if (!signal.aborted) {
          measureHeader();
          measureRegions();
        }
      });
      cleanup.push(() => observer.disconnect());
      if (header) observer.observe(header);
      regions.forEach((el) => observer.observe(el));
    }
    if (document.fonts?.ready) document.fonts.ready.then(measureRegions);
    const status = document.createElement('span');
    status.className = 'copy-status';
    status.setAttribute('role', 'status');
    document.body.append(status);
    cleanup.push(() => status.remove());
    let latestCopy = 0;
    document.querySelectorAll('.copy-code').forEach((control) => {
      let reset;
      cleanup.push(() => clearTimeout(reset));
      let latestControlCopy = 0;
      control.hidden = false;
      on(control, 'click', async () => {
        const code = control.closest('.codebox')?.querySelector('code');
        if (!code) return;
        const request = ++latestCopy;
        latestControlCopy = request;
        status.textContent = '';
        let message;
        try {
          await navigator.clipboard.writeText(code.textContent);
          message = 'Copied';
        } catch (_) {
          // Do not replace a newer selection with an older failed request.
          if (signal.aborted || request !== latestCopy) return;
          const selection = window.getSelection();
          if (selection) {
            const range = document.createRange();
            range.selectNodeContents(code);
            selection.removeAllRanges();
            selection.addRange(range);
            message = 'Selected — copy manually';
          } else message = 'Select the code to copy manually';
        }
        // Late results and old timers must not overwrite newer feedback.
        if (signal.aborted || request !== latestControlCopy) return;
        control.textContent = message;
        if (request === latestCopy) status.textContent = message;
        clearTimeout(reset);
        reset = setTimeout(() => {
          control.textContent = 'Copy';
          if (request === latestCopy) status.textContent = '';
        }, 3000);
      });
    });
    const toc = [...document.querySelectorAll('.casenav a[href^="#"], .casenav a[data-destination^="#"]')];
    const targets = toc.map((a) => document.getElementById((a.hash || a.dataset.destination).slice(1)));
    let pending = false;

    function updateLocation() {
      pending = false;
      if (signal.aborted) return;
      const sticky = header && getComputedStyle(header).position === 'sticky';
      const edge = (sticky ? header.offsetHeight : 0) + 48;
      let current = -1;
      targets.forEach((target, i) => {
        if (target && target.getBoundingClientRect().top <= edge) current = i;
      });
      const scroller = document.scrollingElement;
      if (
        scroller &&
        scroller.scrollHeight > scroller.clientHeight &&
        scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop <= 2 &&
        targets[targets.length - 1]
      )
        current = targets.length - 1;
      toc.forEach((a, i) =>
        i === current ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')
      );
    }
    if (toc.length) {
      updateLocation();
      on(
        window,
        'scroll',
        () => {
          if (!pending) {
            pending = true;
            requestAnimationFrame(updateLocation);
          }
        },
        {
          passive: true
        }
      );
      on(window, 'resize', updateLocation, {
        passive: true
      });
    }
    return () => {
      controller.abort();
      cleanup.forEach((fn) => fn());
    };
  }

  // Keep the header, guide, settings and audio alive across routes.
  // Each page remains a real standalone HTML document for direct links and no-JS use.
  let disposePage = () => {};
  let activePage = null;
  let activeEntry = null;
  let activeURL = '';
  let pages = window.PORTFOLIO_PAGES || {};
  const initialDocumentPage = document.body.dataset.portfolioPage;
  const refreshPages = () => {
    if (window.PORTFOLIO_PAGES) pages = window.PORTFOLIO_PAGES;
    return pages;
  };
  const hasPage = (name) => Object.prototype.hasOwnProperty.call(refreshPages(), name);
  const directory = new URL('./', document.baseURI);
  const virtual = !/^https?:$/.test(location.protocol);
  const positions = new Map();
  let counter = 0;

  function nextEntry() {
    return `${Date.now()}-${++counter}`;
  }

  function readRoute() {
    if (virtual && location.hash.startsWith('#page=')) {
      const params = new URLSearchParams(location.hash.slice(1));
      const name = params.get('page');
      if (hasPage(name))
        return {
          name,
          hash: params.get('section') || ''
        };
    }
    const name = location.pathname.split('/').pop() || 'index.html';
    return {
      name: hasPage(name) ? name : initialDocumentPage,
      hash: location.hash
    };
  }

  function routeURL(route) {
    if (virtual)
      return (
        '#' +
        new URLSearchParams({
          page: route.name,
          section: route.hash
        }).toString()
      );
    return new URL(route.name + route.hash, directory).href;
  }

  function routeForLink(link) {
    const href = link.getAttribute('href') || link.dataset.destination;
    if (!href || !activePage) return null;
    if (href.startsWith('#'))
      return {
        name: activePage,
        hash: href
      };
    let url;
    try {
      url = new URL(href, directory);
    } catch (_) {
      return null;
    }
    const name = url.pathname.split('/').pop() || 'index.html';
    if (
      url.protocol !== directory.protocol ||
      url.host !== directory.host ||
      url.search ||
      new URL('./', url).href !== directory.href ||
      !hasPage(name)
    )
      return null;
    return {
      name,
      hash: url.hash
    };
  }

  function installPage(name) {
    const data = refreshPages()[name];
    if (!data) return false;
    if (activePage !== name) {
      disposePage();
      const main = document.getElementById('main'),
        footer = document.querySelector('footer.footer');
      const template = document.createElement('template');
      template.innerHTML = data.main + data.footer;
      const newMain = template.content.querySelector('main'),
        newFooter = template.content.querySelector('footer');
      if (!newMain || !newFooter) return false;
      main.replaceWith(newMain);
      footer.replaceWith(newFooter);
      applyTheme();
      document.body.className = data.bodyClass;
      document.body.dataset.portfolioPage = name;
      document.title = data.title;
      document.querySelector('meta[name="description"]')?.setAttribute('content', data.description);
      document.querySelector('link[rel="canonical"]')?.setAttribute('href', data.canonical);
      document.getElementById('portfolio-page-style')?.remove();
      if (data.style) {
        const style = document.createElement('style');
        style.id = 'portfolio-page-style';
        style.textContent = data.style;
        document.head.append(style);
      }
      activePage = name;
      disposePage = initPage(name);
      prepareLinks(newMain);
      prepareLinks(newFooter);
      // Recheck page-dependent controls after the layout change.
      window.dispatchEvent(new Event('portfolio-route'));
    }
    return true;
  }

  function targetFor(hash) {
    if (!hash || hash === '#') return null;
    try {
      return document.getElementById(decodeURIComponent(hash.slice(1)));
    } catch (_) {
      return null;
    }
  }

  function moveTo(route, restoreY, focus = true) {
    const before = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    measureHeader();
    const target = targetFor(route.hash);
    if (focus) {
      const el = target || document.getElementById('main');
      if (el) {
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
        el.focus({
          preventScroll: true
        });
      }
    }
    if (Number.isFinite(restoreY)) window.scrollTo(0, restoreY);
    else if (target)
      target.scrollIntoView({
        block: 'start'
      });
    else window.scrollTo(0, 0);
    root.style.scrollBehavior = before;
  }

  function savePosition() {
    if (activeEntry) positions.set(activeEntry, window.scrollY);
  }

  function navigate(route) {
    if (!hasPage(route.name)) return false;
    savePosition();
    const url = routeURL(route);
    const full = new URL(url, location.href).href;
    if (full !== location.href) {
      const id = nextEntry();
      try {
        history.pushState(
          {
            portfolioEntry: id
          },
          '',
          full
        );
      } catch (_) {
        return false;
      }
      activeEntry = id;
    }
    if (!installPage(route.name)) return false;
    activeURL = location.href;
    moveTo(route, undefined);
    return true;
  }

  function restoreRoute() {
    if (activeURL === location.href && history.state?.portfolioEntry === activeEntry) return;
    savePosition();
    const route = readRoute();
    if (!hasPage(route.name)) return;
    activeEntry = history.state?.portfolioEntry || nextEntry();
    if (!history.state?.portfolioEntry)
      history.replaceState(
        {
          portfolioEntry: activeEntry
        },
        ''
      );
    if (!installPage(route.name)) return;
    activeURL = location.href;
    moveTo(route, positions.get(activeEntry));
  }
  // The initial HTML is already complete. Install route handling when the full page bundle arrives.
  activePage = initialDocumentPage;
  disposePage = initPage(activePage);
  let routingInstalled = false;

  // Use the page router for pointer navigation. Keep the source anchors in
  // the HTML for no-script reading and pages whose bundle failed.
  const hoverLinks = window.matchMedia('(any-hover: hover), (any-pointer: fine)');
  function prepareLinks(scope) {
    if (!routingInstalled) return;
    for (const link of scope.querySelectorAll('a[href]:not([download])')) {
      const href = link.getAttribute('href');
      if (!routeForLink(link) && !/^(https:\/\/|mailto:)/i.test(href)) continue;
      link.dataset.destination = href;
      link.setAttribute('role', 'link');
      link.tabIndex = 0;
      link.removeAttribute('href');
    }
  }

  function restoreLink(link) {
    link.setAttribute('href', link.dataset.destination);
    delete link.dataset.destination;
    link.removeAttribute('role');
    link.removeAttribute('tabindex');
  }

  function activateLink(event) {
    if (event.defaultPrevented) return;
    const link = event.target.closest?.('a[data-destination], a[href]');
    if (!link || link.hasAttribute('download')) return;
    const enhanced = link.hasAttribute('data-destination');
    const separate = event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1;
    const sameTab = !link.target || link.target === '_self';
    const route = routeForLink(link);
    if (route && sameTab && !separate && !event.altKey && navigate(route)) {
      event.preventDefault();
      return;
    }
    if (!enhanced) return;
    // Follow the original URL and retain the source target and rel policy.
    event.preventDefault();
    const native = document.createElement('a');
    native.href = route ? routeURL(route) : link.dataset.destination;
    native.target = separate ? '_blank' : link.target;
    native.rel = link.rel;
    if (native.target === '_blank') native.relList.add('noopener');
    native.click();
  }

  function installLinks() {
    document.addEventListener('click', (event) => {
      if (event.button === 0) activateLink(event);
    });
    document.addEventListener('auxclick', (event) => {
      if (event.button === 1) activateLink(event);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.repeat && event.target.closest?.('a[data-destination]'))
        activateLink(event);
    });
    // Give the native context menu the original address for Copy Link and
    // Open Link in New Tab. Restore routing when the native menu has opened.
    document.addEventListener('contextmenu', (event) => {
      const link = event.target.closest?.('a[data-destination]');
      if (!link) return;
      restoreLink(link);
      const reset = () => {
        if (link.parentElement) prepareLinks(link.parentElement);
      };
      setTimeout(reset, 0);
      link.addEventListener('blur', reset, { once: true });
    });
    const update = () => {
      prepareLinks(document);
    };
    hoverLinks.addEventListener?.('change', update);
    update();
    const historyBox = document.body;
    if (historyBox) {
      new MutationObserver((records) => {
        for (const record of records)
          for (const node of record.addedNodes) {
            if (node.nodeType !== 1) continue;
            if (node.matches('a[href]')) prepareLinks(node.parentElement || document);
            else if (node.querySelector('a[href]')) prepareLinks(node);
          }
      }).observe(historyBox, {
        childList: true,
        subtree: true
      });
    }
  }

  function installRoutingWhenReady() {
    refreshPages();
    if (routingInstalled || !hasPage(activePage)) return;
    routingInstalled = true;
    activeEntry = history.state?.portfolioEntry || nextEntry();
    try {
      history.replaceState(
        {
          portfolioEntry: activeEntry
        },
        ''
      );
      history.scrollRestoration = 'manual';
    } catch (_) {}
    const initial = readRoute();
    if (initial.name !== activePage) {
      installPage(initial.name);
      moveTo(initial, undefined, false);
    } else if (virtual && location.hash.startsWith('#page=')) moveTo(initial, undefined, false);
    activeURL = location.href;
    installLinks();
    window.addEventListener('popstate', restoreRoute);
    window.addEventListener('hashchange', restoreRoute);
  }
  installRoutingWhenReady();
  window.addEventListener('portfolio-pages-ready', installRoutingWhenReady);

  if (!routingInstalled) {
    import('./pages-data.js?retry=1').then(installRoutingWhenReady).catch(() => {});
  }
})();
