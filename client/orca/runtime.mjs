// Orca TPS Plugin v1.6.8 (MIT), 98303ff6ead02d3f1355ad576c2e0f3c1691ad5f. See THIRD_PARTY_NOTICES.md.

export function mount(window, document, orca, localStorage) {
    // The sandbox blocks frame timers. The imported scripts run in the host,
    // so use its timers and release them when the frame is removed.
    const timeouts = new Set();
    const intervals = new Set();
    function setTimeout(callback, delay) {
      const id = globalThis.setTimeout(() => {
        timeouts.delete(id);
        callback();
      }, delay);
      timeouts.add(id);
      return id;
    }
    function clearTimeout(id) {
      if (timeouts.delete(id)) globalThis.clearTimeout(id);
    }
    function setInterval(callback, delay) {
      const id = globalThis.setInterval(callback, delay);
      intervals.add(id);
      return id;
    }
    function clearInterval(id) {
      if (intervals.delete(id)) globalThis.clearInterval(id);
    }

    window.orca = orca;
    function dispose() {
      window.dispatchEvent(new window.Event('pagehide'));
      for (const id of timeouts) clearTimeout(id);
      for (const id of intervals) clearInterval(id);
      delete window.orca;
    }

    try {
      runPanelScripts(window, document, localStorage, { setTimeout, clearTimeout, setInterval, clearInterval });
    } catch (error) {
      dispose();
      throw error;
    }
    return dispose;
}

function runPanelScripts(window, document, localStorage, { setTimeout, clearTimeout, setInterval, clearInterval }) {
    const { AbortController, Blob, Event, FileReader, Image, IntersectionObserver, MutationObserver,
      ResizeObserver, indexedDB: frameDatabase, performance } = window;
    const indexedDB = frameDatabase && {
      open(name, version) {
        return frameDatabase.open(name.replace(/^orca-tps-/, 'paseo-tps-plugin-'), version);
      },
    };
    const requestAnimationFrame = window.requestAnimationFrame.bind(window);
    const cancelAnimationFrame = window.cancelAnimationFrame.bind(window);

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const byId = id => document.getElementById(id);
    const reducedMotion = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    // el('span.a.b', { text, style: { '--x': 1 }, ...attributes }, ...children) builds HTML, or SVG for svg/path/use.
    function el(spec, props, ...children) {
      const [tag, ...classes] = spec.split('.');
      const node = ['svg', 'path', 'use'].includes(tag) ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
      if (classes.length) node.setAttribute('class', classes.join(' '));
      for (const [key, value] of Object.entries(props ?? {})) {
        if (value === undefined || value === null || value === false) continue;
        if (key === 'text') node.textContent = value;
        else if (key === 'style') for (const [name, style] of Object.entries(value)) node.style.setProperty(name, style);
        else node.setAttribute(key, value === true ? '' : value);
      }
      node.append(...children.filter(child => child !== undefined && child !== null && child !== false));
      return node;
    }
    function restartClass(node, name) {
      node.classList.remove(name);
      void node.offsetWidth;
      node.classList.add(name);
    }
    const locale = (() => {
      const bridge = window.orca?.plugin;
      const picker = byId('language-picker'), toggle = byId('language-toggle'), menu = byId('language-menu');
      const search = byId('language-search'), list = byId('language-options'), message = byId('language-message');
      let code = 'en', strings = {}, options = [], saving = false;
      const formatters = new Map();
      const t = (key, ...values) => strings[key]?.replace(/\{(\d+)\}/g, (_, index) => values[index] ?? '') ?? '';
      const normalize = value => value.normalize('NFKD').replace(/\p{M}/gu, '').toLocaleLowerCase().trim();
      const englishNames = new Intl.DisplayNames('en', { type: 'language' });
      const chineseNames = new Intl.DisplayNames('zh-CN', { type: 'language' });

      function messageText(key) {
        message.hidden = !key;
        message.textContent = key ? t(key) : '';
      }

      function renderOptions() {
        const query = normalize(search.value);
        const names = new Intl.DisplayNames(code, { type: 'language' });
        const matches = options.filter(option => [
          option.name, option.code, englishNames.of(option.code), chineseNames.of(option.code), names.of(option.code)
        ].some(value => normalize(value).includes(query)));
        list.replaceChildren(...matches.map(option => el('button.language-option', {
          type: 'button', 'data-locale': option.code, 'aria-pressed': String(option.code === code), disabled: saving
        }, el('img.language-flag', { src: option.flag, alt: '' }), el('bdi.language-name', { lang: option.code, text: option.name }))));
        messageText(matches.length ? '' : 'no-matching-languages');
      }

      function apply({ code: selected, strings: dictionary, options: choices, pluginVersion, icons }) {
        if (typeof pluginVersion === 'string' && pluginVersion) {
          const version = byId('panel-version');
          version.textContent = `v${pluginVersion}`;
          version.hidden = false;
        }
        if (typeof icons === 'string') byId('harness-sprite').innerHTML = icons;
        code = selected;
        strings = dictionary;
        if (choices) options = choices;
        formatters.clear();
        document.documentElement.lang = code;
        for (const root of [document, byId('record-template').content]) {
          for (const element of root.querySelectorAll('[data-i18n]')) element.textContent = t(element.dataset.i18n);
          for (const attribute of ['aria-label', 'title', 'placeholder']) {
            for (const element of root.querySelectorAll(`[data-i18n-${attribute}]`)) {
              element.setAttribute(attribute, t(element.getAttribute(`data-i18n-${attribute}`)));
            }
          }
        }
        const selectedOption = options.find(option => option.code === code);
        if (selectedOption) {
          byId('language-flag').src = selectedOption.flag;
          const name = byId('language-name');
          name.lang = code;
          name.textContent = selectedOption.name;
          toggle.setAttribute('aria-label', t('choose-language', selectedOption.name));
          picker.hidden = false;
        }
        document.dispatchEvent(new Event('tps-language-changed'));
      }

      function setOpen(open, restoreFocus = false) {
        menu.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        if (open) {
          search.value = '';
          renderOptions();
          search.focus();
        } else if (restoreFocus) toggle.focus();
      }

      async function select(selected) {
        if (saving) return;
        if (selected === code) return setOpen(false, true);
        saving = true;
        renderOptions();
        try {
          apply(await bridge.request('tps.locale', { code: selected }, { timeoutMs: 3000 }));
          setOpen(false, true);
        } catch {
          messageText('language-save-failed');
          search.focus();
        } finally {
          saving = false;
          for (const option of list.querySelectorAll('button')) option.disabled = false;
        }
      }

      toggle.addEventListener('click', () => setOpen(menu.hidden));
      search.addEventListener('input', renderOptions);
      list.addEventListener('click', event => {
        const option = event.target.closest('button[data-locale]');
        if (option) void select(option.dataset.locale);
      });
      picker.addEventListener('keydown', event => {
        const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
        if (menu.hidden) {
          if (step === 1) {
            event.preventDefault();
            setOpen(true);
          }
        } else if (event.key === 'Escape') {
          event.preventDefault();
          setOpen(false, true);
        } else if (event.key === 'Enter' && event.target === search) {
          const first = list.querySelector('button:not(:disabled)');
          if (first) void select(first.dataset.locale);
        } else if (step) {
          const visible = [...list.querySelectorAll('button:not(:disabled)')];
          event.preventDefault();
          (visible[visible.indexOf(document.activeElement) + step] ?? search).focus();
        }
      });
      document.addEventListener('pointerdown', event => {
        if (!menu.hidden && !picker.contains(event.target)) setOpen(false);
      });
      picker.addEventListener('focusout', event => {
        if (!saving && event.relatedTarget && !picker.contains(event.relatedTarget)) setOpen(false);
      });

      function formatted(kind, value, options) {
        const key = JSON.stringify([kind, options]);
        if (!formatters.has(key)) formatters.set(key, new Intl[kind](code, options));
        return formatters.get(key).format(value);
      }
      return {
        ready: bridge?.request('tps.locale', undefined, { timeoutMs: 5000 }).then(apply).catch(() => {}),
        t,
        number: (value, options) => formatted('NumberFormat', value, options),
        date: (value, options) => formatted('DateTimeFormat', value, options)
      };
    })();
    const t = locale.t;
    function formatUsagePeriod(days, hourly) {
      const value = hourly ? days * 24 : days, lang = document.documentElement.lang;
      const suffix = hourly ? { 'zh-CN': '时', 'zh-TW': '時' }[lang] : lang === 'zh-TW' ? '天' : undefined;
      if (suffix) return `${locale.number(value, { useGrouping: false })}${suffix}`;
      return locale.number(value, { style: 'unit', unit: hourly ? 'hour' : 'day', unitDisplay: 'short', useGrouping: false });
    }
    const AGENT_LABELS = {
      agy: 'Antigravity CLI', antigravity: 'Antigravity CLI', claude: 'Claude Code', 'claude-desktop': 'Claude Code',
      codex: 'Codex CLI', copilot: 'GitHub Copilot CLI', dsh: 'DeepSeek Harness',
      gemini: 'Gemini CLI', grokbuild: 'Grok Build', hermes: 'Hermes Agent',
      kimi: 'Kimi Code', mcode: 'MiniMax Code', omp: 'Oh My Pi', opencode: 'OpenCode', opencode2: 'OpenCode',
      pi: 'Pi Agent', workbuddy: 'WorkBuddy'
    };
    const HARNESS_ICONS = new Map([['opencode2', 'opencode'], ['agy', 'antigravity'],
      ...['claude', 'claude-desktop', 'codex', 'gemini', 'grokbuild', 'opencode', 'openclaw', 'hermes', 'pi', 'mcode',
        'kimi', 'omp', 'antigravity', 'copilot', 'workbuddy', 'dsh'].map(id => [id, id])]);
    function createHarnessIconBadge(provider, size = 18) {
      const label = AGENT_LABELS[provider] ?? String(provider || 'agent').slice(0, 40);
      return el('span.war-agent-icon', { title: label, role: 'img', 'aria-label': label },
        el('svg', { width: size, height: size, 'aria-hidden': 'true' },
          el('use', { width: '100%', height: '100%', href: `#harness-${HARNESS_ICONS.get(provider) ?? 'default'}` })));
    }
    function updateList(container, items, previous, keyOf, create, inserted, removed) {
      const next = new Map(), counts = new Map();
      let position = container.firstChild;
      for (const item of items) {
        const signature = keyOf(item);
        const occurrence = counts.get(signature) ?? 0;
        counts.set(signature, occurrence + 1);
        const key = signature + '/' + occurrence;
        let node = previous.get(key);
        if (!node) {
          node = create(item);
          inserted?.push({ node, item });
        }
        if (node !== position) container.insertBefore(node, position);
        position = node.nextSibling;
        next.set(key, node);
      }
      while (position) {
        const unused = position;
        position = position.nextSibling;
        removed?.(unused);
        unused.remove();
      }
      return next;
    }
    const formatMillionTokens = tokens => {
      if (!Number.isFinite(tokens) || tokens < 0) return '—';
      return locale.number(tokens / 1_000_000, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' M';
    };

    (() => {
      'use strict';
      const ui = Object.fromEntries(['current-data', 'current-scroll', 'updated-wrap', 'updated-icon', 'updated', 'error', 'warnings',
        'loading', 'records', 'empty', 'empty-text', 'record-template'].map(id => [id, byId(id)]));
      const views = [...byId('panel-tabs').children];
      const lifetime = new AbortController(), listen = { signal: lifetime.signal };
      const bridge = window.orca?.plugin;
      let activeTab;
      function openView(tab) {
        activeTab = tab;
        for (const view of views) {
          const selected = view === tab;
          view.setAttribute('aria-selected', String(selected));
          view.tabIndex = selected ? 0 : -1;
          byId(view.getAttribute('aria-controls')).hidden = !selected;
        }
        if (byId('usage').hidden) stopUsageAnimations(true);
        if (ui['current-data'].hidden) clearHarnessIdle();
        byId(tab.getAttribute('aria-controls')).dispatchEvent(new Event('tps-view-opened'));
      }
      for (const [index, tab] of views.entries()) {
        tab.addEventListener('click', () => {
          const changed = tab !== activeTab;
          openView(tab);
          if (changed && typeof bridge?.request === 'function') {
            void bridge.request('tps.panel-view', { view: tab.getAttribute('aria-controls') }, { timeoutMs: 3000 }).catch(() => {});
          }
        });
        tab.addEventListener('keydown', event => {
          const count = views.length;
          const next = { ArrowLeft: (index + count - 1) % count, ArrowRight: (index + 1) % count, Home: 0, End: count - 1 }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          views[next].focus();
          views[next].click();
        });
      }
      const retiredInstances = new Set();
      const subscriptions = [];
      let current = null, busy = false, problem = null, revision = 0, disposed = false;
      let drawnRecords = '', recordNodes = new Map(), currentFrame, drawnWarnings, resetScroll = false, lastUpdatedAt;
      let animateChannelKey = null, seenRecordKeys = new Set(), suppressInsertAnimation = false;
      const CARD_STARS = [
        { x: '6%', y: '10%', dx: '-12px', dy: '-15px', delay: '.36s', dur: '1.35s', size: '12px', color: '#ff6b8b' },
        { x: '22%', y: '1%', dx: '-6px', dy: '-18px', delay: '.46s', dur: '1.45s', size: '10px', color: '#ffa94d' },
        { x: '44%', y: '-2%', dx: '2px', dy: '-18px', delay: '.4s', dur: '1.4s', size: '11px', color: '#fde047' },
        { x: '68%', y: '0%', dx: '6px', dy: '-16px', delay: '.52s', dur: '1.45s', size: '13px', color: '#4ade80' },
        { x: '88%', y: '6%', dx: '12px', dy: '-14px', delay: '.42s', dur: '1.4s', size: '11px', color: '#38bdf8' },
        { x: '98%', y: '34%', dx: '15px', dy: '-6px', delay: '.58s', dur: '1.5s', size: '10px', color: '#818cf8' },
        { x: '96%', y: '74%', dx: '14px', dy: '12px', delay: '.64s', dur: '1.4s', size: '11px', color: '#e879f9' },
        { x: '76%', y: '96%', dx: '8px', dy: '16px', delay: '.5s', dur: '1.45s', size: '10px', color: '#38bdf8' },
        { x: '48%', y: '98%', dx: '-2px', dy: '16px', delay: '.6s', dur: '1.5s', size: '12px', color: '#fde047' },
        { x: '18%', y: '94%', dx: '-10px', dy: '14px', delay: '.44s', dur: '1.4s', size: '10px', color: '#4ade80' },
        { x: '2%', y: '68%', dx: '-14px', dy: '8px', delay: '.54s', dur: '1.45s', size: '12px', color: '#c4b5fd' }
      ];
      const CARD_DUST = [
        { x: '12%', y: '4%', dx: '-8px', dy: '-18px', delay: '.38s', dur: '1.35s', size: '3px', color: '#ff6b8b' },
        { x: '16%', y: '14%', dx: '-14px', dy: '-10px', delay: '.68s', dur: '1.45s', size: '2.5px', color: '#fde047' },
        { x: '33%', y: '3%', dx: '-3px', dy: '-20px', delay: '.52s', dur: '1.5s', size: '3.5px', color: '#4ade80' },
        { x: '39%', y: '8%', dx: '5px', dy: '-14px', delay: '.76s', dur: '1.4s', size: '2.5px', color: '#38bdf8' },
        { x: '56%', y: '1%', dx: '4px', dy: '-19px', delay: '.44s', dur: '1.45s', size: '3.5px', color: '#e879f9' },
        { x: '62%', y: '6%', dx: '9px', dy: '-13px', delay: '.72s', dur: '1.5s', size: '2.5px', color: '#ffa94d' },
        { x: '79%', y: '2%', dx: '10px', dy: '-18px', delay: '.58s', dur: '1.4s', size: '3px', color: '#818cf8' },
        { x: '92%', y: '20%', dx: '16px', dy: '-10px', delay: '.48s', dur: '1.5s', size: '3.5px', color: '#fde047' },
        { x: '99%', y: '48%', dx: '18px', dy: '-2px', delay: '.66s', dur: '1.45s', size: '3px', color: '#ff6b8b' },
        { x: '95%', y: '60%', dx: '15px', dy: '8px', delay: '.82s', dur: '1.4s', size: '2.5px', color: '#38bdf8' },
        { x: '86%', y: '88%', dx: '12px', dy: '14px', delay: '.56s', dur: '1.5s', size: '3.5px', color: '#4ade80' },
        { x: '66%', y: '95%', dx: '6px', dy: '16px', delay: '.74s', dur: '1.45s', size: '3px', color: '#ffa94d' },
        { x: '58%', y: '92%', dx: '-4px', dy: '15px', delay: '.42s', dur: '1.4s', size: '2.5px', color: '#e879f9' },
        { x: '36%', y: '97%', dx: '-6px', dy: '18px', delay: '.64s', dur: '1.5s', size: '3.5px', color: '#818cf8' },
        { x: '26%', y: '91%', dx: '-10px', dy: '12px', delay: '.86s', dur: '1.35s', size: '2.5px', color: '#ff6b8b' },
        { x: '10%', y: '88%', dx: '-14px', dy: '12px', delay: '.6s', dur: '1.45s', size: '3px', color: '#38bdf8' },
        { x: '1%', y: '52%', dx: '-18px', dy: '2px', delay: '.7s', dur: '1.5s', size: '3.5px', color: '#fde047' },
        { x: '3%', y: '34%', dx: '-16px', dy: '-6px', delay: '.5s', dur: '1.4s', size: '2.5px', color: '#4ade80' },
        { x: '4%', y: '20%', dx: '-14px', dy: '-12px', delay: '.8s', dur: '1.45s', size: '3px', color: '#e879f9' },
        { x: '84%', y: '10%', dx: '12px', dy: '-16px', delay: '.88s', dur: '1.4s', size: '2.5px', color: '#6ee7b7' }
      ];
      const STAR_PATH = 'M12 1.5 14.4 9.6 22.5 12l-8.1 2.4L12 22.5l-2.4-8.1L1.5 12l8.1-2.4Z';
      function recordIdentity(record) {
        return typeof record?.id === 'string' && record.id
          ? `${record.provider || ''}:${record.id}`
          : JSON.stringify([record?.provider, record?.completedAt, record?.model, record?.outputTokens]);
      }
      function decorateNewCard(card) {
        if (reducedMotion()) return;
        card.classList.add('is-entering');
        const hidden = 'true';
        const vars = (spec, color) => ({ '--x': spec.x, '--y': spec.y, '--dx': spec.dx, '--dy': spec.dy,
          '--delay': spec.delay, '--dur': spec.dur, '--size': spec.size, [color]: spec.color });
        const effects = [el('span.card-aurora-glow', { 'aria-hidden': hidden }), el('span.card-aurora', { 'aria-hidden': hidden }),
          el('span.card-stars', { 'aria-hidden': hidden },
            ...CARD_STARS.map(spec => el('svg.card-star', { viewBox: '0 0 24 24', 'aria-hidden': hidden, style: vars(spec, '--star-color') },
              el('path', { fill: 'currentColor', d: STAR_PATH }))),
            ...CARD_DUST.map(spec => el('span.card-dust', { 'aria-hidden': hidden, style: vars(spec, '--dust-color') })))];
        card.append(...effects);
        setTimeout(() => {
          card.classList.remove('is-entering');
          for (const effect of effects) effect.remove();
        }, 2550).unref?.();
      }
      ui['updated-icon'].addEventListener('animationend', () => ui['updated-icon'].classList.remove('is-spinning'), listen);
      document.addEventListener('DOMContentLoaded', async () => {
        await locale.ready;
        if (activeTab) return;
        const saved = typeof bridge?.request === 'function'
          ? await bridge.request('tps.panel-view', undefined, { signal: lifetime.signal, timeoutMs: 3000 }).catch(() => null)
          : null;
        if (!activeTab && !lifetime.signal.aborted) {
          openView(views.find(tab => tab.getAttribute('aria-controls') === saved?.view) ?? views[0]);
        }
      }, { once: true });

      const numeric = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
      const positive = value => numeric(value) && value > 0;
      const outputCount = tokens => numeric(tokens) ? locale.number(tokens) : '—';
      const isSessionLog = record => typeof record?.dataSource === 'string' && record.dataSource.length > 0 && record.dataSource !== 'proxy';
      function number(value, fraction = 0) {
        return numeric(value) ? locale.number(value, { minimumFractionDigits: fraction, maximumFractionDigits: fraction }) : '—';
      }
      const percent = (value, digits) => locale.number(value, {
        style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits
      });
      function formatTps(record) {
        const tps = record?.tokensPerSecond;
        return positive(tps) ? number(tps, tps < 1 ? 1 : 0) : '—';
      }
      function speedTooltip(record) {
        const tps = record?.tokensPerSecond;
        const dur = positive(record?.durationMs) ? number(record.durationMs / 1000, 1) : '—';
        const ttft = positive(record?.firstTokenMs) ? number(record.firstTokenMs / 1000, 1) : null;
        if (positive(tps)) {
          if (!record?.isEstimatedSpeed) {
            const genMs = numeric(record?.generationMs) ? record.generationMs
              : numeric(record?.durationMs) && numeric(record?.firstTokenMs) ? record.durationMs - record.firstTokenMs : null;
            return t('exact-speed-detail', number(tps, 1), dur, ttft ?? '—', numeric(genMs) ? number(genMs / 1000, 1) : '—');
          }
          return ttft ? t('estimated-speed-first-token', number(tps, 1), dur, ttft) : t('estimated-speed-duration', number(tps, 1), dur);
        }
        const output = record?.outputTokens, below = limit => numeric(output) && output < limit;
        if (record?.dataSource === 'proxy') {
          if (!positive(record.firstTokenMs)) return t('missing-first-token-speed');
          return below(100) ? t('proxy-output-threshold', outputCount(output)) : t('proxy-duration-threshold');
        }
        if (isSessionLog(record)) {
          if (!positive(record?.durationMs)) return t('missing-request-duration');
          if (record.dataSource === 'hermes_log') {
            if (below(20)) return t('hermes-output-threshold');
            return t(record.durationMs < 300 ? 'hermes-duration-threshold' : 'unknown-speed');
          }
          if (below(200)) return t('log-output-threshold', outputCount(output));
          if (record.durationMs < 1000) return t('log-duration-threshold', number(record.durationMs));
        }
        return t('unknown-speed');
      }
      function date(value) {
        if (!positive(value)) return null;
        const result = new Date(value);
        return Number.isFinite(result.getTime()) ? result : null;
      }
      function timeLabel(value) {
        const when = date(value);
        return when ? locale.date(when, {
          month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
        }) : '—';
      }
      function setValue(element, formatted, exact) {
        element.textContent = formatted;
        element.title = exact;
        element.classList.toggle('is-long', formatted.length > 10);
        element.classList.toggle('is-very-long', formatted.length > 16);
      }
      function recordCard(record) {
        const card = ui['record-template'].content.firstElementChild.cloneNode(true);
        const find = name => card.querySelector(`[data-testid="${name}"]`);
        const agent = agentLabel(record.provider), hermes = record.provider === 'hermes';
        const model = typeof record.model === 'string' && record.model ? record.model : '';
        const headline = model || (hermes ? t('unnamed-model') : agent || t('unnamed-model'));
        find('model').textContent = find('model').title = headline;
        const harnessIcon = find('harness-icon');
        harnessIcon.querySelector('use').setAttribute('href', `#harness-${harnessIconId(record.provider)}`);
        for (const [name, value] of [['title', agent], ['aria-label', agent], ['aria-hidden', agent ? '' : 'true']]) {
          if (value) harnessIcon.setAttribute(name, value);
          else harnessIcon.removeAttribute(name);
        }
        find('subagent-badge').hidden = !record.isSubagent;
        find('proxy-badge').hidden = record.dataSource !== 'proxy';
        const when = date(record.completedAt), timestamp = find('timestamp');
        timestamp.textContent = timeLabel(record.completedAt);
        timestamp.title = when ? locale.date(when, { dateStyle: 'medium', timeStyle: 'medium' }) : t('unknown-completion');
        if (when) timestamp.dateTime = when.toISOString();

        const session = isSessionLog(record);
        const firstToken = positive(record.firstTokenMs) ? number(record.firstTokenMs / 1000, 1) : null;
        const ttftTip = firstToken
          ? t('first-token-detail', session ? t('estimated') : t('exact'), number(record.firstTokenMs), firstToken)
          : t(hermes ? 'hermes-missing-first-token' : 'missing-first-token-speed');
        find('ttft-unit').hidden = !firstToken;
        setValue(find('ttft-value'), firstToken ?? '—', ttftTip);
        find('ttft').title = ttftTip;

        setValue(find('speed-value'), formatTps(record), speedTooltip(record));
        const output = outputCount(record.outputTokens);
        setValue(find('output-value'), output, numeric(record.outputTokens) ? `${output} tokens` : t('output-unknown'));

        const seconds = positive(record.durationMs) ? record.durationMs / 1000 : null;
        setValue(find('duration-value'), seconds === null ? '—' : number(seconds, 1), seconds === null ? t('duration-unknown')
          : t('request-duration-detail', session ? t('estimated-duration') : t('exact-duration'), number(record.durationMs), number(seconds, 2)));

        const cacheKnown = numeric(record.cacheHitRate) && record.cacheHitRate <= 1;
        const cacheText = cacheKnown ? percent(record.cacheHitRate, record.cacheHitRate >= 0.9995 ? 0 : 1) : '—';
        setValue(find('cache-value'), cacheText, cacheKnown ? t('cache-hit-rate', percent(record.cacheHitRate, 2)) : t('cache-hit-unknown'));
        return card;
      }
      // 用量战况: totals per window from the background index (tps.summary); counts only, never message text.
      const USAGE_REFRESH_MS = 30_000;
      const harnessIconId = provider => HARNESS_ICONS.get(provider || current?.activeSession?.provider) ?? 'default';
      const agentLabel = provider => AGENT_LABELS[provider || current?.activeSession?.provider] ?? '';
      let usageSummary = null, usageRange = 'today', usageMode = 'calendar', usageSort = 'usage', usageTimer = null;
      let usagePending, usageFrame, drawnUsage, drawnHeat, heatLayout, heatCells = [], usageRevision = 0;
      const USAGE_COUNT_MS = 2000;
      const usageViewSnapshots = new Map();
      const activeUsageCounters = new Map();
      let usageCountFrame, activeUsageViewKey = '', suppressUsageDelta = false;
      const millionSteps = value => numeric(value) ? Math.round(value / 10_000) : -1;
      const usageGroup = byId('usage');
      const usageMotionAllowed = () => !disposed && !usageGroup.hidden && !document.hidden && !reducedMotion();
      function setNodeText(host, text) {
        const textNode = host?.firstChild;
        if (textNode?.nodeType === 3) textNode.nodeValue = text;
        else host?.prepend(document.createTextNode(text));
      }
      function stopUsageAnimations(snapToTarget = true) {
        cancelAnimationFrame(usageCountFrame);
        usageCountFrame = undefined;
        for (const entry of activeUsageCounters.values()) {
          if (snapToTarget && (!entry.node || entry.node.isConnected)) entry.apply(entry.to);
          entry.pulseEl?.classList.remove('is-counting');
        }
        activeUsageCounters.clear();
        for (const node of usageGroup.querySelectorAll('.is-counting')) node.classList.remove('is-counting');
        for (const row of usageGroup.querySelectorAll('.war-row.is-jackpot')) row.classList.remove('is-jackpot');
        for (const badge of usageGroup.querySelectorAll('.war-delta, .war-row-flash')) badge.remove();
      }
      function stepUsageCounters(now) {
        usageCountFrame = undefined;
        if (disposed || usageGroup.hidden) return stopUsageAnimations(true);
        for (const [key, entry] of activeUsageCounters) {
          const detached = entry.node && !entry.node.isConnected;
          const progress = detached ? 1 : Math.min(1, (now - entry.startAt) / entry.duration);
          entry.current = entry.from + (entry.to - entry.from) * (1 - (1 - progress) ** 3);
          if (!detached) entry.apply(progress >= 1 ? entry.to : entry.current);
          if (progress < 1) continue;
          entry.pulseEl?.classList.remove('is-counting');
          activeUsageCounters.delete(key);
        }
        if (activeUsageCounters.size) usageCountFrame = requestAnimationFrame(stepUsageCounters);
      }
      function scheduleUsageCounter(key, { node, pulseEl = node, from, to, apply }) {
        const startFrom = activeUsageCounters.get(key)?.current ?? from;
        if (pulseEl?.classList) restartClass(pulseEl, 'is-counting');
        activeUsageCounters.set(key, { node, pulseEl, from: startFrom, to, current: startFrom, startAt: performance.now(), duration: USAGE_COUNT_MS, apply });
        apply(startFrom);
        if (usageCountFrame === undefined) usageCountFrame = requestAnimationFrame(stepUsageCounters);
      }
      function attachWarRowFlash(rowEl) {
        if (!rowEl) return;
        for (const stale of rowEl.querySelectorAll('.war-row-flash')) stale.remove();
        restartClass(rowEl, 'is-jackpot');
        const flash = el('span.war-row-flash', { 'aria-hidden': 'true' });
        const clear = () => {
          flash.remove();
          rowEl.classList.remove('is-jackpot');
        };
        flash.addEventListener('animationend', event => { if (event.target === flash) clear(); });
        setTimeout(clear, 2600).unref?.();
        rowEl.prepend(flash);
      }
      function attachWarDelta(host, deltaText) {
        if (!host || !deltaText) return;
        for (const stale of host.querySelectorAll('.war-delta')) stale.remove();
        const badge = el('span.war-delta', { 'aria-hidden': 'true', text: deltaText });
        const clear = () => badge.remove();
        badge.addEventListener('animationend', clear, { once: true });
        setTimeout(clear, 3500).unref?.();
        host.append(badge);
      }
      const usageRangeTabs = usageGroup.querySelectorAll('[data-range]');
      const SHARE_COLORS = ['#38bdf8', '#a855f7', '#4ade80', '#fbbf24', '#fb7185', '#2dd4bf', '#818cf8', '#f97316'];
      // Used for rows past the first palette; chosen to stay readable on both the light and dark bar backgrounds.
      const SHARE_COLORS_EXTRA = ['#0ea5e9', '#d946ef', '#84cc16', '#f59e0b', '#f43f5e', '#14b8a6', '#6366f1', '#e11d48'];
      function formatCount(value) {
        if (!numeric(value)) return '—';
        return value >= 1e4 ? locale.number(value, { notation: 'compact', maximumFractionDigits: 2 }) : number(value);
      }
      const WAR_METRIC_PATHS = {
        requests: ['M4 9h16', 'M4 15h16', 'M10 3 8 21', 'M16 3l-2 18'],
        speed: ['M13 2 4 14h7l-1 8 9-12h-7l1-8Z']
      };
      const harnessBadge = (provider, size = 18) => createHarnessIconBadge(provider || current?.activeSession?.provider, size);
      const metricSvg = kind => el('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2',
        'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, ...WAR_METRIC_PATHS[kind].map(d => el('path', { d })));
      function warMetaMetric(kind, valueText, tooltip) {
        return el(kind === 'speed' ? 'span.war-meta-item.is-speed' : 'span.war-meta-item', { title: tooltip, 'aria-label': tooltip },
          metricSvg(kind), el('span', { text: valueText }));
      }
      const requestsMetric = count => warMetaMetric('requests', `${formatCount(count)} ${t('requests-unit')}`.trim(),
        t('requests-counted', formatCount(count)));
      function renderShareBar(list, totalTokens) {
        const bar = byId('war-share-bar');
        const rows = list.filter(row => positive(row.tokens));
        const total = positive(totalTokens) ? totalTokens : rows.reduce((sum, row) => sum + row.tokens, 0);
        const colors = new Map();
        bar.hidden = !rows.length || total <= 0;
        // The first rows keep the hand-picked brand palette; later rows cycle through a second readable set.
        bar.replaceChildren(...(bar.hidden ? [] : rows.map((row, index) => {
          const color = index < SHARE_COLORS.length ? SHARE_COLORS[index]
            : SHARE_COLORS_EXTRA[(index - SHARE_COLORS.length) % SHARE_COLORS_EXTRA.length];
          colors.set(`${row.provider}\u0000${row.model}`, color);
          return el('span.stacked-seg', { style: { width: `${(row.tokens / total) * 100}%`, background: color },
            title: `${row.model || t('unknown-model')} · ${formatMillionTokens(row.tokens)} (${percent(row.tokens / total, 1)})` });
        })));
        return colors;
      }
      function usageRow(row, speedByModel, dotColor) {
        const model = row.model || t('unknown-model');
        const avgTps = speedByModel.get(row.model);
        return el('li.war-row', {
          title: `${t('fresh-input-amount', formatMillionTokens(row.freshInput))} · ${t('output-amount', formatMillionTokens(row.output))} · ${t('cache-read-amount', formatMillionTokens(row.cacheRead))}`
        }, el('div.war-row-head', {},
          dotColor && el('span.share-dot', { style: { background: dotColor }, 'aria-hidden': 'true' }),
          harnessBadge(row.provider, 18), el('span.war-model', { text: model, title: model }),
          el('span.war-amount', { text: formatMillionTokens(row.tokens) })
        ), el('div.war-meta', {}, requestsMetric(row.requests),
          warMetaMetric('speed', numeric(avgTps) && avgTps > 0 ? `${speedText(avgTps)} tokens/s` : '-', t('leaderboard-average-speed'))));
      }
      function usageCalendarToday() {
        const parts = new Intl.DateTimeFormat('en-CA', { timeZone: usageSummary?.timeZone,
          year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
        const calendar = Object.fromEntries(parts.map(part => [part.type, Number(part.value)]));
        return new Date(calendar.year, calendar.month - 1, calendar.day);
      }
      function syncUsageTotal(key, el, toValue, prevValue, shouldAnimate, format, canGrow) {
        const existing = activeUsageCounters.get(key);
        if (toValue !== null && shouldAnimate && canGrow(prevValue, toValue)) {
          if (existing?.to !== toValue) {
            scheduleUsageCounter(key, { node: el, pulseEl: el.closest?.('.war-value') ?? el, from: prevValue, to: toValue,
              apply: value => { el.textContent = format(value); } });
          }
        } else if (toValue === null || existing?.to !== toValue) {
          activeUsageCounters.delete(key);
          el.textContent = toValue === null ? '—' : format(toValue);
        }
      }
      function renderUsage() {
        if (disposed || usageGroup.hidden) return;
        const hourly = usageMode === 'hourly';
        const windows = hourly ? usageSummary?.hourly?.windows : usageSummary?.windows;
        const range = (usageRange === 'year' ? (windows?.past365 ?? windows?.year) : windows?.[usageRange]) ?? null;
        byId('war').title = date(usageSummary?.updatedAt) ? t('updated-at', timeLabel(usageSummary.updatedAt)) : '';
        for (const tab of usageRangeTabs) {
          const label = formatUsagePeriod(Number(tab.dataset.days), hourly);
          if (tab.firstElementChild.textContent !== label) tab.firstElementChild.textContent = label;
          tab.setAttribute('aria-selected', String(tab.dataset.range === usageRange));
        }
        const viewKey = `${usageRange}:${usageMode}:${usageSort}`;
        if (viewKey !== activeUsageViewKey) {
          stopUsageAnimations(true);
          activeUsageViewKey = viewKey;
        }
        const today = usageCalendarToday();
        const dayKey = localKey(today);
        const prev = !suppressUsageDelta && range && usageMotionAllowed() ? usageViewSnapshots.get(viewKey) : null;
        const canAnimateDelta = Boolean(prev && prev.day === dayKey);
        const grows = (from, to) => numeric(from) && to > from;

        const toTokens = range && numeric(range.tokens) ? range.tokens : null;
        syncUsageTotal('total:tokens', byId('war-tokens'), toTokens, prev?.tokens, canAnimateDelta,
          formatMillionTokens, (from, to) => grows(from, to) && millionSteps(to) > millionSteps(from));
        const toRequests = numeric(range?.requests) ? range.requests : null;
        syncUsageTotal('total:requests', byId('war-requests'), toRequests, prev?.requests, canAnimateDelta,
          value => formatCount(Math.round(value)), grows);
        byId('war-requests-unit').hidden = toRequests === null;

        const maxSpeed = range?.maxSpeed?.tokensPerSecond;
        const hasMaxSpeed = Number.isFinite(maxSpeed) && maxSpeed > 0;
        const toMaxSpeed = usageRange === 'today' && hasMaxSpeed ? maxSpeed : null;
        byId('war-max-speed-row').hidden = usageRange !== 'today';
        syncUsageTotal('total:maxSpeed', byId('war-max-speed'), toMaxSpeed, prev?.maxSpeed, canAnimateDelta,
          speedText, (from, to) => grows(from, to) && speedText(to) !== speedText(from));
        byId('war-max-speed-unit').hidden = !hasMaxSpeed;

        const bySpeed = usageSort === 'speed';
        const list = Array.isArray(range?.rows) ? range.rows : [];
        const speeds = Array.isArray(range?.speeds) ? range.speeds : [];
        const tokensByModel = new Map();
        for (const row of bySpeed ? list : []) {
          if (row.model && numeric(row.tokens)) tokensByModel.set(row.model, (tokensByModel.get(row.model) ?? 0) + row.tokens);
        }
        const count = value => numeric(value) ? value : 0;
        const rowTargets = (bySpeed ? speeds : list).map(row => bySpeed
          ? { key: row.model || '', tokens: count(tokensByModel.get(row.model)), requests: count(row.samples) }
          : { key: `${row.provider ?? ''}\u0000${row.model ?? ''}`, tokens: count(row.tokens), requests: count(row.requests) });
        const nextModels = new Map(rowTargets.filter(target => target.key).map(({ key, tokens, requests }) => [key, { tokens, requests }]));

        const signature = JSON.stringify([usageRange, usageMode, usageSort, list, speeds]);
        if (signature !== drawnUsage) {
          drawnUsage = signature;
          const inFlightRowValues = new Map();
          for (const [key, entry] of activeUsageCounters) {
            if (!key.startsWith('row:')) continue;
            inFlightRowValues.set(key, entry.current);
            activeUsageCounters.delete(key);
          }
          const colors = renderShareBar(list, range?.tokens);
          const warRows = byId('war-rows');
          const speedByModel = new Map(speeds.map(entry => [entry.model, entry.tokensPerSecond]));
          warRows.replaceChildren(...(bySpeed ? speeds.map((entry, index) => speedRow(entry, index, tokensByModel))
            : list.map(row => usageRow(row, speedByModel, colors.get(`${row.provider}\u0000${row.model}`)))));
          const children = [...warRows.children];
          rowTargets.forEach((target, index) => {
            const rowEl = children[index];
            if (!canAnimateDelta || !rowEl || !target.key) return;
            const prevModel = prev.models.get(target.key) ?? { tokens: 0, requests: 0 };
            let rowGrew = false;
            const tokHost = rowEl.querySelector(bySpeed ? '.war-meta-tokens' : '.war-amount');
            const tokKey = `row:tokens:${target.key}`;
            if (tokHost && target.tokens > prevModel.tokens && millionSteps(target.tokens) > millionSteps(prevModel.tokens)) {
              rowGrew = true;
              attachWarDelta(tokHost, `+${formatMillionTokens((millionSteps(target.tokens) - millionSteps(prevModel.tokens)) * 10_000)}`);
              scheduleUsageCounter(tokKey, { node: tokHost, from: inFlightRowValues.get(tokKey) ?? prevModel.tokens, to: target.tokens,
                apply: value => setNodeText(tokHost, formatMillionTokens(value)) });
            }
            const reqHost = rowEl.querySelector('.war-meta-item');
            const reqTextSpan = reqHost?.querySelector('span:not(.war-delta)');
            const reqKey = `row:requests:${target.key}`;
            if (reqHost && reqTextSpan && target.requests > prevModel.requests) {
              rowGrew = true;
              attachWarDelta(reqHost, `+${formatCount(Math.round(target.requests - prevModel.requests))}`);
              scheduleUsageCounter(reqKey, { node: reqTextSpan, pulseEl: reqHost, from: inFlightRowValues.get(reqKey) ?? prevModel.requests,
                to: target.requests, apply: value => setNodeText(reqTextSpan, `${formatCount(Math.round(value))} ${t('requests-unit')}`.trim()) });
            }
            if (rowGrew) attachWarRowFlash(rowEl);
          });
        }
        if (range) usageViewSnapshots.set(viewKey, { day: dayKey, tokens: toTokens, requests: toRequests, maxSpeed: toMaxSpeed, models: nextModels });
        suppressUsageDelta = false;
        const emptyEl = byId('war-empty');
        emptyEl.firstElementChild.textContent = t(bySpeed ? 'empty-model-speeds' : 'empty-usage');
        emptyEl.hidden = !range || (bySpeed ? speeds : list).length > 0;
        alignWarSpeedIcons();
        renderHeatmap(today);
      }
      function alignWarSpeedIcons() {
        const warRows = byId('war-rows');
        if (!warRows || usageGroup.hidden) return;
        const items = [...warRows.querySelectorAll('.war-meta-item.is-speed, .rank-tps')];
        warRows.style.removeProperty('--war-speed-width');
        const maxWidth = Math.max(0, ...items.map(item => Math.ceil(item.getBoundingClientRect().width)));
        if (maxWidth > 0) warRows.style.setProperty('--war-speed-width', `${maxWidth}px`);
      }
      // 模型均速: mean per-request TPS per model over the selected window, fastest first; ranking comes from tps.summary.
      function speedText(tps) {
        return number(tps, tps < 1 ? 1 : 0);
      }
      function speedRow(entry, index, tokensByModel) {
        const icons = new Map();
        for (const provider of entry.providers ?? []) {
          if (!icons.has(harnessIconId(provider))) icons.set(harnessIconId(provider), harnessBadge(provider, 18));
        }
        const totalTokens = tokensByModel.get(entry.model);
        return el('li.war-row', {}, el('div.war-row-head', {},
          el('span.rank-index', { text: String(index + 1) }), ...icons.values(),
          el('span.war-model', { text: entry.model, title: entry.model }),
          el('span.rank-tps', {}, metricSvg('speed'), speedText(entry.tokensPerSecond), el('small', { text: 'tokens/s' }))
        ), el('div.war-meta', {}, requestsMetric(entry.samples),
          positive(totalTokens) && el('span.war-meta-tokens', { text: formatMillionTokens(totalTokens) })));
      }
      async function loadUsage() {
        if (!bridge || disposed || usagePending || typeof bridge.request !== 'function') return;
        usagePending = true;
        const requestedAt = usageRevision;
        try {
          const result = await bridge.request('tps.summary', undefined, { signal: lifetime.signal, timeoutMs: 30000 });
          if (requestedAt === usageRevision) usageSummary = result;
        } catch {
          // Keep the last available stats if a refresh fails.
        } finally {
          usagePending = false;
        }
        scheduleUsage();
      }
      function scheduleUsage() {
        if (disposed || usageGroup.hidden || usageFrame !== undefined) return;
        usageFrame = requestAnimationFrame(() => { usageFrame = undefined; renderUsage(); });
      }
      for (const tab of usageRangeTabs) tab.addEventListener('click', () => { usageRange = tab.dataset.range; renderUsage(); });
      for (const [selector, choose] of [['[data-usage-mode]', button => { usageMode = button.dataset.usageMode; }],
        ['[data-model-sort]', button => { usageSort = button.dataset.modelSort; }]]) {
        const buttons = usageGroup.querySelectorAll(selector);
        for (const button of buttons) {
          button.addEventListener('click', () => {
            choose(button);
            for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
            renderUsage();
          });
        }
      }
      // 365 stars in one unboxed 23-column star map, newest day at top-left, oldest at bottom.
      const HEAT_DAYS = 365;
      const localKey = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const heatLabel = (label, tokens, requests) => tokens > 0
        ? t('heatmap-day-usage', label, formatMillionTokens(tokens), formatCount(requests)) : t('heatmap-day-empty', label);
      function renderHeatmap(today = usageCalendarToday()) {
        const layout = localKey(today);
        const daily = usageSummary?.daily ?? [];
        const signature = JSON.stringify([layout, Boolean(usageSummary), daily]);
        if (signature === drawnHeat) return;
        drawnHeat = signature;
        const rebuild = layout !== heatLayout;
        heatLayout = layout;
        const first = new Date(today);
        first.setDate(today.getDate() - (HEAT_DAYS - 1));
        const from = localKey(first);
        const byDay = new Map(daily.filter(entry => entry.day >= from && entry.day <= layout).map(entry => [entry.day, entry]));
        const values = [...byDay.values()].map(entry => entry.tokens).filter(positive).sort((a, b) => a - b);
        const [t1, t2, t3] = [0.25, 0.5, 0.75].map(p => values.length ? values[Math.min(values.length - 1, Math.floor(values.length * p))] : 0);
        const levelOf = tokens => (tokens <= 0 ? 0 : tokens <= t1 ? 1 : tokens <= t2 ? 2 : tokens <= t3 ? 3 : 4);
        if (rebuild) heatCells = Array.from({ length: HEAT_DAYS }, () => document.createElement('span'));
        let activeDays = 0;
        heatCells.forEach((cell, offset) => {
          const date = new Date(today);
          date.setDate(today.getDate() - offset);
          const entry = byDay.get(localKey(date));
          const tokens = numeric(entry?.tokens) ? entry.tokens : 0, requests = numeric(entry?.requests) ? entry.requests : 0;
          if (tokens > 0) activeDays += 1;
          const style = `heat-cell lv${levelOf(tokens)}`;
          if (cell.className !== style) cell.className = style;
          if (!rebuild && cell.dataset.tokens === String(tokens) && cell.dataset.requests === String(requests)) return;
          Object.assign(cell.dataset, { tokens: String(tokens), requests: String(requests) });
          if (rebuild) {
            cell.dataset.label = locale.date(date, { dateStyle: 'full' });
            cell.style.setProperty('--star-order', `${((15 - Math.floor(offset / 23)) * 0.028 + ((offset * 7) % 23) * 0.005).toFixed(3)}s`);
            cell.style.setProperty('--star-delay', `-${((offset * 1.17) % 3.2).toFixed(2)}s`);
            cell.style.setProperty('--star-dur', `${(1.8 + ((offset * 0.73) % 1.4)).toFixed(2)}s`);
          }
          cell.setAttribute('aria-label', heatLabel(cell.dataset.label, tokens, requests));
        });
        if (rebuild) byId('heat-grid').replaceChildren(...heatCells);
        byId('heat-total').textContent = usageSummary ? t('heatmap-active-days', number(activeDays)) : t('calculating-usage');
        applyStarRatio();
      }
      // Theme setting "twinkle ratio": its base is the lit stars, i.e. levels 2–4, the only stars that twinkle
      // (empty days and level 1 never do). ratio% of those lit stars twinkle; the rest stay lit but still.
      // Lit stars are picked in a fixed spread order, so the same stars stay chosen between redraws.
      function applyStarRatio() {
        const value = Number(document.documentElement.dataset.starRatio ?? 100);
        const ratio = Number.isFinite(value) ? value : 100;
        const lit = heatCells.map((cell, offset) => ({ cell, order: (offset * 149) % HEAT_DAYS }))
          .filter(({ cell }) => /\blv[2-4]\b/.test(cell.className))
          .sort((a, b) => a.order - b.order);
        const twinkling = Math.round(lit.length * ratio / 100);
        for (const cell of heatCells) cell.classList.remove('is-still');
        lit.forEach(({ cell }, index) => cell.classList.toggle('is-still', index >= twinkling));
      }
      document.addEventListener('tps-star-twinkle-changed', applyStarRatio, listen);
      const heatTip = byId('heat-tip');
      byId('heat-grid').addEventListener('pointerover', event => {
        const cell = event.target.closest?.('.heat-cell');
        heatTip.hidden = !cell || cell.classList.contains('outside');
        if (heatTip.hidden) return;
        heatTip.textContent = heatLabel(cell.dataset.label, Number(cell.dataset.tokens), Number(cell.dataset.requests));
        heatTip.style.left = '0px';
        const host = byId('heat').getBoundingClientRect(), rect = cell.getBoundingClientRect();
        const half = heatTip.offsetWidth / 2;
        heatTip.style.left = `${Math.min(Math.max(rect.left - host.left + rect.width / 2, half + 4), host.width - half - 4)}px`;
        heatTip.style.top = `${rect.top - host.top - 6}px`;
      });
      byId('heat-grid').addEventListener('pointerleave', () => { heatTip.hidden = true; });
      byId('heat').addEventListener('scroll', () => { heatTip.hidden = true; }, { capture: true, passive: true });
      let starIntroTimer;
      usageGroup.addEventListener('tps-view-opened', () => {
        renderUsage();
        if (!reducedMotion()) {
          restartClass(byId('heat-grid'), 'is-waking');
          clearTimeout(starIntroTimer);
          starIntroTimer = setTimeout(() => byId('heat-grid').classList.remove('is-waking'), 1050);
          starIntroTimer.unref?.();
        }
        if (!usageSummary) void loadUsage();
      });
      const HARNESS_IDLE_ACTIONS = ['is-acting-hop', 'is-acting-wiggle', 'is-acting-peek', 'is-acting-spin', 'is-acting-jiggle'];
      let harnessIdleTimer, lastIdleCard, lastIdleAction = '';
      function harnessIdleIntervalSec() {
        const value = Number(document.documentElement.dataset.harnessInterval ?? 5);
        return Number.isFinite(value) ? Math.min(10, Math.max(0, Math.round(value))) : 5;
      }
      const currentHarnessIdleAllowed = () => !disposed && !ui['current-data'].hidden && harnessIdleIntervalSec() > 0 &&
        !document.documentElement.classList.contains('is-motion-paused') && !reducedMotion();
      function clearHarnessIdle() {
        clearTimeout(harnessIdleTimer);
        harnessIdleTimer = undefined;
        for (const icon of ui.records.querySelectorAll('.model-icon')) icon.classList.remove(...HARNESS_IDLE_ACTIONS);
      }
      function scheduleHarnessIdle(initial = false) {
        clearTimeout(harnessIdleTimer);
        harnessIdleTimer = undefined;
        if (!currentHarnessIdleAllowed()) return;
        const maxMs = harnessIdleIntervalSec() * 1000, minMs = Math.min(500, Math.round(maxMs * 0.35));
        const delay = initial
          ? Math.min(maxMs, 500 + Math.random() * Math.max(200, Math.min(1500, maxMs - 500)))
          : minMs + Math.random() * Math.max(0, maxMs - minMs);
        harnessIdleTimer = setTimeout(triggerHarnessIdleAction, Math.round(delay));
        harnessIdleTimer.unref?.();
      }
      function triggerHarnessIdleAction() {
        harnessIdleTimer = undefined;
        if (!currentHarnessIdleAllowed()) return;
        const scrollRect = ui['current-scroll']?.getBoundingClientRect?.();
        const cards = [...ui.records.children].filter(card => {
          const icon = card.querySelector('.model-icon');
          if (card.classList.contains('is-entering') || !icon || HARNESS_IDLE_ACTIONS.some(cls => icon.classList.contains(cls))) return false;
          if (!scrollRect || !scrollRect.height) return true;
          const rect = card.getBoundingClientRect();
          return rect.bottom > scrollRect.top + 8 && rect.top < scrollRect.bottom - 8;
        });
        const pool = cards.length > 1 ? cards.filter(card => card !== lastIdleCard) : cards;
        const pick = items => items[Math.floor(Math.random() * items.length)];
        if (pool.length) {
          const card = pick(pool), icon = card.querySelector('.model-icon');
          const action = pick(HARNESS_IDLE_ACTIONS.filter(name => name !== lastIdleAction));
          lastIdleCard = card;
          lastIdleAction = action;
          void icon.offsetWidth;
          icon.classList.add(action);
          const finish = () => {
            clearTimeout(clearTimer);
            icon.classList.remove(action);
          };
          const clearTimer = setTimeout(finish, 1300);
          clearTimer.unref?.();
          icon.addEventListener('animationend', finish, { once: true });
        }
        scheduleHarnessIdle(false);
      }
      for (const [name, restart] of [['tps-motion-changed', () => harnessIdleTimer === undefined], ['tps-harness-interval-changed', () => true]]) {
        document.addEventListener(name, () => {
          if (!currentHarnessIdleAllowed()) clearHarnessIdle();
          else if (restart() && ui.records.children.length > 0) scheduleHarnessIdle(true);
        }, listen);
      }
      ui['current-data'].addEventListener('tps-view-opened', () => {
        render();
        if (ui.records.children.length > 0) scheduleHarnessIdle(true);
      });
      function slideCards(prevTops) {
        for (const [node, oldTop] of prevTops) {
          const delta = node.isConnected ? oldTop - node.getBoundingClientRect().top : 0;
          if (Math.abs(delta) < 1) continue;
          node.style.transition = 'none';
          node.style.transform = `translateY(${delta}px)`;
        }
        void ui.records.offsetHeight;
        for (const node of prevTops.keys()) {
          if (!node.isConnected || !node.style.transform) continue;
          node.style.transition = 'transform .4s cubic-bezier(.22, 1, .36, 1)';
          node.style.transform = '';
          node.addEventListener('transitionend', () => { node.style.transition = ''; }, { once: true });
        }
      }
      function render() {
        if (disposed || ui['current-data'].hidden) return;
        const completed = record => numeric(record.completedAt) ? record.completedAt : 0;
        const records = (current?.records ?? []).filter(record => record && typeof record === 'object')
          .sort((a, b) => completed(b) - completed(a)).slice(0, 100);
        const working = busy || Boolean(current?.loading);
        ui['current-data'].setAttribute('aria-busy', String(working));
        const updatedAt = current?.updatedAt;
        const formattedUpdate = date(updatedAt) ? timeLabel(updatedAt) : null;
        ui.updated.textContent = formattedUpdate ?? '—';
        ui['updated-wrap'].title = formattedUpdate ? t('updated-at', formattedUpdate) : '';
        if (formattedUpdate && updatedAt !== lastUpdatedAt) {
          if (lastUpdatedAt !== undefined) restartClass(ui['updated-icon'], 'is-spinning');
          lastUpdatedAt = updatedAt;
        } else if (!formattedUpdate) lastUpdatedAt = null;
        ui.error.hidden = !problem;
        ui.error.textContent = problem ? t(problem) : '';
        ui.loading.hidden = !working;
        ui.loading.textContent = current ? t('updating-stats') : t('reading-conversation');
        const warnings = (current?.warnings ?? []).slice(0, 6);
        if (JSON.stringify(warnings) !== drawnWarnings) {
          drawnWarnings = JSON.stringify(warnings);
          ui.warnings.replaceChildren(...warnings.map(text => el('div.message.message-warning', {
            'data-localized-text': '', text: String(text).slice(0, 1000) })));
        }
        const channelKey = JSON.stringify([current?.instanceId ?? null, current?.generation ?? null]);
        const signature = JSON.stringify([current?.instanceId ?? null, current?.generation ?? null, records]);
        if (signature !== drawnRecords) {
          const sameChannel = channelKey === animateChannelKey;
          const canAnimate = sameChannel && !suppressInsertAnimation;
          const prevTops = new Map(canAnimate ? [...recordNodes.values()].filter(node => node.isConnected)
            .map(node => [node, node.getBoundingClientRect().top]) : []);
          const created = [];
          recordNodes = updateList(ui.records, records, recordNodes,
            record => JSON.stringify([current?.activeSession?.provider, record]), recordCard, created);
          drawnRecords = signature;
          const arrivals = created.filter(({ item }) => !seenRecordKeys.has(recordIdentity(item)));
          if (canAnimate && arrivals.length > 0 && arrivals.length <= 8) {
            if (prevTops.size) slideCards(prevTops);
            for (const { node } of arrivals) decorateNewCard(node);
          }
          if (!sameChannel && (!current?.loading || records.length > 0)) animateChannelKey = channelKey;
          if (sameChannel || !current?.loading || records.length > 0) seenRecordKeys = new Set(records.map(recordIdentity));
          suppressInsertAnimation = false;
        }
        ui.records.hidden = records.length === 0;
        ui.empty.hidden = records.length > 0 || working || Boolean(problem);
        ui['empty-text'].textContent = String(current?.emptyMessage || t('empty-current-records')).slice(0, 1000);
        if (resetScroll) {
          resetScroll = false;
          ui['current-scroll'].scrollTop = 0;
          window.scrollTo(0, 0);
        }
        if (!records.length) clearHarnessIdle();
        else if (harnessIdleTimer === undefined) scheduleHarnessIdle(true);
      }
      function scheduleCurrent() {
        if (disposed || ui['current-data'].hidden || currentFrame !== undefined) return;
        currentFrame = requestAnimationFrame(() => { currentFrame = undefined; render(); });
      }
      function accept(next, source) {
        if (!next || typeof next.instanceId !== 'string' || !next.instanceId || !Number.isFinite(next.generation) || !Array.isArray(next.records)) return false;
        if (retiredInstances.has(next.instanceId)) return false;
        if (current && next.instanceId !== current.instanceId) {
          if (source !== 'push') return false;
          retiredInstances.add(current.instanceId);
        } else if (next.generation < (current?.generation ?? -1)) return false;
        if (current && (next.instanceId !== current.instanceId || next.generation !== current.generation)) resetScroll = true;
        current = next;
        problem = null;
        return true;
      }
      async function request(name) {
        if (busy || disposed || !bridge) return;
        const pendingRevision = revision;
        busy = true;
        problem = null;
        render();
        try {
          const next = await bridge.request(name, undefined, { signal: lifetime.signal, timeoutMs: 30000 });
          if (!disposed && pendingRevision === revision) accept(next, 'request');
        } catch {
          if (!disposed && pendingRevision === revision) problem = 'current-read-failed';
        } finally {
          if (!disposed) { busy = false; render(); }
        }
      }
      let lastWarRowsWidth = 0;
      const warResizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
        const width = Math.round(byId('war-rows')?.getBoundingClientRect().width ?? 0);
        if (disposed || usageGroup.hidden || width <= 0 || width === lastWarRowsWidth) return;
        lastWarRowsWidth = width;
        alignWarSpeedIcons();
      }) : null;
      warResizeObserver?.observe(byId('war-rows'));

      function cleanup() {
        if (disposed) return;
        disposed = true;
        stopUsageAnimations(false);
        clearHarnessIdle();
        usageViewSnapshots.clear();
        warResizeObserver?.disconnect();
        lifetime.abort();
        for (const subscription of subscriptions) subscription?.dispose();
        clearInterval(usageTimer);
        clearTimeout(starIntroTimer);
        cancelAnimationFrame(currentFrame);
        cancelAnimationFrame(usageFrame);
      }
      document.addEventListener('tps-language-changed', () => {
        suppressInsertAnimation = suppressUsageDelta = true;
        stopUsageAnimations(false);
        drawnRecords = '';
        recordNodes.clear();
        drawnUsage = drawnHeat = heatLayout = undefined;
        heatTip.hidden = true;
        scheduleCurrent();
        scheduleUsage();
      }, listen);
      window.addEventListener('pagehide', cleanup, { once: true });
      if (bridge && typeof bridge.request === 'function' && typeof bridge.on === 'function') {
        subscriptions.push(bridge.on('tps.changed', next => {
          if (!disposed && accept(next, 'push')) { revision += 1; scheduleCurrent(); }
        }));
        subscriptions.push(bridge.on('tps.usage.changed', next => {
          if (disposed) return;
          usageRevision += 1;
          usageSummary = next;
          scheduleUsage();
        }));
        if (typeof window.orca.on === 'function') {
          subscriptions.push(window.orca.on('theme', theme => {
            if (disposed || !['light', 'dark'].includes(theme?.colorScheme)) return;
            document.documentElement.classList.remove('light', 'dark');
            document.documentElement.classList.add(theme.colorScheme);
          }));
        }
        void request('tps.state');
        void loadUsage();
        usageTimer = setInterval(() => { if (!usageGroup.hidden) void loadUsage(); }, USAGE_REFRESH_MS);
      } else {
        problem = 'open-in-orca';
        render();
      }
    })();

    (() => {
      const lifetime = new AbortController(), listen = { signal: lifetime.signal };
      const BG_IMAGE_KEY = 'tps:panel-bg-image', BG_TRANSFORM_KEY = 'tps:panel-bg-transform';
      const BG_ORIG_DB = 'orca-tps-bg', BG_ORIG_STORE = 'images', BG_ORIG_KEY = 'panel-bg-original';
      const HEX_COLOR_RE = /^#[0-9a-f]{6}$/i;
      const DEFAULT_BG_TRANSFORM = { scale: 100, x: 0, y: 0, baked: false };
      const MAX_BG_BYTES = 2 * 1024 * 1024;
      const MAX_STORED_BG_CHARS = 2_200_000;
      const MIME_BY_EXT = {
        svg: 'image/svg+xml', jpg: 'image/jpeg', jpeg: 'image/jpeg',
        png: 'image/png', webp: 'image/webp', gif: 'image/gif'
      };
      const ALLOWED_MIMES = new Set(Object.values(MIME_BY_EXT));
      const RASTER_CROP_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
      const DATA_IMAGE_RE = /^data:image\/(?:svg\+xml|jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
      const [panelMain, toggle, dialog, closeButton, bgLayer, bgImg, bgInput, bgUpload, bgEdit, bgReset, bgError] =
        ['panel', 'settings-toggle', 'settings-dialog', 'settings-close', 'panel-bg-layer', 'panel-bg-img', 'settings-bg-input',
          'settings-bg-upload', 'settings-bg-edit', 'settings-bg-reset', 'settings-bg-error'].map(byId);
      const [bgEditor, bgEditorBar, bgEditorZoomOut, bgEditorZoomValue, bgEditorZoomIn, bgEditorResetPos, bgEditorCancel, bgEditorSave] =
        ['', '-bar', '-zoom-out', '-zoom-value', '-zoom-in', '-reset-pos', '-cancel', '-save'].map(suffix => byId('bg-editor' + suffix));
      const dark = () => document.documentElement.classList.contains('dark');
      const root = document.documentElement.style;
      // Each color setting maps its value onto the CSS variables it owns.
      const colorInputs = [
        { key: 'tps:panel-color-unselected', group: 'font', input: byId('settings-color-unselected'),
          vars: value => ({ '--ink': value, '--purple': value, '--muted': `color-mix(in srgb, ${value} 82%, transparent)`, '--tab-unselected': value }),
          fallback: () => dark() ? '#b4b4be' : '#6d6d75' },
        { key: 'tps:panel-color-selected', group: 'font', input: byId('settings-color-selected'),
          vars: value => ({ '--blue': value, '--tab-selected': value }), fallback: () => dark() ? '#64b0ff' : '#0066e6' },
        { key: 'tps:panel-color-icon', input: byId('settings-color-icon'), reset: byId('settings-color-icon-reset'),
          vars: value => ({ '--icon-color': value }), fallback: () => dark() ? '#b4b4be' : '#6d6d75' }
      ];
      let hasBgImage = false, croppedBgUrl = '', originalBgFallback = null, activeImgSize = { w: 0, h: 0 };
      let bgTransform = { ...DEFAULT_BG_TRANSFORM }, beforeEdit = null, editorBusy = false;
      let editingOriginal = false, editingSourceUrl = '', dragState = null;

      function readStore(key) {
        try { return localStorage.getItem(key); } catch { return null; }
      }
      function writeStore(key, value) {
        try {
          if (value === null) localStorage.removeItem(key);
          else localStorage.setItem(key, value);
          return true;
        } catch {
          return false;
        }
      }
      // Fires inputs live and persists on change.
      function onEdit(input, update) {
        input.addEventListener('input', () => update(false));
        input.addEventListener('change', () => update(true));
      }

      // The uncropped original stays in IndexedDB so a later edit can re-crop it; it is read only when editing.
      function withBgStore(mode, run) {
        if (typeof indexedDB === 'undefined') return Promise.resolve(null);
        return new Promise(resolve => {
          try {
            const open = indexedDB.open(BG_ORIG_DB, 1);
            open.onupgradeneeded = () => {
              if (!open.result.objectStoreNames.contains(BG_ORIG_STORE)) open.result.createObjectStore(BG_ORIG_STORE);
            };
            open.onerror = open.onblocked = () => resolve(null);
            open.onsuccess = () => {
              const db = open.result;
              const done = value => {
                try { db.close(); } catch {}
                resolve(value);
              };
              try { run(db.transaction(BG_ORIG_STORE, mode), done); } catch { done(null); }
            };
          } catch {
            resolve(null);
          }
        });
      }

      async function readOriginalBg() {
        const value = await withBgStore('readonly', (tx, done) => {
          const req = tx.objectStore(BG_ORIG_STORE).get(BG_ORIG_KEY);
          req.onsuccess = () => done(typeof req.result === 'string' && DATA_IMAGE_RE.test(req.result) ? req.result : null);
          req.onerror = () => done(null);
        });
        return value ?? originalBgFallback;
      }

      async function writeOriginalBg(dataUrl) {
        const value = typeof dataUrl === 'string' && DATA_IMAGE_RE.test(dataUrl) ? dataUrl : null;
        originalBgFallback = null;
        const saved = await withBgStore('readwrite', (tx, done) => {
          if (value) tx.objectStore(BG_ORIG_STORE).put(value, BG_ORIG_KEY);
          else tx.objectStore(BG_ORIG_STORE).delete(BG_ORIG_KEY);
          tx.oncomplete = () => done(true);
          tx.onerror = tx.onabort = () => done(false);
        });
        if (!saved) originalBgFallback = value;
        return Boolean(saved);
      }

      const clampInt = (value, min, max, fallback) => {
        const num = Number(value);
        return Number.isFinite(num) ? Math.min(max, Math.max(min, Math.round(num))) : fallback;
      };
      const finite = value => typeof value === 'number' && Number.isFinite(value) ? value : 0;

      function computeBgLayout(transform, imgW, imgH) {
        const W = bgLayer.clientWidth || document.documentElement.clientWidth || window.innerWidth || 1;
        const H = bgLayer.clientHeight || document.documentElement.clientHeight || window.innerHeight || 1;
        const hasDims = imgW > 0 && imgH > 0;
        const natW = hasDims ? imgW : W, natH = hasDims ? imgH : H;
        const scale = clampInt(transform?.scale, 50, 300, DEFAULT_BG_TRANSFORM.scale);
        const coverScale = Math.max(W / natW, H / natH);
        const dispW = natW * coverScale * (scale / 100), dispH = natH * coverScale * (scale / 100);
        const bound = (value, size, display) => {
          const limit = Math.abs(size - display) / (2 * display) * 100;
          return hasDims ? Math.min(limit, Math.max(-limit, finite(value))) : finite(value);
        };
        const x = bound(transform?.x, W, dispW), y = bound(transform?.y, H, dispH);
        const left = W / 2 - dispW / 2 + (x / 100) * dispW, top = H / 2 - dispH / 2 + (y / 100) * dispH;
        return { W, H, imgW: natW, imgH: natH, hasDims, scale, x, y, dispW, dispH, left, top };
      }

      const cleanTransform = (value, baked) => ({
        scale: clampInt(value?.scale, 50, 300, DEFAULT_BG_TRANSFORM.scale), x: finite(value?.x), y: finite(value?.y), baked
      });

      function placeBgImage(layout) {
        const box = layout ? { left: `${layout.left}px`, top: `${layout.top}px`, width: `${layout.dispW}px`, height: `${layout.dispH}px`, objectFit: 'fill' }
          : { left: '', top: '', width: '', height: '', objectFit: '' };
        Object.assign(bgImg.style, box);
      }

      function applyBackgroundTransform(next, persist = false) {
        const baked = next?.baked === true;
        if (baked && bgEditor.hidden) {
          bgTransform = cleanTransform(next, true);
          placeBgImage(null);
        } else {
          const layout = computeBgLayout(next, activeImgSize.w || bgImg.naturalWidth || 0, activeImgSize.h || bgImg.naturalHeight || 0);
          bgTransform = { scale: layout.scale, x: layout.x, y: layout.y, baked };
          placeBgImage(layout.hasDims ? layout : null);
        }
        bgEditorZoomValue.textContent = `${bgTransform.scale}%`;
        bgEditorZoomOut.disabled = bgTransform.scale <= 50;
        bgEditorZoomIn.disabled = bgTransform.scale >= 300;
        bgEditorResetPos.disabled = bgTransform.scale === DEFAULT_BG_TRANSFORM.scale &&
          Math.abs(bgTransform.x) < 0.01 && Math.abs(bgTransform.y) < 0.01;
        if (persist) writeStore(BG_TRANSFORM_KEY, JSON.stringify(bgTransform));
      }

      function showBgError(key) {
        bgError.hidden = !key;
        bgError.textContent = key ? t(key) : '';
      }

      function applyBackgroundImage(dataUrl) {
        const valid = typeof dataUrl === 'string' && DATA_IMAGE_RE.test(dataUrl);
        hasBgImage = valid;
        croppedBgUrl = valid ? dataUrl : '';
        bgLayer.hidden = bgEdit.hidden = bgReset.hidden = !valid;
        activeImgSize = valid && bgImg.getAttribute('src') === dataUrl
          ? { w: bgImg.naturalWidth || 0, h: bgImg.naturalHeight || 0 } : { w: 0, h: 0 };
        if (!valid) {
          bgImg.removeAttribute('src');
          return placeBgImage(null);
        }
        if (bgImg.getAttribute('src') !== dataUrl) bgImg.src = dataUrl;
        applyBackgroundTransform(bgTransform, false);
      }

      function resolveImageMime(file) {
        const rawType = typeof file?.type === 'string' ? file.type.split(';')[0].trim().toLowerCase() : '';
        if (ALLOWED_MIMES.has(rawType)) return rawType;
        const ext = typeof file?.name === 'string' ? file.name.split('.').pop()?.toLowerCase() : '';
        return ext && Object.hasOwn(MIME_BY_EXT, ext) ? MIME_BY_EXT[ext] : null;
      }

      function loadImageElement(dataUrl) {
        return new Promise(resolve => {
          const img = new Image();
          img.addEventListener('load', () => resolve(img), { once: true });
          img.addEventListener('error', () => resolve(null), { once: true });
          img.src = dataUrl;
        });
      }

      async function saveCroppedBgToStore(sourceUrl, transform, sourceMime) {
        const img = await loadImageElement(sourceUrl);
        if (!img || !img.naturalWidth || !img.naturalHeight) return null;
        const layout = computeBgLayout(transform, img.naturalWidth, img.naturalHeight);
        const outScale = Math.min(Math.min(window.devicePixelRatio || 1, 2), 1600 / Math.max(layout.W, layout.H, 1));
        const canvas = el('canvas', { width: Math.max(1, Math.round(layout.W * outScale)), height: Math.max(1, Math.round(layout.H * outScale)) });
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, layout.left * outScale, layout.top * outScale, layout.dispW * outScale, layout.dispH * outScale);
        const hasMargins = layout.left > 0.5 || layout.top > 0.5 ||
          layout.left + layout.dispW < layout.W - 0.5 || layout.top + layout.dispH < layout.H - 0.5;
        const candidates = !hasMargins && sourceMime === 'image/jpeg' ? [['image/jpeg', 0.92], ['image/jpeg', 0.82], ['image/jpeg', 0.72]]
          : sourceMime === 'image/webp' ? [['image/webp', 0.92], ['image/webp', 0.82], ['image/webp', 0.72]]
          : sourceMime === 'image/png' ? [['image/png', undefined], ['image/webp', 0.92], ['image/webp', 0.82]]
          : [['image/webp', 0.92], ['image/png', undefined]];
        if (!hasMargins && sourceMime !== 'image/jpeg' && sourceMime !== 'image/webp') candidates.push(['image/jpeg', 0.85]);
        let oversizedUrl = null;
        for (const [mime, quality] of candidates) {
          try {
            const url = quality === undefined ? canvas.toDataURL(mime) : canvas.toDataURL(mime, quality);
            if (!DATA_IMAGE_RE.test(url)) continue;
            if (url.length > MAX_STORED_BG_CHARS) oversizedUrl ??= url;
            else if (writeStore(BG_IMAGE_KEY, url)) return url;
          } catch {}
        }
        return oversizedUrl && writeStore(BG_IMAGE_KEY, oversizedUrl) ? oversizedUrl : null;
      }

      try {
        const saved = JSON.parse(readStore(BG_TRANSFORM_KEY) || 'null');
        bgTransform = cleanTransform(saved, saved?.baked === true);
      } catch {}
      applyBackgroundImage(readStore(BG_IMAGE_KEY));

      const fontColorReset = byId('settings-color-reset');
      function applyTextColor(entry, value, persist = false) {
        const valid = typeof value === 'string' && HEX_COLOR_RE.test(value);
        entry.custom = valid;
        for (const [name, color] of Object.entries(entry.vars(value))) {
          if (valid) root.setProperty(name, color);
          else root.removeProperty(name);
        }
        entry.input.value = valid ? value.toLowerCase() : entry.fallback();
        if (entry.reset) entry.reset.hidden = !valid;
        if (persist) writeStore(entry.key, valid ? value.toLowerCase() : null);
        fontColorReset.disabled = !colorInputs.some(item => item.group === 'font' && item.custom);
      }
      for (const entry of colorInputs) {
        applyTextColor(entry, readStore(entry.key), false);
        onEdit(entry.input, persist => applyTextColor(entry, entry.input.value, persist));
        entry.reset?.addEventListener('click', () => applyTextColor(entry, null, true));
      }
      fontColorReset.addEventListener('click', () => {
        for (const entry of colorInputs) if (entry.group === 'font') applyTextColor(entry, null, true);
      });

      const themeObserver = new MutationObserver(() => {
        for (const entry of colorInputs) if (!entry.custom) entry.input.value = entry.fallback();
        if (!cardCustomColor) cardColorInput.value = cardColorFallback();
      });
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

      const CARD_COLOR_KEY = 'tps:panel-card-color', CARD_OPACITY_KEY = 'tps:panel-card-opacity';
      const [cardColorInput, cardOpacityInput, cardOpacityValue, cardReset] =
        ['color', 'opacity', 'opacity-value', 'reset'].map(name => byId('settings-card-' + name));
      const cardColorFallback = () => dark() ? '#262628' : '#ffffff';
      let cardCustomColor = false, cardOpacity = 100;

      function applyCardStyle({ color, opacity }, persist = false) {
        const validColor = typeof color === 'string' && HEX_COLOR_RE.test(color);
        cardCustomColor = validColor;
        if (validColor) root.setProperty('--record-card-bg', color.toLowerCase());
        else root.removeProperty('--record-card-bg');
        cardColorInput.value = validColor ? color.toLowerCase() : cardColorFallback();
        cardOpacity = clampInt(opacity, 0, 100, 100);
        for (const [name, value] of [['--record-card-opacity', `${cardOpacity}%`], ['--record-card-blur', 'blur(8px)']]) {
          if (cardOpacity < 100) root.setProperty(name, value);
          else root.removeProperty(name);
        }
        cardOpacityInput.value = String(cardOpacity);
        cardOpacityValue.textContent = `${cardOpacity}%`;
        cardReset.disabled = !cardCustomColor && cardOpacity === 100;
        if (persist) {
          writeStore(CARD_COLOR_KEY, validColor ? color.toLowerCase() : null);
          writeStore(CARD_OPACITY_KEY, cardOpacity < 100 ? String(cardOpacity) : null);
        }
      }
      applyCardStyle({ color: readStore(CARD_COLOR_KEY), opacity: readStore(CARD_OPACITY_KEY) ?? 100 }, false);
      onEdit(cardColorInput, persist => applyCardStyle({ color: cardColorInput.value, opacity: cardOpacity }, persist));
      onEdit(cardOpacityInput, persist => applyCardStyle({ color: cardCustomColor ? cardColorInput.value : null, opacity: cardOpacityInput.value }, persist));
      cardReset.addEventListener('click', () => applyCardStyle({ color: null, opacity: 100 }, true));

      const STAR_RATIO_KEY = 'tps:panel-star-ratio';
      const STAR_SPEED_KEY = 'tps:panel-star-speed';
      const [starRatioInput, starRatioValue, starSpeedInput, starSpeedValue, starReset] =
        ['ratio', 'ratio-value', 'speed', 'speed-value', 'reset'].map(name => byId('settings-star-' + name));
      let starRatio = 100, starSpeed = 1;

      function applyStarTwinkle({ ratio, speed }, persist = false) {
        starRatio = Math.round(clampInt(ratio, 0, 100, 100) / 10) * 10;
        const rawSpeed = Number(speed);
        starSpeed = Number.isFinite(rawSpeed) ? Math.round(Math.min(2, Math.max(0, rawSpeed)) * 10) / 10 : 1;
        // Speed 0 turns twinkling off, so every star stays still.
        document.documentElement.dataset.starRatio = String(starSpeed === 0 ? 0 : starRatio);
        if (starSpeed === 1 || starSpeed === 0) root.removeProperty('--star-speed');
        else root.setProperty('--star-speed', String(starSpeed));
        starRatioInput.value = String(starRatio);
        starRatioValue.textContent = `${starRatio}%`;
        starSpeedInput.value = String(starSpeed);
        starSpeedValue.textContent = `${starSpeed.toFixed(1)}×`;
        starReset.disabled = starRatio === 100 && starSpeed === 1;
        if (persist) {
          writeStore(STAR_RATIO_KEY, starRatio === 100 ? null : String(starRatio));
          writeStore(STAR_SPEED_KEY, starSpeed === 1 ? null : String(starSpeed));
        }
        document.dispatchEvent(new Event('tps-star-twinkle-changed'));
      }
      applyStarTwinkle({ ratio: readStore(STAR_RATIO_KEY) ?? 100, speed: readStore(STAR_SPEED_KEY) ?? 1 }, false);
      onEdit(starRatioInput, persist => applyStarTwinkle({ ratio: starRatioInput.value, speed: starSpeed }, persist));
      onEdit(starSpeedInput, persist => applyStarTwinkle({ ratio: starRatio, speed: starSpeedInput.value }, persist));
      starReset.addEventListener('click', () => applyStarTwinkle({ ratio: 100, speed: 1 }, true));

      const HARNESS_INTERVAL_KEY = 'tps:panel-harness-interval';
      const [harnessIntervalInput, harnessIntervalValue, harnessReset] =
        ['interval', 'interval-value', 'reset'].map(name => byId('settings-harness-' + name));
      let harnessInterval = 5;

      function applyHarnessInterval(value, persist = false) {
        harnessInterval = clampInt(value, 0, 10, 5);
        document.documentElement.dataset.harnessInterval = String(harnessInterval);
        harnessIntervalInput.value = String(harnessInterval);
        harnessIntervalValue.textContent = `${harnessInterval}s`;
        harnessReset.disabled = harnessInterval === 5;
        if (persist) writeStore(HARNESS_INTERVAL_KEY, harnessInterval === 5 ? null : String(harnessInterval));
        document.dispatchEvent(new Event('tps-harness-interval-changed'));
      }
      applyHarnessInterval(readStore(HARNESS_INTERVAL_KEY) ?? 5, false);
      onEdit(harnessIntervalInput, persist => applyHarnessInterval(harnessIntervalInput.value, persist));
      harnessReset.addEventListener('click', () => applyHarnessInterval(5, true));

      function setOpen(open, restoreFocus = false) {
        dialog.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        if (open) {
          showBgError('');
          closeButton.focus();
        } else if (restoreFocus) toggle.focus();
      }

      async function openEditor() {
        if (!hasBgImage || editorBusy || !bgEditor.hidden) return;
        editorBusy = true;
        try {
          const savedCropped = readStore(BG_IMAGE_KEY);
          if (!savedCropped || !DATA_IMAGE_RE.test(savedCropped)) return;
          croppedBgUrl = savedCropped;
          const origUrl = await readOriginalBg();
          if (lifetime.signal.aborted) return;
          const useOriginal = Boolean(origUrl && DATA_IMAGE_RE.test(origUrl));
          const sourceUrl = useOriginal ? origUrl : croppedBgUrl;
          const loaded = await loadImageElement(sourceUrl);
          if (lifetime.signal.aborted || !loaded) return;
          beforeEdit = { ...bgTransform };
          editingOriginal = useOriginal;
          editingSourceUrl = sourceUrl;
          activeImgSize = { w: loaded.naturalWidth || 0, h: loaded.naturalHeight || 0 };
          if (bgImg.getAttribute('src') !== sourceUrl) bgImg.src = sourceUrl;
          setOpen(false, false);
          panelMain.hidden = true;
          document.body.classList.add('is-bg-editing');
          bgEditor.hidden = false;
          applyBackgroundTransform(!useOriginal && bgTransform.baked ? { ...DEFAULT_BG_TRANSFORM } : { ...bgTransform, baked: false }, false);
          bgEditorSave.focus();
        } finally {
          editorBusy = false;
        }
      }

      function leaveEditor(nextTransform, nextUrl) {
        bgTransform = nextTransform ?? (beforeEdit ? { ...beforeEdit } : { ...DEFAULT_BG_TRANSFORM });
        beforeEdit = null;
        editingOriginal = false;
        editingSourceUrl = '';
        bgEditor.hidden = true;
        document.body.classList.remove('is-bg-editing');
        panelMain.hidden = false;
        if (nextTransform) writeStore(BG_TRANSFORM_KEY, JSON.stringify(bgTransform));
        applyBackgroundImage(nextUrl ?? croppedBgUrl);
      }

      async function closeEditor(save) {
        if (bgEditor.hidden || editorBusy) return;
        dragState = null;
        bgEditor.classList.remove('is-dragging');
        if (!save) {
          leaveEditor();
          return toggle.focus();
        }
        editorBusy = bgEditorSave.disabled = true;
        try {
          const sourceUrl = editingSourceUrl || croppedBgUrl;
          const sourceMime = /^data:(image\/[a-z0-9+.-]+);base64,/i.exec(sourceUrl)?.[1].toLowerCase() ?? '';
          const raster = RASTER_CROP_MIMES.has(sourceMime);
          const nextUrl = raster ? await saveCroppedBgToStore(sourceUrl, bgTransform, sourceMime)
            : writeStore(BG_IMAGE_KEY, sourceUrl) ? sourceUrl : null;
          if (!nextUrl) {
            leaveEditor();
            setOpen(true, false);
            return showBgError('settings-bg-error-save');
          }
          const kept = { scale: bgTransform.scale, x: bgTransform.x, y: bgTransform.y };
          leaveEditor(raster ? { ...(editingOriginal ? kept : { scale: 100, x: 0, y: 0 }), baked: true } : { ...kept, baked: false }, nextUrl);
          toggle.focus();
        } finally {
          editorBusy = bgEditorSave.disabled = false;
        }
      }

      toggle.addEventListener('click', () => setOpen(dialog.hidden, !dialog.hidden));
      closeButton.addEventListener('click', () => setOpen(false, true));
      dialog.addEventListener('click', event => {
        if (event.target === dialog) setOpen(false, true);
      });
      document.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || (bgEditor.hidden && dialog.hidden)) return;
        event.preventDefault();
        if (!bgEditor.hidden) void closeEditor(false);
        else setOpen(false, true);
      }, listen);

      bgUpload.addEventListener('click', () => bgInput.click());
      bgEdit.addEventListener('click', () => void openEditor());
      bgReset.addEventListener('click', () => {
        showBgError('');
        writeStore(BG_IMAGE_KEY, null);
        writeStore(BG_TRANSFORM_KEY, null);
        void writeOriginalBg(null);
        bgTransform = { ...DEFAULT_BG_TRANSFORM };
        applyBackgroundTransform(bgTransform, false);
        applyBackgroundImage('');
      });

      const transformBy = change => applyBackgroundTransform({ ...bgTransform, ...change(bgTransform) }, false);
      bgEditorBar.addEventListener('pointerdown', event => event.stopPropagation());
      bgEditorZoomOut.addEventListener('click', () => transformBy(({ scale }) => ({ scale: scale - 10 })));
      bgEditorZoomIn.addEventListener('click', () => transformBy(({ scale }) => ({ scale: scale + 10 })));
      bgEditorResetPos.addEventListener('click', () => transformBy(() => ({ scale: DEFAULT_BG_TRANSFORM.scale, x: 0, y: 0 })));
      bgEditorCancel.addEventListener('click', () => void closeEditor(false));
      bgEditorSave.addEventListener('click', () => void closeEditor(true));

      bgEditor.addEventListener('pointerdown', event => {
        if (!hasBgImage || bgEditor.hidden || editorBusy || (event.pointerType === 'mouse' && event.button !== 0)) return;
        if (bgEditorBar.contains(event.target)) return;
        const layout = computeBgLayout(bgTransform, activeImgSize.w || bgImg.naturalWidth || 0, activeImgSize.h || bgImg.naturalHeight || 0);
        if (!layout.dispW || !layout.dispH) return;
        dragState = { pointerId: event.pointerId, lastClientX: event.clientX, lastClientY: event.clientY, dispW: layout.dispW, dispH: layout.dispH };
        bgEditor.classList.add('is-dragging');
        bgEditor.setPointerCapture?.(event.pointerId);
      });
      bgEditor.addEventListener('pointermove', event => {
        if (!dragState || event.pointerId !== dragState.pointerId) return;
        const dx = ((event.clientX - dragState.lastClientX) / dragState.dispW) * 100;
        const dy = ((event.clientY - dragState.lastClientY) / dragState.dispH) * 100;
        dragState.lastClientX = event.clientX;
        dragState.lastClientY = event.clientY;
        transformBy(({ x, y }) => ({ x: x + dx, y: y + dy }));
      });
      function stopDrag(event) {
        if (!dragState || event.pointerId !== dragState.pointerId) return;
        if (bgEditor.hasPointerCapture?.(event.pointerId)) bgEditor.releasePointerCapture(event.pointerId);
        dragState = null;
        bgEditor.classList.remove('is-dragging');
      }
      bgEditor.addEventListener('pointerup', stopDrag);
      bgEditor.addEventListener('pointercancel', stopDrag);
      bgEditor.addEventListener('wheel', event => {
        if (!hasBgImage || bgEditor.hidden || editorBusy) return;
        event.preventDefault();
        transformBy(({ scale }) => ({ scale: scale + (event.deltaY < 0 ? 5 : -5) }));
      }, { passive: false });

      const refitBackground = () => {
        if (hasBgImage && (!bgEditor.hidden || !bgTransform.baked)) applyBackgroundTransform(bgTransform, false);
      };
      const bgResizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(refitBackground) : null;
      bgResizeObserver?.observe(bgLayer);
      bgImg.addEventListener('load', () => {
        if (!hasBgImage) return;
        activeImgSize = { w: bgImg.naturalWidth || 0, h: bgImg.naturalHeight || 0 };
        refitBackground();
      }, listen);

      bgInput.addEventListener('change', async () => {
        const file = bgInput.files?.[0];
        bgInput.value = '';
        if (!file) return;
        showBgError('');
        const mime = resolveImageMime(file);
        if (!mime) return showBgError('settings-bg-error-type');
        if (file.size > MAX_BG_BYTES) return showBgError('settings-bg-error-size');
        try {
          const originalDataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
            reader.onerror = () => reject(new Error('read_failed'));
            reader.readAsDataURL(new Blob([file], { type: mime }));
          });
          const loaded = DATA_IMAGE_RE.test(originalDataUrl) ? await loadImageElement(originalDataUrl) : null;
          if (!loaded) return showBgError('settings-bg-error-type');
          const isRaster = RASTER_CROP_MIMES.has(mime);
          const nextTransform = { scale: 100, x: 0, y: 0, baked: isRaster };
          const nextCroppedUrl = isRaster ? await saveCroppedBgToStore(originalDataUrl, nextTransform, mime)
            : writeStore(BG_IMAGE_KEY, originalDataUrl) ? originalDataUrl : null;
          if (!nextCroppedUrl) return showBgError('settings-bg-error-save');
          await writeOriginalBg(originalDataUrl);
          bgTransform = nextTransform;
          writeStore(BG_TRANSFORM_KEY, JSON.stringify(bgTransform));
          applyBackgroundImage(nextCroppedUrl);
        } catch {
          showBgError('settings-bg-error-type');
        }
      });

      for (const link of [byId('panel-repo-link'), byId('panel-star-link')]) {
        link?.addEventListener('click', event => {
          if (typeof window.orca?.shell?.openExternal !== 'function') return;
          event.preventDefault();
          void window.orca.shell.openExternal(link.href).catch(() => {});
        }, listen);
      }

      let panelInView = true;
      function updateMotionPause() {
        const paused = document.hidden || !panelInView;
        if (document.documentElement.classList.contains('is-motion-paused') === paused) return;
        document.documentElement.classList.toggle('is-motion-paused', paused);
        document.dispatchEvent(new Event('tps-motion-changed'));
      }
      document.addEventListener('visibilitychange', updateMotionPause, listen);
      const motionObserver = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
        panelInView = entries.some(entry => entry.isIntersecting);
        updateMotionPause();
      }) : null;
      motionObserver?.observe(document.documentElement);
      updateMotionPause();

      window.addEventListener('pagehide', () => {
        motionObserver?.disconnect();
        bgResizeObserver?.disconnect();
        themeObserver.disconnect();
        lifetime.abort();
      }, { once: true });
    })();

    document.dispatchEvent(new Event('DOMContentLoaded'));
}
