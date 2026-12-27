// ==UserScript==
// @name         Margonem Nocturne — Dark Violet Clean Theme
// @namespace    https://github.com/YOUR_GITHUB_USER/margonem-nocturne-theme
// @version      1.0.0
// @description  Lekki, czysty motyw Dark Violet (przygaszony fiolet) do Margonem.pl (NI + wszystkie pop-upy + Lootlog, Gargonem, Maddonz, Nerthus i inne dodatki).
// @author       Nocturne Theme
// @match        https://*.margonem.pl/*
// @match        https://margonem.pl/*
// @exclude      https://forum.margonem.pl/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=margonem.pl
// @resource     nocturneCSS https://cdn.jsdelivr.net/gh/YOUR_GITHUB_USER/margonem-nocturne-theme@main/dist/nocturne.min.css
// @updateURL    https://raw.githubusercontent.com/YOUR_GITHUB_USER/margonem-nocturne-theme/main/nocturne.user.js
// @downloadURL  https://raw.githubusercontent.com/YOUR_GITHUB_USER/margonem-nocturne-theme/main/nocturne.user.js
// @grant        GM_addStyle
// @grant        GM_getResourceText
// @grant        GM_registerMenuCommand
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  const VERSION = '1.0.0';
  const STORAGE_KEY = 'mn_nocturne_cfg_v1';
  const FALLBACK_CSS_URL =
    'https://raw.githubusercontent.com/YOUR_GITHUB_USER/margonem-nocturne-theme/main/dist/nocturne.min.css';

  const DEFAULT_CFG = {
    enabled: true,
    accent: 'dusk',     // 'dusk' | 'deep' | 'slate'
    compact: false,
    perf: false,
    rarity: true,
    addons: true,
    showButton: true,
  };

  function loadCfg() {
    try {
      return Object.assign({}, DEFAULT_CFG, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
    } catch (_) {
      return Object.assign({}, DEFAULT_CFG);
    }
  }

  function saveCfg(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (_) {}
  }

  let cfg = loadCfg();
  let styleEl = null;

  /* 1. Inject Google Fonts cleanly (Plus Jakarta Sans + JetBrains Mono, latin-ext for PL) */
  function injectFonts() {
    const head = document.head || document.documentElement;
    if (!head || document.getElementById('mn-fonts')) return;

    const p1 = document.createElement('link');
    p1.rel = 'preconnect';
    p1.href = 'https://fonts.googleapis.com';

    const p2 = document.createElement('link');
    p2.rel = 'preconnect';
    p2.href = 'https://fonts.gstatic.com';
    p2.crossOrigin = 'anonymous';

    const font = document.createElement('link');
    font.id = 'mn-fonts';
    font.rel = 'stylesheet';
    font.href =
      'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

    head.appendChild(p1);
    head.appendChild(p2);
    head.appendChild(font);
  }

  /* 2. Inject Theme CSS from cached Tampermonkey @resource (0ms startup, zero FOUC) */
  function injectCSS(forceFresh) {
    if (styleEl && styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);

    if (!forceFresh && typeof GM_getResourceText === 'function') {
      const cached = GM_getResourceText('nocturneCSS');
      if (cached && cached.length > 200) {
        styleEl = GM_addStyle(cached);
        return;
      }
    }

    fetch(FALLBACK_CSS_URL + '?t=' + Date.now())
      .then((r) => (r.ok ? r.text() : ''))
      .then((css) => {
        if (css) styleEl = GM_addStyle(css);
      })
      .catch(() => {});
  }

  /* 3. Apply Lightweight Body Classes (Zero polling, zero MutationObservers) */
  function applyClasses() {
    const body = document.body;
    if (!body) return;

    const isLobby = location.hostname === 'www.margonem.pl' || location.hostname === 'margonem.pl';
    body.classList.toggle('mn-enabled', cfg.enabled);
    body.classList.toggle('mn-lobby', cfg.enabled && isLobby);
    body.classList.toggle('mn-accent-deep', cfg.accent === 'deep');
    body.classList.toggle('mn-accent-slate', cfg.accent === 'slate');
    body.classList.toggle('mn-compact', cfg.compact);
    body.classList.toggle('mn-perf', cfg.perf);
    body.classList.toggle('mn-no-rarity', !cfg.rarity);
    body.classList.toggle('mn-no-addons', !cfg.addons);

    if (styleEl) styleEl.disabled = !cfg.enabled;
    const btn = document.getElementById('mn-launcher-btn');
    if (btn) btn.style.display = cfg.showButton ? 'flex' : 'none';
  }

  /* 4. Minimal Quick-Settings Drawer (Alt+Shift+N or small corner moon button) */
  function buildQuickDrawer() {
    if (document.getElementById('mn-settings-panel')) return;

    const btn = document.createElement('button');
    btn.id = 'mn-launcher-btn';
    btn.type = 'button';
    btn.title = 'Nocturne Theme — Ustawienia (Alt+Shift+N)';
    btn.innerHTML =
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

    const panel = document.createElement('div');
    panel.id = 'mn-settings-panel';
    panel.innerHTML = `
      <div class="mn-sp-head">
        <span class="mn-sp-title">Nocturne Theme</span>
        <span class="mn-sp-ver">v${VERSION}</span>
      </div>
      <div style="margin-bottom:8px;">
        <span class="mn-sp-label">Odcień fioletu</span>
        <div class="mn-sp-pills">
          <button type="button" class="mn-pill" data-accent="dusk">Dusk</button>
          <button type="button" class="mn-pill" data-accent="deep">Amethyst</button>
          <button type="button" class="mn-pill" data-accent="slate">Slate</button>
        </div>
      </div>
      <label class="mn-sp-row">
        <span><span class="mn-sp-label">Motyw aktywny</span><span class="mn-sp-sub">Włącz / wyłącz styl</span></span>
        <input type="checkbox" class="mn-toggle" data-key="enabled">
      </label>
      <label class="mn-sp-row">
        <span><span class="mn-sp-label">Tryb kompaktowy</span><span class="mn-sp-sub">Mniejsze odstępy okien</span></span>
        <input type="checkbox" class="mn-toggle" data-key="compact">
      </label>
      <label class="mn-sp-row">
        <span><span class="mn-sp-label">Tryb wydajnościowy</span><span class="mn-sp-sub">0 cieni i animacji (max FPS)</span></span>
        <input type="checkbox" class="mn-toggle" data-key="perf">
      </label>
      <label class="mn-sp-row">
        <span><span class="mn-sp-label">Ramki rzadkości</span><span class="mn-sp-sub">Delikatny akcent Leg/Her/Uni</span></span>
        <input type="checkbox" class="mn-toggle" data-key="rarity">
      </label>
      <label class="mn-sp-row">
        <span><span class="mn-sp-label">Styl dodatków</span><span class="mn-sp-sub">Lootlog, Gargonem, Maddonz…</span></span>
        <input type="checkbox" class="mn-toggle" data-key="addons">
      </label>
      <div class="mn-sp-foot">
        <span>Skrót: Alt+Shift+N</span>
        <a href="#" id="mn-reload-css" style="color:var(--mn-accent-text);text-decoration:none;">Odśwież CSS</a>
      </div>
    `;

    function syncUI() {
      panel.querySelectorAll('.mn-pill').forEach((el) => {
        el.classList.toggle('active', el.dataset.accent === cfg.accent);
      });
      panel.querySelectorAll('.mn-toggle').forEach((el) => {
        el.checked = Boolean(cfg[el.dataset.key]);
      });
    }

    btn.addEventListener('click', () => panel.classList.toggle('open'));

    panel.addEventListener('click', (e) => {
      const pill = e.target.closest('.mn-pill');
      if (pill) {
        cfg.accent = pill.dataset.accent;
        saveCfg(cfg);
        applyClasses();
        syncUI();
      }
      if (e.target.id === 'mn-reload-css') {
        e.preventDefault();
        injectCSS(true);
      }
    });

    panel.addEventListener('change', (e) => {
      const key = e.target.dataset && e.target.dataset.key;
      if (key) {
        cfg[key] = e.target.checked;
        saveCfg(cfg);
        applyClasses();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyN') {
        panel.classList.toggle('open');
      }
    });

    syncUI();
    document.body.appendChild(btn);
    document.body.appendChild(panel);
  }

  /* 5. Tampermonkey Menu Commands */
  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('Otwórz ustawienia Nocturne (Alt+Shift+N)', () => {
      const p = document.getElementById('mn-settings-panel');
      if (p) p.classList.toggle('open');
    });
    GM_registerMenuCommand('Pokaż / ukryj ikonę księżyca', () => {
      cfg.showButton = !cfg.showButton;
      saveCfg(cfg);
      applyClasses();
    });
    GM_registerMenuCommand('Wymuś przeładowanie CSS z GitHuba', () => injectCSS(true));
  }

  /* Boot immediately at document-start for zero flash */
  injectFonts();
  injectCSS(false);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      applyClasses();
      buildQuickDrawer();
    });
  } else {
    applyClasses();
    buildQuickDrawer();
  }
})();
