/* Local research conversation engine. */
(() => {
  const host = window.__PORTFOLIO_ASSISTANT_HOST__;
  if (!host || window.__portfolioResearchEngineReady) return;
  const {
    panel,
    input,
    history,
    suggestions,
    reduceMotion,
    node,
    message,
    action,
    setBusy,
    retireOptions,
    showAnswer,
    deliver,
    revealResults,
    isBusy
  } = host;
  let research = window.PortfolioResearch || null;
  let researchLoadPromise = null;

  function loadLocalResearchScript(file, attempt = 0) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      if (file.endsWith('catalog.js')) script.type = 'module';
      const url = new URL(file, document.baseURI);
      url.searchParams.set('v', '144');
      if (attempt) url.searchParams.set('retry', String(attempt));
      script.src = url.href;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        script.remove();
        if (attempt >= 2) {
          reject(new Error('The local research file ' + file + ' could not be loaded.'));
          return;
        }
        // Keep the current question pending across a brief network interruption.
        window.setTimeout(
          () => resolve(loadLocalResearchScript(file, attempt + 1)),
          750 * (attempt + 1)
        );
      };
      document.head.append(script);
    });
  }

  function ensureResearchIndex() {
    if (research || window.PortfolioResearch) {
      research = window.PortfolioResearch || research;
      return Promise.resolve(research);
    }
    if (!researchLoadPromise) {
      researchLoadPromise = loadLocalResearchScript('assets/character/Content/en-US/catalog.js')
        .then(() => loadLocalResearchScript('research-search.js'))
        .then(() => {
          research = window.PortfolioResearch || null;
          if (!research) throw new Error('The local research index did not initialize.');
          return research;
        })
        .catch(error => {
          researchLoadPromise = null;
          throw error;
        });
    }
    return researchLoadPromise;
  }
  const { social, featuredQuestions, lines } = host.language;

  // The same ranking serves typed questions, suggested questions and
  // keyword completions. A clicked record is an explicit disambiguation.
  let previous = null;
  let offered = [];
  let hintTimer;
  const hints = document.createElement('div');
  hints.className = 'guide-completions';
  hints.id = 'library-topics';
  hints.hidden = true;
  hints.setAttribute('role', 'group');
  hints.setAttribute('aria-label', 'Matching questions');
  input.setAttribute('aria-controls', hints.id);
  const form = panel.querySelector('form');
  form.before(hints);

  function clearHints() {
    clearTimeout(hintTimer);
    hints.hidden = true;
    hints.replaceChildren();
  }

  function propose() {
    clearHints();
    const text = input.value.trim();
    if (text.length < 3 || panel.hidden || isBusy()) return;
    hintTimer = setTimeout(async () => {
      const index = await ensureResearchIndex().catch(() => null);
      if (!index || panel.hidden || input.value.trim() !== text || isBusy()) return;
      const choices = index.suggest(text, previous);
      for (const item of choices.slice(0, 3)) {
        const option = action(item.title, hints, () => render(item.title, false, item.title, item));
        option.addEventListener('keydown', e => {
          const next =
            e.key === 'ArrowDown'
              ? option.nextElementSibling
              : e.key === 'ArrowUp'
                ? option.previousElementSibling
                : null;
          if (!['ArrowDown', 'ArrowUp', 'Escape'].includes(e.key)) return;
          e.preventDefault();
          e.stopPropagation();
          if (e.key === 'Escape') clearHints();
          (next || input).focus({ preventScroll: true });
        });
      }
      hints.hidden = !choices.length;
    }, 145);
  }
  input.addEventListener('input', e => {
    if (!e.isComposing) propose();
  });
  input.addEventListener('compositionend', propose);
  input.addEventListener('keydown', e => {
    if (hints.hidden || e.isComposing) return;
    if (e.key === 'Escape') {
      e.stopPropagation();
      clearHints();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      (e.key === 'ArrowDown' ? hints.firstElementChild : hints.lastElementChild)?.focus();
    }
  });
  panel.addEventListener('pointerdown', e => {
    if (!hints.contains(e.target) && e.target !== input) clearHints();
  });

  function render(query, confirmed = false, visibleText = query, selectedItem = null) {
    if (isBusy()) return;
    clearHints();
    retireOptions();
    message(visibleText, true);
    input.value = '';
    const reply = selectedItem ? null : social(query);
    if (reply) {
      deliver(reply[1], reply[0]);
      return;
    }
    setBusy(true);
    const pending = message(lines.lookup);
    pending.bubble.classList.add('guide-typing');
    if (!panel.hidden) host.mood('thinking');
    revealResults();
    window.setTimeout(
      async () => {
        pending.row.remove();
        try {
          await renderAnswer(query, confirmed, selectedItem);
        } catch (err) {
          console.warn('Research response failed', err);
          deliver(lines['prompt-03'], 'curious');
        } finally {
          setBusy(false);
          if (input.value.trim()) propose();
        }
      },
      reduceMotion.matches ? 0 : 350
    );
  }

  async function renderAnswer(query, confirmed = false, selectedItem = null) {
    const index = await ensureResearchIndex();
    const ordinal = query
      .trim()
      .toLowerCase()
      .match(/^(?:the |option |number )?(1|2|3|first|second|third|last)(?: one| option)?[.!?]*$/);
    if (!selectedItem && ordinal && offered.length) {
      const rank =
        { first: 1, second: 2, third: 3, last: offered.length }[ordinal[1]] || Number(ordinal[1]);
      selectedItem = offered[rank - 1] || null;
    }
    const found = selectedItem
      ? { direct: true, answers: [selectedItem] }
      : index.search(query, confirmed, [], previous);
    offered = [];
    if (found.direct && found.answers.length) {
      previous = found.answers.length === 1 ? found.answers[0] : found.answers;
      for (const item of found.answers) deliver('', 'speaking', item);
      if (!found.choices?.length) return;
    }
    offered = (found.choices || found.answers).slice(0, 3);
    if (!found.direct) previous = offered;

    const prompt =
      found.reason === 'publications'
        ? 'Would you like to explore my research interests or the work behind one of my systems projects?'
        : found.reason === 'explore'
          ? lines['prompt-02']
          : lines['prompt-01'];
    const bubble = deliver(prompt, 'curious');
    for (const item of offered) {
      action(item.title, bubble, () => render(item.title, true, item.title, item));
    }
  }
  for (const { label, question } of featuredQuestions) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.textContent = label;
    chip.addEventListener('click', () => render(question, false, label));
    suggestions.append(chip);
  }
  panel.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const q = input.value.trim();
    if (q && !isBusy()) render(q, false, q);
  });
  window.__portfolioResearchEngineReady = true;
  window.dispatchEvent(new Event('portfolio-research-ready'));
  const pendingRow = window.__PORTFOLIO_PENDING_ROW__;
  if (pendingRow?.isConnected) pendingRow.remove();
  const pendingQuery = window.__PORTFOLIO_PENDING_QUERY__;
  delete window.__PORTFOLIO_PENDING_ROW__;
  delete window.__PORTFOLIO_PENDING_QUERY__;
  // The site awaits this local corpus warm-up.
  window.__portfolioResearchWarm = ensureResearchIndex;
  window.__portfolioResearchReadyPromise = ensureResearchIndex().then(() => {
    window.__portfolioResearchReady = true;
    return true;
  });
  void window.__portfolioResearchReadyPromise.catch(error => {
    console.warn(
      'Local research index could not be preloaded; it will retry when a question is submitted.',
      error
    );
  });
  if (pendingQuery) {
    // The visitor may have started composing a second question during startup.
    const draft = input.value;
    setBusy(false);
    render(pendingQuery);
    input.value = draft;
  }
})();
