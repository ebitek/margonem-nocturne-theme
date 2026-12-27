# Katalog wszystkich pop-upów w Margonem.pl (NI) — Ile ich jest i jak je stylować?

W Nowym Interfejsie (NI) gry **Margonem.pl** niemal cały interfejs opiera się na systemie **warstw DOM (`.layer`)** oraz uniwersalnym menedżerze okien (`Engine.windowManager`). Dzięki temu zamiast pisać 5000 linijek powtarzalnego CSS, profesjonalny motyw robi się **trójwarstwowo**:

1. **Warstwa 1 — Prymitywy bazowe (`02-windows-core.css`)**: stylujesz wspólny szkielet wszystkich okien (`.border-window`, `.header-label-positioner`, `.close-decor`, `.content`, `.button`, `.margo-checkbox`, `.cards-header`, `.scrollbar-wrapper`). Już ta jedna warstwa pokrywa **100% obecnych i przyszłych okien gry oraz dodatków korzystających z natywnego API Margonem**.
2. **Warstwa 2 — Specjalistyczne pop-upy i moduły (`03-all-popups.css`, `04-game-modules.css`)**: dopracowujesz konkretne pop-upy (dymki przedmiotów z rzadkościami, podział łupów, dialogi z NPC, alerty `mAlert`, menu kontekstowe, aukcje, walkę, czat, klan, pocztę).
3. **Warstwa 3 — Mostki dodatków (`05-addons-compat.css`)**: dopasowujesz zewnętrzne nakładki i pakiety (Lootlog, Gargonem, Maddonz, Nerthus, gswist0, Wexurro, Roko) przy użyciu zmiennych CSS i bezpiecznych selektorów, **bez dotykania `<canvas>` ani nakładek na ikony przedmiotów**.

---

## Ile jest pop-upów w Margonem NI? Pełna lista (40+ typów w 6 kategoriach)

### 1. Warstwy systemowe DOM (10 głównych warstw)
| # | Warstwa / Kontener | Za co odpowiada |
|---|---|---|
| 1 | `.game-window-positioner` | Główny kontener ekranu gry i trybu okienkowego |
| 2 | `.layer.interface-layer` | Główny HUD: górny/dolny panel, kolumny, HP/EXP, widżety, torby |
| 3 | `.layer.chat-layer` | Okno czatu, zakładki kanałów, pasek wpisywania |
| 4 | `.layer.windows-layer` | Wszystkie otwierane okna gry (`.border-window`) |
| 5 | `.layer.alerts-layer` | Pływające komunikaty na środku ekranu (`.big-messages`, `.message`) |
| 6 | `.layer.console-and-mAlert-layer` / `.mAlert-layer` | Okna potwierdzeń (Tak/Nie, OK), prompty tekstowe i konsola |
| 7 | `.layer.mAlert-mobile-layer` | Wersje mobilne / dotykowe okien modalnych |
| 8 | `.layer.tips-layer` | Wszystkie dymki (`.tip-wrapper`) po najechaniu kursorem |
| 9 | `.layer.menus-layer` | Menu kontekstowe PPM (`.popup-menu`) i rozwijane listy |
| 10 | `.layer.tutorial-layer` / `.loading-layer` | Podpowiedzi samouczka oraz ekran ładowania / reconnectu |

---

### 2. Modale systemowe i powiadomienia (5 typów)
1. **`mAlert` (`.mAlert`, `.mAlert-layer .border-window`)** — potwierdzenia akcji (Tak / Nie, OK, wpisz kwotę / ilość).
2. **Komunikaty pływające (`.alerts-layer .big-messages .message`)** — żółte/systemowe komunikaty typu `message(...)`.
3. **Komunikaty serwerowe / rozłączenia (`.server-message`, `.reconnect-window`, `.disconnect-alert`)** — globalne ogłoszenia i utrata połączenia.
4. **Konsola w grze (`.console-window`)** — konsola developerska i logi skryptów.
5. **Pop-upy samouczka (`.tutorial-window`, `.tutorial-box`)** — dymki instruktażowe dla nowych mechanik.

### 3. Menu kontekstowe, listy rozwijane i dymki / tooltips (5 typów)
6. **Menu kontekstowe PPM (`.popup-menu`, `.context-menu`)** — akcje na przedmiotach, graczach, NPC, wiadomościach (`.one-option`, `.menu-item`).
7. **Listy rozwijane (`.drop-down-menu`, `.select-wrapper`)** — filtry aukcji, ustawień, rang klanowych, profesji.
8. **Dymki przedmiotów (`.tip-wrapper[data-item-type="..."]`)** — zwykłe (`common`), unikatowe (`unique`), heroiczne (`heroic`), ulepszone (`upgraded`), legendarne (`legendary`), artefakty (`artefact`), questowe (`pursuit`) + dymek porównania.
9. **Dymki NPC / potworów / graczy (`.tip-wrapper[data-type="t_npc|t_other|t_hero"]`)** — poziom, ranga, klan, status PvP.
10. **Dymki UI / umiejętności / błogosławieństw** — opisy skilli, buffów, ikon HUD.

### 4. Pop-upy interakcji, walki i społeczności (8 typów)
11. **Dialog z NPC (`.dialogue-window`)** — treść rozmowy i klikalne odpowiedzi (`.answers .answer`).
12. **Podział łupów (`.loot-window`)** — pasek czasu, przedmioty, przyciski *Chcę / Nie chcę / Odrzuć*.
13. **Okno walki i log walki (`.battle-controller`, `.battle-window`, `.battle-log-window`)** — panel umiejętności, timer tury, auto-walka, ucieczka.
14. **Handel między graczami (`.trade-window`)** — sloty obu stron, złoto, stan akceptacji.
15. **Grupa i zaproszenie do grupy (`.party`, `.party-window`)** — lista członków, paski HP, lider.
16. **Kto jest na mapie (`.who-is-here`)** — lista graczy na bieżącej lokacji.
17. **Znajomi i wrogowie (`.friends-window`, `.enemies-list`)** — status online, akcje szybkiego kontaktu.
18. **Poczta (`.mails-window`, `.new-mail-window`)** — skrzynka odbiorcza, wysłane, załączniki, status nieprzeczytanej wiadomości.

### 5. Pop-upy ekonomii, rzemiosła i rozwoju ekwipunku (11 typów)
19. **Sklep NPC (`.shop-wrapper`, `.shop-window`)** — kupno, sprzedaż, koszyk, filtry szybkiej sprzedaży.
20. **Dom Aukcyjny (`.auction-window`, `.auctions-window`)** — wyszukiwarka, filtry, licytacje, kup teraz, obserwowane.
21. **Barter (`.barter-window`)** — wymiana walut eventowych i tokenów.
22. **Depozyt prywatny i klanowy (`.depo`, `.clan-depo`)** — zakładki skarbca i sloty.
23. **Rzemiosło / Crafting (`.crafting`, `.crafting-window`)** — lista receptur, składniki, tworzenie.
24. **Ulepszanie przedmiotów (`.enhancement`)** — pasek postępu, sloty poświęcanych przedmiotów.
25. **Przepalanie i ekstrakcja (`.salvager`, `.extractor`)** — odzyskiwanie esencji i materiałów.
26. **Zmiana bonusów (`.bonus-reselect`)** — losowanie i wybór bonusów legendarnych/heroicznych.
27. **Gniazda / Enchancing (`.item-socket`)** — wkładanie ulepszaczy w sloty.
28. **Sklep Premium / Smocze Łzy (`.draconite-shop`, `.gold-shop`, `.promo-window`)** — oferty SŁ i promocje.
29. **Kalendarz nagród / Eventy (`.rewards-calendar`, `.battle-pass`)** — dzienne odbiory i postęp wydarzeń.

### 6. Pop-upy postaci, klanu, świata i konfiguracji (11 typów)
30. **Klan (`.clan`, `.clan-window`)** — informacje, tabela członków, umiejętności, skarbiec, dyplomacja, questy klanowe.
31. **Umiejętności (`.skills-window`)** — drzewko skilli, punkty, zestawy.
32. **Zestawy ekwipunku / Buildy (`.builds-window`, `.eq-sets-window`)** — szybkie przełączanie eq i skilli.
33. **Dziennik zadań i tracker (`.quests-window`, `.quest-track`)** — aktywne questy i przypięte cele.
34. **Mapa świata i minimapa (`.world-window`, `.mini-map-window`)** — wyszukiwanie map i teleportów.
35. **Ustawienia gry (`.settings-window`)** — grafika, dźwięk, sterowanie, skróty klawiszowe.
36. **Panel dodatków oficjalnych (`.addons-panel`)** — lista wbudowanych dodatków.
37. **Matchmaking / Otchłań / Arena PvP (`.matchmaking`)** — kolejka, rankingi, statystyki.
38. **Profil postaci i stroje (`.hero-window`, `.change-outfit`)** — rozszerzone statystyki i wygląd postaci.
39. **Nowości i parametry serwera (`.news-panel`, `.server-parameters`)** — changelog i konfiguracja świata.
40. **Edytory widżetów, czatu i kolorów (`.hot-widget-edit`, `.chat-config-window`, `.color-picker`)** — konfiguracja pasków i kanałów.

---

## Jak w 30 sekund dopisać styl dla nowego pop-upu lub dodatku?

Gdy Garmory wypuści nowy eventowy pop-up albo zainstalujesz nowy prywatny dodatek:

1. Otwórz grę i naciśnij **`F12`** (DevTools).
2. Naciśnij **`Ctrl + Shift + C`** i kliknij na nowe okno/pop-up.
3. Jeśli okno znika po kliknięciu (np. tooltip lub menu kontekstowe), w zakładce **Console** wklej:
   ```js
   setTimeout(() => { debugger; }, 3000);
   ```
   Najedź na element, a po 3 sekundach strona zamrozi DOM i spokojnie podejrzysz klasy w zakładce **Elements**.
4. Dopisz selektor w `src/css/03-all-popups.css` (lub `05-addons-compat.css` dla dodatku) używając gotowych zmiennych `--mn-bg-elevated`, `--mn-border-default`, `--mn-accent-text`.
5. Uruchom `node scripts/build.js` i wypchnij zmianę na GitHub — gotowe!
