# Margonem Nocturne v3 — Ultra-zoptymalizowany motyw Dark Violet (NI + 17+ Dodatków)

Lekki, minimalistyczny i stonowany motyw w odcieniach **Obsidian-Violet** (*Muted Dark Violet*) dla gry **Margonem.pl** (Nowy Interfejs + fallback SI + lobby `www.margonem.pl`).

W wersji **v3.0.0** motyw został zbudowany na **100% zweryfikowanych selektorach Margonem NI i dodatków**, ale **bez 197 ciężkich PNG-ów i bez ciężkich skryptów JS**:
- **100% pokrycia belek i kolumn NI** — górna i dolna belka (`.positioner.top/.bottom > .bg`, `.bg-additional-widget-left/right`, `.bottom-panel-graphic`), pionowe szyny kolumn (`.main-column > .border`), kula HP `100%` idealnie w gnieździe w głębokim winie, paski EXP/Energii/Many, sloty `1–8`, czysta siatka EQ 33×33 px w CSS (0 PNG) oraz `.search-component`.
- **Wszystkie 40+ pop-upów NI** — w tym `Otchłań` (`.matchmaking-panel`, `.matchmaking-tile`), `Konfiguracja`, dialogi z poprawką przewijania (`transition: none`), sklep (bez czerwonej markizy `.canopy`), aukcje, walka, klan, poczta, crafting, ulepszanie, kalendarze, Battle Pass, dymki i komunikat bezczynności (`.stasis-incoming-overlay__caption`).
- **Natywna integracja z najpopularniejszymi dodatkami (100% czysty CSS):**
  - **Lootlog** (`#lootlog-root`, `.ll-theme-boundary`, pełne zmienne Tailwind v4 OKLCH + `--selected` gaszący jaskrawy niebieski w `Timerach`)
  - **Yuuki Pack** (`--yp-*`, `--yk-*`, `--fe-*`, `Quest Window+`, `Sortownik`, `Spalarka`, `Klanowicze`, `Online`, `Minutnik`, `Okno przelogowywania` + wyłączony ciężki `backdrop-filter`)
  - **NI Essentials / DAD** (`.dad-popup`, `#dad-tp-bag`, `--margo-addon-*`)
  - **Maddonz** (`#maddonz`, `--mz-*`, wyłączony ciężki `filter`), **Gargonem**, **Nerthus** + lekki płytki skaner dla niezależnych widgetów (`DOBIJATOR`, `AUTO F`, `Tytan Helper`).
- **Maksymalna wydajność:** **0 plików PNG**, **0 `backdrop-filter: blur()`**, **0 `MutationObserver` na `subtree: true`**, cały bundel `dist/nocturne.min.css` waży tylko **~10,1 KB po gzipie**!

---

## Najważniejsze cechy

- **Przygaszony Dark Violet bez neonu** — głęboki śliwkowy grafit (`#0d0b13` / `#14111d` / `#1b1726`) + spokojny ametyst (`#8b6fc0`) i lawendowy tekst (`#cbb9ec`). Do wyboru 3 warianty w locie: **Dusk** (domyślny), **Amethyst** i **Slate**.
- **Czytelna, nowoczesna typografia** — **Plus Jakarta Sans** (pełne polskie znaki `ą ć ę ł ń ó ś ź ż`, świetna czytelność w 11–13 px) + **JetBrains Mono** z `tabular-nums` dla HP, EXP, złota i timerów (liczby nigdy nie „skaczą”).
- **Ultra-lekki i zoptymalizowany** — cały zminifikowany CSS (`dist/nocturne.min.css`) waży zaledwie **~7,5 KB po kompresji gzip** (mniejszy niż jedna grafika PNG z gry), bez `backdrop-filter` spowalniającego canvas gry i bez ciężkich `MutationObserver`. Dodatkowo wbudowany **Tryb wydajnościowy (0 cieni / 0 animacji)** na wojny i słabszy sprzęt.
- **Wszystkie pop-upy i warstwy NI** — kompletne ostylowanie wszystkich **40+ okien, modali, alertów, menu kontekstowych i dymków (tooltipów)** — zobacz pełną listę w [docs/POPUPS_CATALOG.md](docs/POPUPS_CATALOG.md).
- **Kompatybilność z najpopularniejszymi dodatkami i zestawami**:
  - **Lootlog** (`lootlog.pl` / `lootlog/monorepo`) — mostek zmiennych Tailwind/Radix + okna timerów
  - **Gargonem / Priw8** (`Panel dodatków+`, `miniMap+`, bezpieczne nakładki `.priw8-item-overlay`)
  - **Maddonz** (Barlag)
  - **gswist0 / margoaddons** (AutoHeal, AutoUpgrade, QuickSmelt, Barter)
  - **Wexurro / MargonemDodatki** (AutoHeal, MiniQuestSolution)
  - **Nerthus Global Addon & Chat Plus Plus** (KrisAphalon)
  - **Zestaw NI by Roko**, **Yuuki Pack**, **NI Essentials**, **Margometer**
- **Minimalny loader w Tampermonkey** — w Tampermonkey trzymasz tylko lekki plik `nocturne.user.js`, który pobiera i buforuje skompilowany CSS bezpośrednio z GitHuba (`@resource` + jsDelivr CDN, ładowanie przy `document-start` = **zero migania oryginalnego stylu**).

---

## Instalacja w Tampermonkey (2 kroki)

1. Zainstaluj rozszerzenie **Tampermonkey** (Chrome / Edge / Firefox / Opera).
2. Kliknij bezpośredni link instalacyjny (**Raw**):
   👉 **[Zainstaluj Margonem Nocturne (`nocturne.user.js`)](https://raw.githubusercontent.com/ebitek/margonem-nocturne-theme/main/nocturne.user.js)**
   Tampermonkey sam wykryje skrypt i będzie automatycznie pobierał aktualizacje z tego repozytorium.

### Skróty i szybkie ustawienia w grze
- **`Alt + Shift + N`** (lub mała ikona księżyca w prawym dolnym rogu) — otwiera panel ustawień na żywo bez przeładowania gry:
  - Zmiana odcienia: **Dusk** / **Amethyst** / **Slate**
  - **Tryb kompaktowy** (mniejsze paddingi na laptopy / 1366×768)
  - **Tryb wydajnościowy** (wyłącza wszystkie cienie i animacje)
  - **Ramki rzadkości** (delikatne obramowanie dla Leg / Her / Uni / Art)
  - **Styl dodatków** (włącz/wyłącz mostki dla Lootlog, Gargonem, Maddonz itd.)
  - **Odśwież CSS** — natychmiastowe pobranie nowej wersji stylu z GitHuba

---

## Struktura repozytorium

```text
margonem-nocturne-theme/
├── nocturne.user.js          # Minimalny skrypt do Tampermonkey (loader + quick drawer)
├── dist/
│   ├── nocturne.css          # Połączony czytelny arkusz CSS
│   └── nocturne.min.css      # Zminifikowany bundel produkcyjny (ładowany przez Tampermonkey)
├── src/css/
│   ├── 00-tokens.css         # Paleta kolorów, zmienne CSS, warianty, typografia
│   ├── 01-base-hud.css       # HUD, paski HP/EXP, widżety, torby, minimapa, scrollbary
│   ├── 02-windows-core.css   # Uniwersalne okna (.border-window), przyciski, inputy, tabele
│   ├── 03-all-popups.css     # Wszystkie pop-upy: mAlert, dymki, menu, dialogi, łupy, handel
│   ├── 04-game-modules.css   # Czat, walka, aukcje, sklep, klan, poczta, crafting, ulepszanie
│   ├── 05-addons-compat.css  # Kompatybilność: Lootlog, Gargonem, Maddonz, Nerthus, gswist0…
│   ├── 06-layout-enhancements.css  # Delikatne poprawki układu, drawer ustawień, fallback SI
│   └── 07-website-lobby.css  # Ciemnofioletowe lobby www.margonem.pl i wybór postaci
├── scripts/build.js          # Walidator + bundler + minifikator CSS (0 zależności)
├── preview/index.html        # Interaktywny podgląd motywu offline w przeglądarce
└── docs/POPUPS_CATALOG.md    # Pełny katalog 40+ pop-upów i poradnik jak je stylować
```

---

## Edycja i własne modyfikacje

Chcesz zmienić np. odcień fioletu albo układ konkretnego okna?
1. Edytuj odpowiedni moduł w `src/css/` (np. kolory w `src/css/00-tokens.css`).
2. Uruchom komendę budowania:
   ```bash
   node scripts/build.js
   ```
3. Otwórz `preview/index.html` w przeglądarce, żeby zobaczyć zmiany natychmiast, a potem zrób `git push` — Tampermonkey pobierze świeży `dist/nocturne.min.css`.
