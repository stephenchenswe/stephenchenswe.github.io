import * as language from './dialogue.js';
import { chatBounds, isPhone, viewport } from './layout.js';

const portfolioAssetRoot = new URL('../../', import.meta.url);
const header = document.querySelector('.top');
const { lines } = language;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
function initResearchGuide() {
  // The portfolio and local guide work even when the WebGL renderer is unavailable.
  const avatar = () =>
    `<span class="assistant-avatar loba-avatar" aria-hidden="true"><span class="loba-face"></span></span>`;
  const dock = document.querySelector('.utility-dock'),
    controls = dock.querySelector('.utility-controls');
  const launcher = controls.querySelector('.guide-launcher') || document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'guide-launcher';
  launcher.id = 'research-guide-launcher';
  launcher.setAttribute('aria-label', 'Ask Stephen a question');
  launcher.setAttribute('aria-controls', 'research-guide-panel');
  launcher.setAttribute('aria-expanded', 'false');
  if (!launcher.querySelector('.assistant-avatar')) launcher.innerHTML = avatar();
  const guide = document.createElement('span');
  guide.className = 'research-guide';
  guide.dataset.mood = 'idle';
  guide.dataset.frame = '0';
  guide.setAttribute('aria-label', 'Ask me anything');
  guide.append(launcher);
  const panel = document.createElement('div');
  panel.className = 'guide-panel';
  panel.id = 'research-guide-panel';
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Ask a research question');
  panel.hidden = true;
  panel.innerHTML = `
        <div class="guide-head"><span class="assistant-heading">${avatar()}<span class="assistant-title">Library Engine<small class="assistant-state">Here to help</small></span></span><button class="guide-close" type="button" aria-label="Close questions">×</button></div>
        <div class="guide-body" tabindex="0" role="region" aria-label="Scrollable conversation"><div class="guide-history" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions"><div class="guide-message guide-incoming"><div class="guide-chat-bubble">${lines.intro.replace('\n\n', '<br><br>')}</div></div><details class="guide-examples"><summary>Sample questions</summary><div class="guide-suggestions" aria-label="Suggested questions"></div></details></div></div>
        <form class="guide-form"><label for="research-guide-query" class="guide-sr">Enter a question or keywords</label><input id="research-guide-query" type="text" maxlength="320" placeholder="Type a message…" autocomplete="off" required><button type="submit" aria-label="Send message"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 9-18 9 4-9-4-9zM7 12h14"/></svg></button></form>`;
  guide.append(panel);
  while (controls.firstChild) controls.removeChild(controls.firstChild);
  controls.appendChild(guide);
  dock.hidden = false;
  const input = panel.querySelector('input'),
    history = panel.querySelector('.guide-history'),
    suggestions = panel.querySelector('.guide-suggestions');
  // the launcher alone belongs to the navigation. All floating UI lives
  // in a separate fixed, body-level stacking context, outside header/main/footer.
  const overlayRoot = document.createElement('div');
  overlayRoot.id = 'portfolio-overlays';
  const chatHost = document.createElement('div');
  chatHost.className = 'utility-dock research-guide conversation-overlay';
  chatHost.dataset.mood = guide.dataset.mood;
  chatHost.dataset.frame = guide.dataset.frame;
  chatHost.append(panel);
  overlayRoot.append(chatHost);
  document.body.append(overlayRoot);

  let moodTimer = 0;
  let openHeight = 0;
  let openWidth = 0;
  const channel = new EventTarget();
  function notify(type, detail) {
    channel.dispatchEvent(new CustomEvent(type, { detail }));
  }
  function placePanel() {
    if (panel.hidden) return;
    const view = viewport();
    const phone = isPhone();
    // Establish the sheet height once, before an on-screen keyboard changes the usable area.
    if (!openHeight || Math.abs(openWidth - view.w) > 80) {
      openHeight = Math.max(view.h, document.documentElement.clientHeight);
      openWidth = view.w;
    }
    const size = chatBounds(view, header.getBoundingClientRect().bottom, phone, openHeight);
    panel.classList.toggle('phone-sheet', phone);
    panel.classList.toggle('guide-short', size.limit < 270);
    Object.assign(panel.style, {
      width: size.w + 'px',
      height: phone ? size.h + 'px' : 'auto',
      maxHeight: size.limit + 'px',
      left: size.x + 'px',
      top: size.y + 'px',
      bottom: 'auto'
    });
  }
  function open(value, focus = false) {
    if (value === !panel.hidden) return;
    panel.hidden = !value;
    if (value) {
      placePanel();
      notify('chat', true);
      mood('listening');
      if (focus && !isPhone()) input.focus({ preventScroll: true });
      revealResults();
      void warmResearchIndex();
    } else {
      openHeight = 0;
      notify('chat', false);
      mood('idle');
      if (focus) {
        const target = launcher.getClientRects().length ? launcher : document.getElementById('phone-menu');
        target?.focus({ preventScroll: true });
      }
    }
    launcher.setAttribute('aria-expanded', String(value));
    launcher.setAttribute('aria-label', value ? 'Close questions' : 'Ask Stephen a question');
  }
  let robotTimer = 0,
    robotEpoch = 0;

  function animateRobot(value) {
    clearTimeout(robotTimer);
    const epoch = ++robotEpoch,
      base =
        {
          welcome: 8,
          happy: 8,
          thinking: 6,
          speaking: 8,
          care: 5,
          curious: 7,
          gratitude: 8,
          farewell: 8
        }[value] ?? 0;
    guide.dataset.frame = chatHost.dataset.frame = String(base);
    if (reduceMotion.matches || document.hidden) return;

    function cycle(seq, done) {
      let i = 0;

      function step() {
        if (epoch !== robotEpoch || document.hidden) return;
        if (i === seq.length) {
          guide.dataset.frame = chatHost.dataset.frame = String(base);
          done?.();
          return;
        }
        const [n, ms] = seq[i++];
        guide.dataset.frame = chatHost.dataset.frame = String(n);
        robotTimer = setTimeout(step, ms);
      }
      step();
    }

    function blink() {
      robotTimer = setTimeout(
        () =>
          cycle(
            [
              [1, 65],
              [2, 95],
              [1, 65]
            ],
            blink
          ),
        4200
      );
    }
    blink();
  }
  reduceMotion.addEventListener?.('change', () => animateRobot(guide.dataset.mood));
  document.addEventListener('visibilitychange', () => animateRobot(guide.dataset.mood));

  function mood(value) {
    clearTimeout(moodTimer);
    guide.dataset.mood = chatHost.dataset.mood = value;
    notify('mood', value);
    animateRobot(value);
    panel.querySelector('.assistant-state').textContent = language.states[value] || language.states.idle;
    if (value !== 'idle' && value !== 'listening' && value !== 'thinking')
      moodTimer = setTimeout(() => {
        guide.dataset.mood = chatHost.dataset.mood = 'idle';
        animateRobot('idle');
        panel.querySelector('.assistant-state').textContent = language.states.idle;
      }, 7000);
  }
  input.addEventListener('input', () => mood(input.value.trim() ? 'listening' : 'idle'));
  input.addEventListener('blur', () => {
    if (guide.dataset.mood === 'listening') mood('idle');
  });
  // The local guide is usable independently of WebGL.
  const guideBody = panel.querySelector('.guide-body'),
    send = panel.querySelector('.guide-form button');
  let busy = false;

  function revealResults() {
    requestAnimationFrame(() => {
      if (!panel.hidden) {
        if (history.querySelectorAll('.guide-message').length > 1)
          guideBody.scrollTop = guideBody.scrollHeight;
        else guideBody.scrollTop = 0;
      }
    });
  }

  function node(tag, text, parent, cls) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    parent.append(el);
    return el;
  }

  function message(text, outgoing = false) {
    const row = node(
      'div',
      '',
      history,
      'guide-message ' + (outgoing ? 'guide-outgoing' : 'guide-incoming')
    );
    const bubble = node('div', text, row, 'guide-chat-bubble');
    return {
      row,
      bubble
    };
  }

  function action(text, parent, fn) {
    const el = node('button', text, parent, 'guide-action');
    el.type = 'button';
    el.addEventListener('click', () => {
      if (!busy) fn();
    });
    return el;
  }

  function setBusy(value) {
    busy = value;
    send.disabled = value;
  }

  function retireOptions() {
    for (const b of history.querySelectorAll('.guide-action:not(:disabled)')) b.disabled = true;
  }

  function showAnswer(item, parent) {
    if (item.publication) {
      node('strong', item.title, parent, 'guide-publication-title');
      if (item.details) node('p', item.details, parent, 'guide-note');
    }
    node('p', item.body, parent, 'guide-answer-text');
    const urls = [
      ...new Set(
        (item.urls || []).filter((u) =>
          /^https:\/\/github\.com\/stepheneon\/(?:voltstore|circuit-to-kernel)(?:\/blob\/main\/[^\s]+)?$/i.test(
            u
          )
        )
      )
    ];
    if (item.publication) {
      for (const link of item.urls || []) {
        try {
          const source = new URL(link, document.baseURI);
          if (
            source.protocol !== 'https:' &&
            !(source.protocol === 'http:' && source.origin === location.origin)
          )
            continue;
          const reference = node('a', source.hostname, parent, 'guide-note');
          reference.href = source.href;
          reference.target = '_blank';
          reference.rel = 'noopener noreferrer';
        } catch {
          // A malformed optional reference must not hide the answer.
        }
      }
      return;
    }
    if (urls.length) {
      const details = node('details', '', parent, 'guide-note');
      node('summary', 'GitHub', details);
      const refs = node('div', '', details, 'guide-reference-links');
      for (const url of urls) {
        let label = url.split('/blob/main/')[1] || url.split('/').pop();
        try {
          label = decodeURIComponent(label);
        } catch {}
        const a = node('a', label, refs);
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    }
  }

  function deliver(text, state = 'speaking', item = null) {
    const { bubble } = message(text);
    if (item) showAnswer(item, bubble);
    if (!panel.hidden) mood(state);
    revealResults();
    return bubble;
  }
  window.__PORTFOLIO_ASSISTANT_HOST__ = {
    panel,
    input,
    history,
    suggestions,
    guideBody,
    send,
    guide,
    chatHost,
    reduceMotion,
    language,
    node,
    message,
    action,
    setBusy,
    retireOptions,
    showAnswer,
    deliver,
    revealResults,
    mood,
    isBusy: () => busy
  };
  let assistantEnginePromise = null,
    researchWarmPromise = null;

  function loadResearchAssistantEngine() {
    if (window.__portfolioResearchEngineReady && typeof window.__portfolioResearchWarm === 'function') {
      return Promise.resolve(window.__portfolioResearchWarm()).then(() => true);
    }
    if (!assistantEnginePromise) {
      assistantEnginePromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = new URL('research-assistant.js', portfolioAssetRoot).href;
        script.async = true;
        script.fetchPriority = 'high';
        script.onload = () => {
          if (typeof window.__portfolioResearchWarm === 'function') {
            Promise.resolve(window.__portfolioResearchWarm()).then(() => resolve(true), reject);
          } else if (window.__portfolioResearchEngineReady) {
            resolve(true);
          } else {
            reject(new Error('The local research assistant did not initialize.'));
          }
        };
        script.onerror = () =>
          reject(new Error('The local research assistant could not be loaded from this website.'));
        document.head.append(script);
      }).catch((error) => {
        assistantEnginePromise = null;
        throw error;
      });
    }
    return assistantEnginePromise;
  }
  let researchRetryDelay = 1500;

  function warmResearchIndex() {
    if (researchWarmPromise) return researchWarmPromise;
    researchWarmPromise = loadResearchAssistantEngine()
      .then(() => {
        window.PortfolioResearch?.prepare();
        researchRetryDelay = 1500;
        return true;
      })
      .catch((error) => {
        researchWarmPromise = null;
        const delay = researchRetryDelay;
        researchRetryDelay = Math.min(30000, researchRetryDelay * 2);
        console.warn('Local research index will retry automatically.', error);
        window.setTimeout(warmResearchIndex, delay);
        return false;
      });
    return researchWarmPromise;
  }
  // If the visitor asks before the assistant script is ready, queue the question
  // and start the local engine immediately; no consent or external service is involved.
  panel.querySelector('form').addEventListener('submit', (event) => {
    if (window.__portfolioResearchEngineReady) return;
    event.preventDefault();
    const query = input.value.trim();
    if (!query || busy) return;
    setBusy(true);
    window.__PORTFOLIO_PENDING_QUERY__ = query;
    input.value = '';
    const pending = message(lines.pending);
    pending.bubble.classList.add('guide-typing');
    window.__PORTFOLIO_PENDING_ROW__ = pending.row;
    void loadResearchAssistantEngine().catch((error) => {
      if (window.__PORTFOLIO_PENDING_ROW__ !== pending.row) return;
      delete window.__PORTFOLIO_PENDING_ROW__;
      delete window.__PORTFOLIO_PENDING_QUERY__;
      if (!input.value) input.value = query;
      setBusy(false);
      pending.bubble.classList.remove('guide-typing');
      pending.bubble.textContent = lines.temporary;
      console.warn(error);
    });
  });
  panel.querySelector('.guide-examples').addEventListener('toggle', () => {
    placePanel();
  });
  panel.querySelector('.guide-close').addEventListener('click', () => open(false, true));
  launcher.addEventListener('click', (e) => open(panel.hidden, e.detail === 0));
  window.__portfolioReady = true;
  if (window.__portfolioQuestionRequested) {
    delete window.__portfolioQuestionRequested;
    open(true, false);
  }
  document.addEventListener('click', (e) => {
    if (
      !panel.hidden &&
      !e.composedPath().includes(guide) &&
      !e.composedPath().includes(panel) &&
      !e.target.closest('.floating-scholar, .scholar-restore')
    )
      open(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!panel.hidden) open(false, true);
    }
  });
  // Preserve the guide across same-document navigation, but close its bubble after a result is selected.
  panel.addEventListener('click', (e) => {
    if (
      e.target.closest('a[href], a[data-destination]') &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.shiftKey &&
      !e.altKey
    )
      open(false);
  });

  for (const [target, event] of [
    [window, 'resize'],
    [window, 'scroll'],
    [window, 'portfolio-route'],
    [window.visualViewport, 'resize'],
    [window.visualViewport, 'scroll']
  ]) {
    target?.addEventListener(event, placePanel, { passive: true });
  }
  if ('ResizeObserver' in window) new ResizeObserver(placePanel).observe(header);
  animateRobot('idle');
  void warmResearchIndex();
  // The site owns the conversation. The avatar starts independently of the search warm-up.
  const host = { panel, open, channel, header, overlayRoot, language, reduceMotion };
  // Background video, fonts and image decoding cannot block the 3D layer.
  const startScene = import('../campus/start.js?v=175').catch(() => null);
  async function launch() {
    const [{ boot }, { makeSettings }] = await Promise.all([
      import('../companion.js?v=175'), import('../settings.js?v=175')
    ]);
    const scene = await Promise.race([startScene, new Promise(r => setTimeout(r, 800, null))]);
    const viewTools = scene?.viewTools || makeSettings(document.createDocumentFragment());
    await boot(host, {
      viewTools,
      campus: scene?.campus || {reset(){ void startScene.then(s => s?.campus?.reset()); }},
      sceneBusy: () => false
    });
  }
  launch().catch(e => console.info('Companion unavailable', e.message));
}
initResearchGuide();
