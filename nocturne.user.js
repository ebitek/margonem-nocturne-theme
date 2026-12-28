// ==UserScript==
// @name         Margonem Nocturne — Dark Violet Clean Theme
// @namespace    https://github.com/ebitek/margonem-nocturne-theme
// @version      2.0.0
// @description  Elegancki, stonowany motyw Dark Violet do Margonem.pl (NI + wszystkie 40+ pop-upów + Shadow DOM Lootlog + Yuuki Pack, NI Essentials, Tytan Helper, Dobijator, Auto F, Gargonem, Maddonz, Nerthus).
// @author       ebitek / Nocturne Theme
// @match        https://*.margonem.pl/*
// @match        https://margonem.pl/*
// @exclude      https://forum.margonem.pl/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=margonem.pl
// @resource     nocturneCSS https://raw.githubusercontent.com/ebitek/margonem-nocturne-theme/main/dist/nocturne.min.css
// @updateURL    https://raw.githubusercontent.com/ebitek/margonem-nocturne-theme/main/nocturne.user.js
// @downloadURL  https://raw.githubusercontent.com/ebitek/margonem-nocturne-theme/main/nocturne.user.js
// @grant        GM_getResourceText
// @grant        GM_registerMenuCommand
// @run-at       document-start
// ==/UserScript==

(function () {
  'use strict';

  const VERSION = '2.0.0';
  const STORAGE_KEY = 'mn_nocturne_cfg_v2';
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

  /* Dedicated Shadow DOM stylesheet injected into Lootlog (and any Shadow-DOM addon) */
  const SHADOW_CSS = `
    :host, :root {
      --background: 254 27% 10% !important;
      --foreground: 256 42% 92% !important;
      --card: 254 27% 13% !important;
      --card-foreground: 256 42% 92% !important;
      --popover: 254 27% 14% !important;
      --popover-foreground: 256 42% 92% !important;
      --primary: 255 29% 45% !important;
      --primary-foreground: 256 42% 96% !important;
      --secondary: 254 27% 18% !important;
      --secondary-foreground: 256 20% 78% !important;
      --muted: 254 25% 15% !important;
      --muted-foreground: 256 15% 55% !important;
      --accent: 255 28% 22% !important;
      --accent-foreground: 256 45% 86% !important;
      --border: 255 24% 25% !important;
      --input: 254 27% 12% !important;
      --ring: 255 32% 52% !important;
      font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
    }
    /* Replace pure pitch-black slabs with Obsidian-Violet */
    .bg-black, .bg-zinc-950, .bg-neutral-950, .bg-gray-950, .bg-slate-950,
    [class*="bg-black/"], [class*="bg-zinc-9"], [class*="bg-neutral-9"], [class*="bg-gray-9"] {
      background-color: rgba(21, 18, 32, 0.94) !important;
    }
    /* Tame harsh cobalt-blue timer highlights (e.g. Morthen / Książę Kasim) into calm violet-indigo */
    [class*="bg-blue-"], [class*="bg-sky-"], [class*="bg-indigo-"] {
      background-color: rgba(116, 97, 178, 0.24) !important;
      border-color: rgba(130, 110, 194, 0.45) !important;
    }
    /* Harmonize stark white/gray borders */
    [class*="border-white"], [class*="border-zinc"], [class*="border-neutral"], [class*="border-gray"] {
      border-color: rgba(158, 144, 206, 0.23) !important;
    }
    /* Soften harsh terminal red / neon green */
    .text-red-500, .text-red-600 { color: #c9687e !important; }
    .text-green-400, .text-green-500 { color: #67b391 !important; }
    .text-orange-400, .text-orange-500, .text-yellow-400 { color: #cfa96e !important; }
    ::-webkit-scrollbar { width: 5px; height: 5px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(152, 136, 200, 0.30); border-radius: 999px; }
  `;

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
  const trackedShadowRoots = new Set();

  /* ========================================================================
     1. SHADOW DOM INTERCEPTOR (Runs at document-start — pierces Lootlog!)
     ======================================================================== */
  function injectShadowStyle(root) {
    if (!root) return;
    trackedShadowRoots.add(root);
    let s = root.querySelector('style[data-mn-shadow]');
    if (!cfg.enabled || !cfg.addons) {
      if (s) s.remove();
      return;
    }
    if (!s) {
      s = document.createElement('style');
      s.setAttribute('data-mn-shadow', '1');
      s.textContent = SHADOW_CSS;
      root.appendChild(s);
    } else if (root.lastElementChild !== s) {
      root.appendChild(s);
    }
  }

  function syncAllShadowRoots() {
    document.querySelectorAll('*').forEach((el) => {
      if (el.shadowRoot) trackedShadowRoots.add(el.shadowRoot);
    });
    trackedShadowRoots.forEach((root) => injectShadowStyle(root));
  }

  try {
    const origAttachShadow = Element.prototype.attachShadow;
    Element.prototype.attachShadow = function (init) {
      const root = origAttachShadow.call(this, init);
      trackedShadowRoots.add(root);
      setTimeout(() => injectShadowStyle(root), 0);
      setTimeout(() => injectShadowStyle(root), 500);
      return root;
    };
  } catch (_) {}

  /* ========================================================================
     2. GOOGLE FONTS & MAIN CSS INJECTION + <head> ORDER GUARD
     ======================================================================== */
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

  function mountMainStyle(cssText) {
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
        mountMainStyle(cached);
        return;
      }
    }
    fetch(RAW_CSS_URL + '?t=' + Date.now())
      .then((r) => (r.ok ? r.text() : ''))
      .then((css) => {
        if (css) mountMainStyle(css);
      })
      .catch(() => {});
  }

  /* Keep Nocturne <style> ALWAYS LAST in <head> so late addons never beat us */
  function startHeadGuard() {
    const head = document.head;
    if (!head) return;
    let guardLock = false;
    const obs = new MutationObserver(() => {
      if (guardLock || !mainStyleEl || !cfg.enabled) return;
      if (head.lastElementChild !== mainStyleEl) {
        guardLock = true;
        head.appendChild(mainStyleEl);
        guardLock = false;
      }
    });
    obs.observe(head, { childList: true });
  }

  /* ========================================================================
     3. SMART DUAL-CLASSIFIER ENGINE (Native Wood Eradicator + Addon Harmonizer)
        Paint-only via data-mn-ni / data-mn-addon — ZERO layout/drag breakage!
     ======================================================================== */
  const SKIP_TAGS = new Set(['CANVAS', 'IMG', 'SVG', 'VIDEO', 'AUDIO', 'IFRAME', 'SCRIPT', 'STYLE', 'LINK', 'PATH']);

  function parseRGBA(str) {
    if (!str || str === 'transparent') return null;
    const m = str.match(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)/);
    if (!m) return null;
    return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
  }

  function isGameGraphic(el, bgImg) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.matches('.item, .icon, .avatar, .outfit, .ui-resizable-handle, .priw8-item-overlay, #mn-launcher-btn, #mn-settings-panel, #mn-settings-panel *')) {
      return true;
    }
    if (bgImg && bgImg.includes('/obrazki/')) return true;
    return false;
  }

  /* Classify native Margonem brown/wood panels & yellow inactivity warning */
  function scanNativeWood(root) {
    if (!root || !cfg.enabled) return;
    const candidates = root.querySelectorAll('div, section, header, footer, aside, ul, li');
    for (let i = 0; i < candidates.length; i++) {
      const el = candidates[i];
      if (el.dataset.mnNi || el.dataset.mnAddon) continue;

      const cs = getComputedStyle(el);
      if (isGameGraphic(el, cs.backgroundImage)) continue;

      // 1) Yellow inactivity text ("Za 23s wejdziesz w stan nieaktywności")
      if (el.childElementCount === 0 && el.textContent && el.textContent.includes('stan nieaktywno')) {
        el.dataset.mnNi = 'toast-warn';
        continue;
      }

      const rect = el.getBoundingClientRect();
      if (rect.width < 40 || rect.height < 18) continue;

      const bg = parseRGBA(cs.backgroundColor);
      const hasBorderImg = cs.borderImageSource && cs.borderImageSource !== 'none';
      const hasGuiBg = cs.backgroundImage && (cs.backgroundImage.includes('/img/gui/') || cs.backgroundImage.includes('gradient'));

      // Detect warm-brown native NI wood/parchment fills (r > g >= b, brown hue)
      const isBrown = bg && bg.a >= 0.45 && bg.r > bg.g + 4 && bg.g >= bg.b && (bg.r - bg.b) >= 10 && bg.r <= 165;

      if (hasBorderImg || isBrown || (hasGuiBg && rect.width >= 80 && rect.height >= 20)) {
        if (rect.height <= 34) {
          el.dataset.mnNi = 'wood-header';
        } else if (rect.height <= 48 && el.querySelector('button, .button')) {
          el.dataset.mnNi = 'wood-footer';
        } else {
          el.dataset.mnNi = 'wood-panel';
        }
      }
    }
  }

  /* Classify floating third-party addon windows (Yuuki Pack, NI Essentials,
     Tytan Helper, Dobijator, Auto F, Spalarka, Sortownik, Minutnik, Quest+, etc.) */
  function classifyAddonSubtree(panel) {
    const nodes = panel.querySelectorAll('div, header, footer, section, button, a, li');
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (el.dataset.mnAddon) continue;
      const cs = getComputedStyle(el);
      if (isGameGraphic(el, cs.backgroundImage)) continue;

      const bg = parseRGBA(cs.backgroundColor);
      if (!bg || bg.a < 0.2) continue;

      const max = Math.max(bg.r, bg.g, bg.b);
      const min = Math.min(bg.r, bg.g, bg.b);
      const chroma = max - min;
      const isBtn = el.tagName === 'BUTTON' || el.getAttribute('role') === 'button' || el.classList.contains('btn');

      // 1) Screaming crimson/red action buttons (e.g. SPALARKA "Ulepsz z EQ")
      if (isBtn && bg.r >= 135 && bg.r - bg.g >= 55 && bg.r - bg.b >= 55) {
        el.dataset.mnAddon = 'btn-danger';
        continue;
      }
      // 2) Loud plastic pastel-purple / bright indigo buttons (e.g. "Napraw listę")
      if (isBtn && bg.b >= 140 && bg.r >= 90 && bg.g <= 140 && chroma >= 40) {
        el.dataset.mnAddon = 'btn-primary';
        continue;
      }
      // 3) Neutral gray/black buttons (Stop, PvE, PvP, Minutnik +)
      if (isBtn && chroma <= 28) {
        el.dataset.mnAddon = 'btn';
        continue;
      }
      // 4) Saturated cobalt-blue timer highlight rows (Timery: Morthen, Książę Kasim)
      if (!isBtn && bg.b >= 115 && bg.b - bg.r >= 45 && bg.g <= 135) {
        el.dataset.mnAddon = 'row-blue';
        continue;
      }
      // 5) Nested pure-black / charcoal headers & list strips
      if (!isBtn && chroma <= 26 && max <= 75 && (!cs.backgroundImage || cs.backgroundImage === 'none')) {
        const rect = el.getBoundingClientRect();
        if (rect.width >= 48 && rect.height >= 18) {
          el.dataset.mnAddon = 'surface';
        }
      }
    }
  }

  const NATIVE_EXCLUSION =
    '.game-layer, .layer, .positioner, .hud-container, .border-window, .mAlert, .mAlert-layer, .alerts-layer, .tips-layer, #tip, .tip-wrapper, .popup-menu, .new-chat-window, .right-column, .left-column, .widget-button, #mn-launcher-btn, #mn-settings-panel';

  function inspectAddonCandidate(el, depth) {
    if (!el || el.nodeType !== 1) return;
    if (SKIP_TAGS.has(el.tagName)) return;
    if (el.shadowRoot) injectShadowStyle(el.shadowRoot);
    if (el.id === 'mn-launcher-btn' || el.id === 'mn-settings-panel') return;

    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return;

    const rect = el.getBoundingClientRect();
    if (rect.width < 28 || rect.height < 18) return;

    // Descend inside transparent full-screen addon wrapper containers (Yuuki Pack / Maddonz / Lootlog)
    const bg = parseRGBA(cs.backgroundColor);
    const isTransparent = !bg || bg.a < 0.12;
    if (isTransparent && depth < 2 && rect.width >= window.innerWidth * 0.7) {
      for (let i = 0; i < el.children.length; i++) {
        inspectAddonCandidate(el.children[i], depth + 1);
      }
      return;
    }

    if (el.matches(NATIVE_EXCLUSION) || el.closest('.game-layer, .border-window, .hud-container, .tip-wrapper, #tip')) {
      return;
    }
    if (isGameGraphic(el, cs.backgroundImage)) return;

    const isFloating = cs.position === 'fixed' || cs.position === 'absolute';
    const isDarkNeutral =
      bg && bg.a >= 0.22 && Math.max(bg.r, bg.g, bg.b) <= 105 && Math.max(bg.r, bg.g, bg.b) - Math.min(bg.r, bg.g, bg.b) <= 32;
    const isDraggable = el.classList.contains('ui-draggable') || el.classList.contains('ui-resizable');

    if ((isFloating && isDarkNeutral) || isDraggable) {
      el.dataset.mnAddon = 'panel';
      if (el.style.getPropertyPriority('background') === 'important' || el.style.getPropertyPriority('background-color') === 'important') {
        el.style.setProperty('background-color', 'var(--mn-bg-glass)', 'important');
      }
      if (el.style.getPropertyPriority('border-color') === 'important' || el.style.getPropertyPriority('border') === 'important') {
        el.style.setProperty('border-color', 'var(--mn-border-default)', 'important');
      }
      classifyAddonSubtree(el);
    }
  }

  let scanTimer = null;
  function scheduleScan() {
    if (!cfg.enabled) return;
    if (scanTimer) return;
    scanTimer = setTimeout(() => {
      scanTimer = null;
      syncAllShadowRoots();

      // 1) Eradicate brown wood inside native NI windows & columns
      document
        .querySelectorAll('.border-window, .windows-layer, .mAlert-layer, .alerts-layer, .right-column.main-column, .left-column.main-column')
        .forEach((w) => scanNativeWood(w));

      // 2) Harmonize all floating addon panels (if enabled)
      if (cfg.addons) {
        const roots = [
          document.body,
          document.querySelector('.game-window-positioner'),
          document.querySelector('.layer.interface-layer'),
          document.querySelector('.windows-layer'),
          document.querySelector('.alerts-layer'),
        ].filter(Boolean);

        roots.forEach((root) => {
          for (let i = 0; i < root.children.length; i++) {
            inspectAddonCandidate(root.children[i], 0);
          }
        });
      }
    }, 160);
  }

  function startDOMObserver() {
    const targets = [
      document.body,
      document.querySelector('.game-window-positioner'),
      document.querySelector('.windows-layer'),
      document.querySelector('.layer.interface-layer'),
      document.querySelector('.alerts-layer'),
    ].filter(Boolean);

    const obs = new MutationObserver(() => scheduleScan());
    targets.forEach((t) => obs.observe(t, { childList: true }));

    // Catch delayed remote Tampermonkey addon mounts
    setTimeout(scheduleScan, 400);
    setTimeout(scheduleScan, 1500);
    setTimeout(scheduleScan, 3500);
  }

  /* ========================================================================
     4. BODY STATE CLASSES & QUICK-SETTINGS DRAWER (Alt+Shift+N)
     ======================================================================== */
  function applyClasses() {
    const body = document.body;
    if (!body) return;

    const isLobby = location.hostname === 'www.margonem.pl' || location.hostname === 'margonem.pl';
    body.classList.toggle('mn-enabled', cfg.enabled);
    body.classList.toggle('mn-lobby', cfg.enabled && isLobby);
    body.classList.toggle('mn-accent-deep', cfg.accent === 'deep');
    body.classList.toggle('mn-accent-slate', cfg.accent === 'slate');
    body.classList.toggle('mn-perf', cfg.perf);
    body.classList.toggle('mn-no-rarity', !cfg.rarity);
    body.classList.toggle('mn-no-addons', !cfg.addons);

    if (mainStyleEl) mainStyleEl.disabled = !cfg.enabled;
    syncAllShadowRoots();

    const btn = document.getElementById('mn-launcher-btn');
    if (btn) btn.style.display = cfg.showButton ? 'flex' : 'none';
  }

  function copySafeDOMSnapshot() {
    const selectors = [
      '.layer.interface-layer .positioner.top',
      '.layer.interface-layer .positioner.bottom',
      '.right-column.main-column',
      '.left-column.main-column',
      '.border-window',
    ];
    const snapshot = {
      version: VERSION,
      shadowHosts: [...document.querySelectorAll('*')]
        .filter((el) => el.shadowRoot)
        .map((el) => ({ tag: el.tagName, id: el.id, cls: el.className })),
      taggedAddons: [...document.querySelectorAll('[data-mn-addon="panel"]')]
        .slice(0, 25)
        .map((el) => ({ tag: el.tagName, id: el.id, cls: (el.className || '').toString().slice(0, 80) })),
      nativeSamples: selectors.map((sel) => {
        const node = document.querySelector(sel);
        return { sel, found: !!node, sample: node ? node.outerHTML.slice(0, 1200) : '' };
      }),
    };
    const out = JSON.stringify(snapshot, null, 2);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(out).catch(() => {});
    }
    return out;
  }

  function buildQuickDrawer() {
    if (document.getElementById('mn-settings-panel')) return;

    const btn = document.createElement('button');
    btn.id = 'mn-launcher-btn';
    btn.type = 'button';
    btn.title = 'Nocturne Theme v2 — Ustawienia (Alt+Shift+N)';
    btn.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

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
        <span><span class="mn-sp-label">Styl dodatków (v2 Engine)</span><span class="mn-sp-sub">Lootlog, Yuuki, NI Ess., Timery</span></span>
        <input type="checkbox" class="mn-toggle" data-key="addons">
      </label>
      <label class="mn-sp-row">
        <span><span class="mn-sp-label">Ramki rzadkości</span><span class="mn-sp-sub">Delikatny akcent Leg/Her/Uni</span></span>
        <input type="checkbox" class="mn-toggle" data-key="rarity">
      </label>
      <label class="mn-sp-row">
        <span><span class="mn-sp-label">Tryb wydajnościowy</span><span class="mn-sp-sub">0 cieni i animacji (max FPS)</span></span>
        <input type="checkbox" class="mn-toggle" data-key="perf">
      </label>
      <div class="mn-sp-actions">
        <button type="button" class="mn-sp-action-btn" id="mn-rescan-btn">Odśwież styl</button>
        <button type="button" class="mn-sp-action-btn" id="mn-copy-dom-btn">Skopiuj DOM</button>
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
      if (e.target.id === 'mn-rescan-btn') {
        injectCSS(true);
        scheduleScan();
        e.target.textContent = 'Odświeżono!';
        setTimeout(() => (e.target.textContent = 'Odśwież styl'), 1400);
      }
      if (e.target.id === 'mn-copy-dom-btn') {
        copySafeDOMSnapshot();
        e.target.textContent = 'Skopiowano!';
        setTimeout(() => (e.target.textContent = 'Skopiuj DOM'), 1600);
      }
    });

    panel.addEventListener('change', (e) => {
      const key = e.target.dataset && e.target.dataset.key;
      if (key) {
        cfg[key] = e.target.checked;
        saveCfg(cfg);
        applyClasses();
        scheduleScan();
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
    GM_registerMenuCommand('Wymuś przeładowanie CSS z GitHuba', () => {
      injectCSS(true);
      scheduleScan();
    });
  }

  /* Boot immediately at document-start */
  injectFonts();
  injectCSS(false);

  const onReady = () => {
    startHeadGuard();
    applyClasses();
    buildQuickDrawer();
    startDOMObserver();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onReady);
  } else {
    onReady();
  }
})();
