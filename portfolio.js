// Shared portfolio behavior. Content and navigation remain available without JavaScript.
const portfolioAssetRoot = new URL('./', document.currentScript?.src || document.baseURI);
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
  document.addEventListener('click', event => {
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

    function measureRegions() {
      if (signal.aborted) return;
      regions.forEach(el => {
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
      regions.forEach(el => observer.observe(el));
    }
    if (document.fonts?.ready) document.fonts.ready.then(measureRegions);
    const status = document.createElement('span');
    status.className = 'copy-status';
    status.setAttribute('role', 'status');
    document.body.append(status);
    cleanup.push(() => status.remove());
    let latestCopy = 0;
    document.querySelectorAll('.copy-code').forEach(control => {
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
    const toc = [...document.querySelectorAll('.casenav a[href^="#"]')];
    const targets = toc.map(a => document.getElementById(a.hash.slice(1)));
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
      cleanup.forEach(fn => fn());
    };
  }

  // Keep the header, playlist and audio element alive across pages.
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
  const hasPage = name => Object.prototype.hasOwnProperty.call(refreshPages(), name);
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
      window.dispatchEvent(new Event('resize'));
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
  // the HTML for touch, no-script reading, and pages whose bundle failed.
  const hoverLinks = window.matchMedia('(any-hover: hover)');
  function prepareLinks(scope) {
    if (!routingInstalled || !hoverLinks.matches) return;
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
    document.addEventListener('click', event => {
      if (event.button === 0) activateLink(event);
    });
    document.addEventListener('auxclick', event => {
      if (event.button === 1) activateLink(event);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Enter' && !event.repeat && event.target.closest?.('a[data-destination]'))
        activateLink(event);
    });
    // Give the native context menu the original address for Copy Link and
    // Open Link in New Tab. Touch-only devices use normal anchors throughout.
    document.addEventListener('contextmenu', event => {
      const link = event.target.closest?.('a[data-destination]');
      if (!link) return;
      restoreLink(link);
      const reset = () => {
        if (link.parentElement) prepareLinks(link.parentElement);
      };
      link.addEventListener('pointerleave', reset, { once: true });
      link.addEventListener('blur', reset, { once: true });
    });
    const update = () => {
      if (hoverLinks.matches) prepareLinks(document);
      else document.querySelectorAll('a[data-destination]').forEach(restoreLink);
    };
    hoverLinks.addEventListener?.('change', update);
    update();
    const historyBox = document.querySelector('.guide-history');
    if (historyBox) {
      new MutationObserver(() => prepareLinks(historyBox)).observe(historyBox, {
        childList: true, subtree: true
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

  // Windows: skip the 3D avatar, but preserve the shared scene settings.
  // Other operating systems retain the complete V145 character.
  const windowsPlatform = /Windows/i.test(navigator.userAgentData?.platform || navigator.platform || '') ||
    /Windows NT/i.test(navigator.userAgent || '');
  if (windowsPlatform) {
    const sceneControls = document.createElement('script');
    sceneControls.type = 'module';
    sceneControls.src = new URL('assets/campus/windows-controls.js?v=145-windows', portfolioAssetRoot).href;
    document.head.append(sceneControls);
    return;
  }

  // Start the independent, same-origin assistant after the document is interactive.
  const controller = document.createElement('script');
  controller.type = 'module';
  controller.src = new URL('assets/character/Algorithms/controller.js?v=145', portfolioAssetRoot).href;
  document.head.append(controller);
})();
// Persistent music player. User-initiated only; playlist comes from the deployment inventory.
(() => {
  const button = document.getElementById('music-toggle'),
    menu = document.getElementById('music-menu-toggle'),
    audio = document.getElementById('background-music'),
    status = document.getElementById('music-status');
  if (!button || !menu || !audio) return;
  const tracks = Array.isArray(window.PORTFOLIO_MUSIC)
    ? [...new Set(window.PORTFOLIO_MUSIC.filter(s => typeof s === 'string' && s.startsWith('music/')))]
    : [];
  const title = s => {
    try {
      return decodeURIComponent(s.slice(6)).replace(/\.[^.]+$/, '');
    } catch {
      return s.slice(6);
    }
  };
  const panel = document.createElement('section');
  panel.id = 'music-player';
  panel.className = 'music-player';
  panel.hidden = true;
  panel.setAttribute('aria-label', 'Music player');
  panel.innerHTML = `<div class="music-player-head"><span>Music</span><button class="music-player-close" type="button" aria-label="Close music player">×</button></div><div class="music-current"></div><div class="music-state" role="status"></div><div class="music-transport"><button class="music-prev" type="button" aria-label="Previous track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h2v14H5zm14 0L8 12l11 7z"/></svg></button><button class="music-main" type="button" aria-label="Play"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="play-shape" d="M8 5l12 7-12 7z"/><path class="pause-shape" d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg></button><button class="music-next" type="button" aria-label="Next track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 5h2v14h-2zM5 5l11 7-11 7z"/></svg></button></div><div class="music-list-head"><span>Playlist</span><button class="music-shuffle" type="button" aria-pressed="true">Shuffle</button></div><ol class="music-track-list"></ol>`;
  document.body.append(panel);
  const main = panel.querySelector('.music-main'),
    prev = panel.querySelector('.music-prev'),
    next = panel.querySelector('.music-next'),
    shuffleBtn = panel.querySelector('.music-shuffle'),
    list = panel.querySelector('.music-track-list'),
    currentLabel = panel.querySelector('.music-current'),
    state = panel.querySelector('.music-state');
  let current = -1,
    wanted = false,
    playing = false,
    pending = false,
    generation = 0,
    bag = [],
    history = [],
    shuffle = true,
    error = '';
  const rows = tracks.map((s, i) => {
    const li = document.createElement('li'),
      b = document.createElement('button'),
      n = document.createElement('span'),
      label = document.createElement('span'),
      badge = document.createElement('span');
    b.type = 'button';
    n.className = 'track-number';
    n.textContent = String(i + 1).padStart(2, '0');
    label.className = 'track-label';
    label.textContent = title(s);
    badge.className = 'track-state';
    b.append(n, label, badge);
    li.append(b);
    list.append(li);
    b.addEventListener('click', () => {
      if (i === current) {
        if (!wanted) start();
      } else select(i, true);
    });
    return {
      b,
      badge
    };
  });

  function sync() {
    playing = wanted && !audio.paused && !audio.ended && !audio.error;
    button.classList.toggle('is-playing', playing);
    main.classList.toggle('is-playing', playing);
    button.setAttribute('aria-pressed', String(playing));
    main.setAttribute('aria-pressed', String(playing));
    button.setAttribute('aria-label', wanted ? 'Pause background music' : 'Play background music');
    main.setAttribute('aria-label', wanted ? 'Pause' : 'Play');
    currentLabel.textContent =
      current >= 0 ? title(tracks[current]) : tracks.length ? 'Choose a track' : 'No music files';
    state.textContent =
      error ||
      (pending ? 'Loading…' : playing ? 'Now playing' : current >= 0 ? 'Paused' : 'Ready to play');
    if (status) status.textContent = error;
    rows.forEach(({ b, badge }, i) => {
      if (i === current) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
      badge.textContent = i === current ? (playing ? 'Playing' : pending ? 'Loading' : 'Selected') : '';
    });
    prev.disabled = next.disabled = tracks.length < 2;
    main.disabled = !tracks.length;
    shuffleBtn.disabled = tracks.length < 2;
  }

  function resetBag() {
    bag = tracks.map((_, i) => i).filter(i => i !== current);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  }

  function nextIndex() {
    if (!tracks.length) return -1;
    if (!shuffle) return (current + 1) % tracks.length;
    if (!bag.length) resetBag();
    return bag.shift() ?? (current >= 0 ? current : 0);
  }

  function stop(message = '') {
    wanted = false;
    pending = false;
    ++generation;
    error = message;
    audio.pause();
    sync();
  }

  async function start() {
    if (!tracks.length) {
      stop('No music files found.');
      return;
    }
    if (current < 0) {
      select(nextIndex(), true);
      return;
    }
    const ticket = ++generation;
    wanted = true;
    pending = true;
    error = '';
    if (audio.ended) audio.currentTime = 0;
    sync();
    try {
      await audio.play();
      if (ticket !== generation) return;
      pending = false;
      if (!wanted) audio.pause();
      sync();
    } catch (e) {
      if (ticket !== generation) return;
      stop(
        e.name === 'NotAllowedError'
          ? 'Select Play to start music.'
          : 'This track could not play. Choose another track.'
      );
    }
  }

  function select(i, playNow = true, remember = true) {
    if (i < 0 || i >= tracks.length) return;
    if (current !== i) {
      if (remember && current >= 0) history.push(current);
      ++generation;
      wanted = false;
      pending = false;
      audio.pause();
      current = i;
      bag = bag.filter(n => n !== i);
      audio.src = tracks[i];
      audio.load();
    } else if (audio.ended) audio.currentTime = 0;
    error = '';
    if (playNow) start();
    else sync();
  }

  function advance() {
    select(nextIndex(), true);
  }

  function previous() {
    if (!tracks.length) return;
    const i = history.length
      ? history.pop()
      : current < 0
        ? 0
        : (current + tracks.length - 1) % tracks.length;
    select(i, true, false);
  }

  function place() {
    if (panel.hidden) return;
    const r = menu.getBoundingClientRect(),
      vv = window.visualViewport,
      w = vv?.width || document.documentElement.clientWidth,
      h = vv?.height || innerHeight,
      x = vv?.offsetLeft || 0,
      y = vv?.offsetTop || 0;
    const width = Math.min(320, w - 24);
    const top = Math.max(y + 8, r.bottom + 10);
    panel.style.width = width + 'px';
    panel.style.left = Math.max(x + 12, Math.min(r.right - width, x + w - width - 12)) + 'px';
    panel.style.top = top + 'px';
    panel.style.maxHeight = Math.max(80, Math.min(440, y + h - top - 12)) + 'px';
    if (r.bottom < y || r.top > y + h) open(false);
  }
  let dismissTimer = 0;

  function cancelDismiss() {
    clearTimeout(dismissTimer);
    dismissTimer = 0;
  }

  function scheduleDismiss() {
    cancelDismiss();
    if (panel.hidden || panel.matches(':hover') || panel.contains(document.activeElement)) return;
    dismissTimer = setTimeout(() => {
      if (!panel.matches(':hover') && !panel.contains(document.activeElement)) open(false);
    }, 8000);
  }

  function open(value, focus = false) {
    cancelDismiss();
    panel.hidden = !value;
    menu.setAttribute('aria-expanded', String(value));
    menu.setAttribute('aria-label', value ? 'Hide music playlist' : 'Show music playlist');
    if (value) {
      place();
      scheduleDismiss();
    } else if (focus)
      menu.focus({
        preventScroll: true
      });
  }

  function toggle() {
    if (wanted) stop();
    else start();
  }
  button.hidden = false;
  menu.hidden = false;
  button.addEventListener('click', () => {
    open(false);
    toggle();
  });
  menu.addEventListener('click', e => {
    open(panel.hidden);
    if (!panel.hidden && e.detail === 0)
      panel.querySelector('.music-player-close').focus({
        preventScroll: true
      });
  });
  main.addEventListener('click', toggle);
  prev.addEventListener('click', previous);
  next.addEventListener('click', advance);
  panel.querySelector('.music-player-close').addEventListener('click', () => open(false, true));
  shuffleBtn.addEventListener('click', () => {
    shuffle = !shuffle;
    shuffleBtn.setAttribute('aria-pressed', String(shuffle));
    resetBag();
  });
  panel.addEventListener('pointerenter', cancelDismiss);
  panel.addEventListener('pointerleave', scheduleDismiss);
  panel.addEventListener('focusin', cancelDismiss);
  panel.addEventListener('focusout', () => queueMicrotask(scheduleDismiss));
  panel.addEventListener('pointerdown', cancelDismiss);
  document.addEventListener('click', e => {
    if (!panel.hidden && !e.composedPath().includes(panel) && !e.composedPath().includes(menu))
      open(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !panel.hidden) {
      open(false, true);
    }
  });
  window.addEventListener('resize', place, {
    passive: true
  });
  window.addEventListener('scroll', place, {
    passive: true
  });
  window.visualViewport?.addEventListener('resize', place, {
    passive: true
  });
  window.visualViewport?.addEventListener('scroll', place, {
    passive: true
  });
  audio.addEventListener('playing', () => {
    if (!wanted) audio.pause();
    else pending = false;
    sync();
  });
  audio.addEventListener('pause', sync);
  audio.addEventListener('ended', () => {
    if (wanted) advance();
    else sync();
  });
  audio.addEventListener('error', () => {
    if (wanted && !pending) stop('This track could not play. Choose another track.');
    else sync();
  });
  window.addEventListener('pagehide', () => stop());
  sync();
})();
