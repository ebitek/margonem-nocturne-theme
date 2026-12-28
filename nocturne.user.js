// ==UserScript==
// @name         Margonem Nocturne — Dark Violet Clean Theme
// @namespace    https://github.com/ebitek/margonem-nocturne-theme
// @version      4.3.1
// @description  Cozy Twilight Dark Violet do Margonem.pl — ciepły aksamitny fiolet ze złotymi detalami, 0 PNG, 0 blur, 100% belek i 40+ pop-upów NI + Lootlog, Yuuki Pack, NI Essentials, Maddonz, Gargonem, Nerthus.
// @author       ebitek / Nocturne Theme
// @match        https://*.margonem.pl/*
// @match        https://margonem.pl/*
// @exclude      https://forum.margonem.pl/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=margonem.pl
// @resource     nocturneCSS https://raw.githubusercontent.com/ebitek/margonem-nocturne-theme/main/dist/nocturne.min.css?v=4.3.1
// @updateURL    https://raw.githubusercontent.com/ebitek/margonem-nocturne-theme/main/nocturne.user.js
// @downloadURL  https://raw.githubusercontent.com/ebitek/margonem-nocturne-theme/main/nocturne.user.js
// @grant        GM_getResourceText
// @grant        GM_registerMenuCommand
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  const VERSION = '4.3.1';
  const STORAGE_KEY = 'mn_nocturne_cfg_v4';
  const RAW_CSS_URL =
    'https://raw.githubusercontent.com/ebitek/margonem-nocturne-theme/main/dist/nocturne.min.css';

  const DEFAULT_CFG = {
    enabled: true,
    accent: 'dusk',     // 'dusk' | 'deep' | 'slate'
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

  function saveCfg(c) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(c));
    } catch (_) {}
  }

  let cfg = loadCfg();
  let mainStyleEl = null;

  /* 1. Apply <html> classes IMMEDIATELY at document-start (0ms, zero FOUC, O(1) toggle!) */
  function applyHtmlClasses() {
    const html = document.documentElement;
    if (!html) return;
    const isLobby = location.hostname === 'www.margonem.pl' || location.hostname === 'margonem.pl';
    html.classList.toggle('mn-enabled', cfg.enabled);
    html.classList.toggle('mn-lobby', cfg.enabled && isLobby);
    html.classList.toggle('mn-accent-deep', cfg.accent === 'deep');
    html.classList.toggle('mn-accent-slate', cfg.accent === 'slate');
    html.classList.toggle('mn-perf', cfg.perf);
    html.classList.toggle('mn-no-rarity', !cfg.rarity);
    html.classList.toggle('mn-no-addons', !cfg.addons);

    if (mainStyleEl) mainStyleEl.disabled = !cfg.enabled;
    const btn = document.getElementById('mn-launcher-btn');
    if (btn) btn.style.display = cfg.showButton ? 'flex' : 'none';
  }

  /* 2. Lightweight Google Fonts (latin-ext for Polish diacritics, swap) */
  function injectFonts() {
    const head = document.head || document.documentElement;
    if (!head || document.getElementById('mn-fonts')) return;
    const font = document.createElement('link');
    font.id = 'mn-fonts';
    font.rel = 'stylesheet';
    font.href =
      'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';
    head.appendChild(font);
  }

  /* 3. Synchronous CSS Mount from Tampermonkey @resource cache + debounced <head> tail guard */
  function mountStyle(cssText) {
    const head = document.head || document.documentElement;
    if (!head) return;
    if (!mainStyleEl) {
      mainStyleEl = document.createElement('style');
      mainStyleEl.id = 'mn-nocturne-css';
    }
    mainStyleEl.textContent = cssText;
    mainStyleEl.disabled = !cfg.enabled;
    head.appendChild(mainStyleEl);
  }

  function injectCSS(forceFresh) {
    if (!forceFresh && typeof GM_getResourceText === 'function') {
      const cached = GM_getResourceText('nocturneCSS');
      if (cached && cached.length > 200) {
        mountStyle(cached);
        if (cached.includes('v' + VERSION)) return;
      }
    }
    fetch(RAW_CSS_URL + '?v=' + VERSION + '&t=' + Date.now(), { cache: 'no-store' })
      .then((r) => (r.ok ? r.text() : ''))
      .then((css) => {
        if (css) mountStyle(css);
      })
      .catch(() => {});
  }

  function startHeadGuard() {
    const head = document.head;
    if (!head) return;
    let t = null;
    new MutationObserver(() => {
      if (!mainStyleEl || !cfg.enabled || head.lastElementChild === mainStyleEl) return;
      clearTimeout(t);
      t = setTimeout(() => {
        if (mainStyleEl && head.lastElementChild !== mainStyleEl) head.appendChild(mainStyleEl);
      }, 250);
    }).observe(head, { childList: true });
  }

  /* 4. ULTRA-LIGHT Shallow Scanner ONLY for standalone unprefixed micro-widgets
        (DOBIJATOR, AUTO F, Tytan Helper). Lootlog, Yuuki Pack, NI Essentials,
        Maddonz, Gargonem & ALL Margonem NI bars/popups are 100% pure static CSS!
        ZERO subtree observers, ZERO per-frame work, ZERO forced reflows! */
  const ALREADY_STYLED_ROOTS =
    '#lootlog-root, .ll-theme-boundary, #yuuki-pack-wrapper, #yuuki-pack, .yuuki-window, #maddonz, .maddonz, .dad-popup, #dad-tp-bag, .gargonem-jsx-root, .game-window-positioner, .layer, .border-window, .tip-wrapper, #tip, .popup-menu, #mn-launcher-btn, #mn-settings-panel';

  function parseRGB(str) {
    if (!str || str === 'transparent') return null;
    const m = str.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/);
    return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
  }

  function tagStandaloneWidgets() {
    if (!cfg.enabled || !cfg.addons || !document.body) return;
    const children = document.body.children;
    for (let i = 0; i < children.length; i++) {
      const el = children[i];
      if (el.nodeType !== 1 || el.dataset.mnAddon || el.matches(ALREADY_STYLED_ROOTS)) continue;
      if (el.tagName !== 'DIV' && el.tagName !== 'SECTION' && el.tagName !== 'ASIDE') continue;

      const cs = getComputedStyle(el);
      if (cs.display === 'none' || (cs.position !== 'fixed' && cs.position !== 'absolute')) continue;

      const bg = parseRGB(cs.backgroundColor);
      if (!bg || bg.a < 0.25) continue;
      const max = Math.max(bg.r, bg.g, bg.b);
      const min = Math.min(bg.r, bg.g, bg.b);
      if (max <= 95 && max - min <= 30) {
        el.dataset.mnAddon = 'panel';
        el.querySelectorAll('button').forEach((b) => {
          if (b.dataset.mnAddon) return;
          const bbg = parseRGB(getComputedStyle(b).backgroundColor);
          if (!bbg || bbg.a < 0.15) return;
          const bmax = Math.max(bbg.r, bbg.g, bbg.b);
          const bmin = Math.min(bbg.r, bbg.g, bbg.b);
          if (bbg.r >= 135 && bbg.r - bbg.g >= 55) b.dataset.mnAddon = 'btn-danger';
          else if (bmax - bmin <= 28) b.dataset.mnAddon = 'btn';
        });
      }
    }
  }

  /* 5. Compact Quick-Settings Drawer (Alt+Shift+N) */
  function buildDrawer() {
    if (document.getElementById('mn-settings-panel')) return;

    const btn = document.createElement('button');
    btn.id = 'mn-launcher-btn';
    btn.type = 'button';
    btn.title = 'Nocturne Cozy Twilight v4 — Ustawienia (Alt+Shift+N)';
    btn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

    const panel = document.createElement('div');
    panel.id = 'mn-settings-panel';
    panel.innerHTML = `
      <div class="mn-sp-head">
        <span class="mn-sp-title">✦ Nocturne Cozy</span>
        <span class="mn-sp-ver">v${VERSION}</span>
      </div>
      <div style="margin-bottom:8px;">
        <span class="mn-sp-label">Klimat motywu</span>
        <div class="mn-sp-pills">
          <button type="button" class="mn-pill" data-accent="dusk">Twilight</button>
          <button type="button" class="mn-pill" data-accent="deep">Berry</button>
          <button type="button" class="mn-pill" data-accent="slate">Moonlit</button>
        </div>
      </div>
      <label class="mn-sp-row">
        <span><span class="mn-sp-label">Motyw aktywny</span><span class="mn-sp-sub">Natychmiastowy przełącznik</span></span>
        <input type="checkbox" class="mn-toggle" data-key="enabled">
      </label>
      <label class="mn-sp-row">
        <span><span class="mn-sp-label">Styl dodatków</span><span class="mn-sp-sub">Lootlog, Yuuki, NI Ess., Maddonz…</span></span>
        <input type="checkbox" class="mn-toggle" data-key="addons">
      </label>
      <label class="mn-sp-row">
        <span><span class="mn-sp-label">Ramki rzadkości</span><span class="mn-sp-sub">Subtelny obrys Leg/Her/Uni</span></span>
        <input type="checkbox" class="mn-toggle" data-key="rarity">
      </label>
      <label class="mn-sp-row">
        <span><span class="mn-sp-label">Tryb wydajnościowy</span><span class="mn-sp-sub">0 cieni i animacji (max FPS)</span></span>
        <input type="checkbox" class="mn-toggle" data-key="perf">
      </label>
      <div class="mn-sp-actions">
        <button type="button" class="mn-sp-action-btn" id="mn-reload-btn">Odśwież CSS z GitHuba</button>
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
        applyHtmlClasses();
        syncUI();
      }
      if (e.target.id === 'mn-reload-btn') {
        injectCSS(true);
        tagStandaloneWidgets();
        e.target.textContent = 'Odświeżono!';
        setTimeout(() => (e.target.textContent = 'Odśwież CSS z GitHuba'), 1400);
      }
    });

    panel.addEventListener('change', (e) => {
      const key = e.target.dataset && e.target.dataset.key;
      if (key) {
        cfg[key] = e.target.checked;
        saveCfg(cfg);
        applyHtmlClasses();
        if (key === 'addons' && cfg.addons) tagStandaloneWidgets();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.altKey && e.shiftKey && e.code === 'KeyN') panel.classList.toggle('open');
    });

    syncUI();
    document.body.appendChild(btn);
    document.body.appendChild(panel);
  }

  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('Otwórz ustawienia Nocturne (Alt+Shift+N)', () => {
      const p = document.getElementById('mn-settings-panel');
      if (p) p.classList.toggle('open');
    });
    GM_registerMenuCommand('Pokaż / ukryj ikonę księżyca', () => {
      cfg.showButton = !cfg.showButton;
      saveCfg(cfg);
      applyHtmlClasses();
    });
    GM_registerMenuCommand('Wymuś przeładowanie CSS z GitHuba', () => {
      injectCSS(true);
      tagStandaloneWidgets();
    });
  }

  /* Boot immediately at document-start */
  applyHtmlClasses();
  injectFonts();
  injectCSS(false);

  const onReady = () => {
    startHeadGuard();
    applyHtmlClasses();
    buildDrawer();
    setTimeout(tagStandaloneWidgets, 600);
    setTimeout(tagStandaloneWidgets, 2500);
    /* Shallow body-only childList observer for late-mounted standalone widgets */
    let wt = null;
    new MutationObserver(() => {
      clearTimeout(wt);
      wt = setTimeout(tagStandaloneWidgets, 350);
    }).observe(document.body, { childList: true });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
