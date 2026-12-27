# Development Log — S Pen Norwegian

## Local v11 (not pushed — Sunil asked to stop repo pushes) (27 Dec 2026)
APK preparation cycle (honest: **no APK built**, no Android SDK/signing
done here, no GitHub tools used):

- **`capacitor.config.json`** — appName "S Pen Norwegian", `webDir: "."`,
  background colour, `androidScheme: https`, mixed content off, and a
  clearly-marked **placeholder appId** (`com.example.spennorwegian`) to
  change before `npx cap add android`.
- **`APK_BUILD.md`** — exact steps: Node + Android Studio/SDK, USB
  debugging on the S26 Ultra, Capacitor install/init/add/sync/open,
  icon/splash PNG generation (192/512/1024), run on phone, debug APK,
  permissions (microphone for speak recording with honest fallback;
  internet not needed offline), WebView notes, S Pen Pointer Events vs
  native Samsung S Pen SDK investigation, Galaxy AI cannot be called
  from a WebView (Companion missions remain), release signing with
  Sunil's own keystore/passwords (never generated/shared/committed
  here), direct APK vs Google Play trade-offs, checklist.
- **WebView readiness fixes**: `viewport-fit=cover` + safe-area CSS
  (header/content/footer/toast), export/download share-sheet fallback
  in native WebViews (PNG/JSON/text; clipboard fallback for text,
  AbortError respected, normal browser downloads unchanged), Android/
  browser Back via history entries per top view, export version 11
  (import accepts ≤11).
- **Icon/splash**: maskable-safe `icon.svg` refresh, new `splash.svg`
  (1080×1920), manifest icon purpose `any maskable`, SW cache
  `spen-norwegian-v11` with splash in shell.
- **Secrets hygiene**: `.gitignore` now blocks `node_modules/`,
  `android/`, `*.apk/*.aab`, `*.keystore`, `*.jks`, `key.properties`,
  `.env*`.
- **Tests**: validate 96 checks ALL PASS (capacitor config parse +
  placeholder, APK guide sections/honesty, safe-area/share/back wiring,
  icon/splash/manifest, gitignore secrets; all old checks kept).
  Package `11.0.0-local`.

## Local v10 (not pushed — Sunil asked to stop repo pushes) (27 Dec 2026)
Local files only — nothing pushed, no GitHub tools used. Consolidation &
quality cycle, no feature bloat. Direction unchanged: very basic A1 only,
writing by S Pen OR finger touch, calm/slow, A2/B1 under "Later".

- **Full route audit** (independent read-only audit + code trace): every
  Basic home card/button route checked. Fixes landed: transient queues
  (Explore set/selection, flashcards, review, lesson session, worksheet,
  diary, weak review, today, story/grammar, calendar) cleared on mode
  switch, import and reset so Full-mode words never leak into Basic;
  Explore shown-set validity keyed by mode+date+category; "← Home" back
  buttons on Stories/Grammar/Flashcards/Phrasebook/Review list+active
  views; unknown routes fall back home; Basic "Review" routes to the
  basic Weak-word Writing Review (no A2 pool); diary back goes Home;
  history-words worksheet back label/finish return to Picture History;
  word lookup unified over all basic/explore/scene pools.
- **Local dates**: `today()` now uses the local (Oslo) calendar date, not
  UTC, so diary/study-day/daily/Explore seeds roll over at local
  midnight; Galaxy mission + Today play-mode rotation use the same local
  day index.
- **Import hardening**: deep per-entry validation (picture history, words,
  diary entries, export version) with honest errors; normalize sanitises
  malformed entries instead of crashing; import confirm shows the
  picture-history count; export version 10.
- **Honest counting**: Explore/scene "✓ I wrote it" now needs real ink and
  counts once per picture per day (`writeDay`); scene pools deduped by
  word (no duplicate hotspots); Connect game respects S Pen mode — touch
  taps select, palm drags draw nothing, hint explains Finger touch.
- **Onboarding**: 3-step first-open welcome (choose S Pen/Finger →
  "Basic A1. Slow is good." → Start Step 0), skippable, persisted
  (`onboardingSeen`); existing progress infers seen (no interruption);
  shows again only after a full progress reset.
- **Offline/PWA basics (no binary assets)**: `manifest.webmanifest`,
  text `icon.svg`, `sw.js` app-shell cache (`spen-norwegian-v10`,
  non-atomic install, cache-first + background refresh, same-origin GET
  only). Registration guarded to http/https — `file://` never registers
  and keeps working. Honest limit: SVG-only icon may not satisfy every
  browser's install prompt (PNG 192/512 would be needed; backlog).
- **Picture coverage 187/250 → 225/250** (basic pool stays 98/98): 16 new
  original SVG icons (153 total: directions arrows, back, hotel,
  suitcase, cough, broken, wrench, neighbourhood, warning, shield,
  thumbs up/down, laugh, clipboard) + mappings + phrase overrides
  (`liker ikke` ≠ `liker`, `to–tre`/`fire–fem` are numbers, not
  tree/fire). Remaining 25 letter tiles are abstract (question words,
  alltid, aldri, kanskje, dessverre, håper, fremtid, ansvar, endring,
  beklager, forstå, sakte, igjen, var, nær, avgang, ankomst, allergi,
  "Skal vi …?") — honest tiles, no misleading pictures.
- **Input-mode microcopy**: remaining static "with your S Pen" strings in
  app/games/basic data replaced with adaptive/neutral wording.
- **Tests**: validate 91 checks ALL PASS (coverage 225/250, basic pool
  98/98, icons 153); DOM-stub harness 20/20 (onboarding migration/reset,
  export/import round-trip with history, SW guard, route targets, local
  today, malformed-state sanitisation); `node --check` clean on all JS
  incl. `sw.js`; local serve + curl 200 for the full shell; private-detail
  grep clean. Package `10.0.0-local`.

## Local v9 (not pushed — Sunil asked to stop repo pushes) (27 Dec 2026)
Local files only — nothing pushed, no GitHub tools used. Direction unchanged:
very basic A1 only, writing by S Pen OR finger touch, calm/slow, A2/B1 under "Later".

- **Dynamic Explore scenes**: city, house, supermarket and workplace scenes
  now rotate hotspot words AND dot positions daily (date seed) with a
  "Show different items" shuffle that avoids immediate repeats where the
  pool allows (`BASIC.exploreScenes`, `BASIC.sceneHotspots`, 8 hotspots,
  distinct slots). Basic A1 pools only (14–16 pictured words per scene;
  park/kafé icon mappings added). Scene view/listen/write records Picture
  History exactly like the Pictures tab; XP only for the first view of an
  item each day, so shuffling cannot farm XP.
- **Picture History learning loop**: "Your picture learning" stats card
  (pictures, seen/listened/written totals, favourite category computed
  honestly from saved counts, `BASIC.pictureHistoryStats`) and a
  **Write my history words** worksheet (weak history words first, then most
  recent, `BASIC.historyWorksheetItems`; trace → memory → dictation, slow/fast
  listen, pen/finger; honest empty state pointing to Explore). History list
  now lazy-renders 30 at a time with Show more.
- **3 new Writing School worksheets (25 total with history words)**:
  Family & people (mor, far, barn, venn, mann, kvinne), Animals (katt,
  hund, fugl, fisk, bjørn, rev) and Home rooms (kjøkken, bad, stue,
  soverom, dør, vindu) — trace/memory/dictation cycle + 2 copy phrases
  each, all pictured with existing icons, slow/fast listen, pen+finger.
- **Polish**: narrow-phone Explore/history layout (smaller hotspots/icons/
  history thumbs, scene min-height), worksheet back navigation respects
  where you came from (History → Explore), home card counts updated.
- **Tests**: validate 81 checks (25 worksheets, family/animals/rooms
  pictured, dynamic scenes seeded/shuffle/positions, history stats +
  worksheet items honest, wiring) + 19-check harness (new queues/mode
  cycle, history empty/weak-first, scene rotation per scene, stats).
  Package version 9.0.0-local.

## Local v8 (not pushed — Sunil asked to stop repo pushes) (27 Dec 2026)
Local files only — nothing pushed, no GitHub tools used. Direction unchanged:
very basic A1 only, writing by S Pen OR finger touch, calm/slow, A2/B1 under "Later".

- **3 new Writing School worksheets (21 total)**: Weather & clothes (sol,
  regn, snø, kaldt, varmt, jakke, lue + copy "Det er kaldt i dag." /
  "Jeg har jakke og lue."), Time & day parts (morgen, dag, kveld, natt,
  klokka, tid + copy "God morgen" / "God natt" / "Hva er klokka?") and
  Body & feeling well (hode, hånd, mage, syk, frisk, vondt + copy
  "Jeg er syk." / "Jeg er frisk." / "Jeg har vondt i hodet."). Words cycle
  trace → write from memory → listen & write dictation (slow/fast listen
  pair, pictures in memory mode); phrases are copy steps at the end. S Pen
  and finger touch both work (shared canvas + input modes). 2 new original
  SVG icons (belly, healthy; 137 total) + mage/frisk mappings; every new
  word pictured. Overall vocabulary pictures 185/250 → 187/250; basic pool
  stays 98/98.
- **Study calendar on Basic home**: month view, Monday first, prev/next
  month buttons, green dot = real saved study day, red dot = diary entry
  day, today ringed, tap a day to see that day's diary sentences (or an
  honest "No diary entry this day"). Pure helpers in basic.js
  (`BASIC.studyCalendar`, `BASIC.currentStreak`) compute dots/streak from
  saved dates only — no fake streaks; `streakDays()` now uses the same
  helper. Calendar stays in view after month/day taps.
- **Accessibility polish**: "Aa Larger text" toggle on Basic home and
  Writing School (persisted `state.largerText`, migrated, kept on reset,
  validated on progress import; `html.larger-text` scales rem text to
  118% with bigger buttons and darker muted text). Stronger
  `:focus-visible` rings (4px outline + halo) for buttons/inputs/links/
  summaries/tabindex; canvas toolbar is a labelled `role="toolbar"` with
  aria-labels on undo/redo/eraser/clear, input-mode buttons and slow/normal
  listen buttons. All canvas controls are native buttons/inputs, so they
  stay keyboard reachable.
- **Dynamic Explore + Picture History** (Sunil: "Explore options tab must
  be dynamic and show different items and also show history for the
  pictures"): Explore now opens on a Pictures tab with a date-seeded daily
  set (6 items; 4 in small categories) and a "Show different items"
  shuffle that avoids immediate repeats where the pool allows; category
  chips All/Food/Home/City/Work/Weather/Animals filter the pool; "New"
  badge on never-seen items; Basic mode = very basic A1 pictured pool,
  Full mode = fuller pictured pool. Explore is reachable in Basic mode
  (top nav + Basic home card); city/house scenes are their own tab.
  Picture History tab records every viewed/listened/written picture
  (icon thumbnail, Norwegian/English/pronunciation/category, last-seen
  date/time, seen/listened/written counts), newest first, category +
  search filter, tap to reopen/listen/write, clear with confirmation.
  Persisted as `state.pictureHistory` (migrated, export/import included
  and validated, reset clears). XP +2 only for the first view of an item
  per day — no shuffle farming. Pure helpers in basic.js
  (`explorePick`, `recordPictureHistory`, `pictureHistoryList`,
  `exploreCategoryItems/For`); scene hotspots also record history.
- **Tests**: validate.mjs 66 → **77 checks** (21 worksheets, weather/day
  parts/body data + pictures + phrases, calendar dots/month/streak unit
  cases incl. empty and gap cases, larger-text/calendar/a11y wiring,
  import largerText validation, styles present, icons ≥137, explore
  categories/pictured sets, seeded pick same-seed/shuffle-no-repeat/
  next-day-differs, history add/update/count/sort/XP-once, explore wiring
  + pictureHistory import validation). DOM-stub harness **34 checks**:
  Basic home calendar/streak/dots/diary detail, 21 worksheets, larger
  text on-load/off/persisted, finger mode, pointerAllowed, 3 new queues,
  Writing School toggles, calendar prev/next, explore daily set/shuffle
  no-repeat/category filter, history add/XP-once/no-farm/counts/
  persisted/list/search/empty/migration/export/reset/clear.
- **Verification**: node --check all JS, validate ALL PASS, local serve +
  curl 200, private/external grep clean. Real S Pen/finger writing, nb-NO
  voice and Galaxy AI steps still need Sunil's on-device test.

## Local v7 (not pushed — Sunil asked to stop repo pushes) (27 Dec 2026)
Local files only — nothing pushed, no GitHub tools used. Direction unchanged:
very basic A1 only, writing by S Pen OR finger touch, calm/slow, A2/B1 under "Later".

- **3 new Writing School worksheets (18 total)**: Shopping words & prices
  (butikk, melk, brød, ost, eple, kaffe, krone + copy "Hvor mye koster det?" /
  "Det koster ti kroner."), Bus & travel basics (buss, tog, flyplass, billett,
  Jessheim, Oslo + copy "Hvor er bussen?") and Colours & describing (rød, blå,
  grønn, gul, svart, hvit, stor, liten). Words cycle trace → write from memory →
  listen & write dictation (slow/fast listen pair, pictures in memory mode);
  phrases are copy steps at the end. S Pen and finger touch both work (shared
  canvas + input modes). 3 new original SVG icons (color-yellow/black/white;
  135 total) + gul/svart/hvit/Jessheim mappings; every new word pictured.
- **Progress export/import (manual, no account/cloud)**: "Move my progress" card
  on Basic home. Export downloads `s-pen-norwegian-progress-YYYY-MM-DD.json`
  ({app, version 7, exportedAt, state}). Import reads a chosen file (2 MB cap),
  validates shape with the pure `BASIC.validateProgressImport` (app id, state
  object, field types, xp/mode/inputMode), shows an honest error and changes
  nothing on failure, asks for confirmation with a summary (XP/lessons/diary
  entries) before replacing progress, then normalises through the same
  `normalizeState` migration path as loading (extracted from `loadState`).
- **Basic writing achievements**: 5 badges defined as pure state tests in
  `BASIC.writingBadges` (first-letter, diary-7, words-50, first-galaxy,
  pen-and-finger), merged into the existing BADGES/checkBadges flow and shown
  on Basic home with words-written/diary counts. New persisted
  `writingStats {wordsWritten, modesTried}` (migrated, reset clears it):
  worksheet items count when written (skip does not count); pen/finger tried
  is recorded from real canvas pointerdown (app canvas + games circle canvas;
  mouse does not count). No fake progress.
- **Tests**: validate.mjs 60 → **66 checks** (18 worksheets, shopping/travel/
  colours data + pictures, import validation accept/reject cases, badge tests
  incl. empty-state false, export/import/badge wiring, icons ≥135). DOM-stub
  harness **28 checks**: 3 new queues (size/mode cycle/pictures/phrase copy),
  badge thresholds (49→50 words, pen-only vs pen+finger, mouse excluded,
  letter/diary/galaxy), export shape + validation + summary, normalize
  round-trip and old-state defaults, bad imports rejected, pointerAllowed.
- **Verification**: node --check all JS, validate ALL PASS, local serve + curl
  200, private/external grep clean. Real S Pen/finger writing, nb-NO voice and
  Galaxy AI steps still need Sunil's on-device test.

## Local v6 (not pushed — Sunil asked to stop repo pushes) (27 Dec 2026)
Local files only — nothing pushed, no GitHub tools used. Direction unchanged:
very basic A1 only, S Pen writing first, calm/slow, A2/B1 under "Later".
Sunil also asked: *"Ok also is there is no s pen make option to do it by touch"*.

- **Listening slow/fast**: `speak(text, pron, rate)` + 🐢 Listen slow (0.7×) /
  🔊 Listen (0.95×) button pair in Step 0 (letters/numbers/phrases), basic lesson
  learn/trace/copy, Today's Basic Writing, Writing School worksheets (dictation
  auto-plays slow first) and the new weak/speak views. Rates live in
  `BASIC.config.listenRates`; no-nb-NO-voice fallback unchanged (pronunciation toast).
- **Weak-word Writing Review** (15th worksheet + dedicated Basic home card):
  weak words worst-first, max 5; per word trace → write from memory (show answer,
  honest self-mark) → type to check (æ/ø/å buttons + folded-spelling hint).
  Exact typed spelling marks the word known (weak removed); wrong typing, "Still
  weak" and skip honestly keep it weak. Empty state with mascot encouragement;
  +10 XP first completion per day (`writing.done.weakreview`).
- **Speak Basic Phrases**: 8 phrases in `BASIC.speakPhrases` (hei, takk, jeg heter
  Sunil, jeg bor i Jessheim, kan du hjelpe meg, jeg forstår ikke, hvor er bussen,
  ha det bra). Listen slow/normal → record own voice (MediaRecorder, tracks
  stopped, playback compare) → self-mark; +5 XP first "I said it" per phrase per
  day (`speakDone` state, migrated). Microphone-denied/unavailable fallback keeps
  listen + say-aloud + self-mark working. Speech recognition nb-NO only when the
  browser really offers it, shown as an honest "browser heard" try; no score.
  Recording stops on navigation.
- **Printable basic worksheet**: today's seeded letter + 3 words (shared
  `todaysBasicSet()` with Today's Basic Writing) + up to 3 weak words; in-app
  preview, standalone offline `.html` download (inline CSS, trace lines, copy and
  memory lines, checkboxes) and print button with print CSS showing only the sheet.
- **Finger touch input mode (first-class)**: persisted `state.inputMode`
  ("pen" default / "finger"; legacy `fingerWrite` setting migrates; reset keeps it
  like theme/mode). Prominent "No S Pen? Write with finger: ✎ S Pen / 👆 Finger
  touch" toggle on Basic home and every writing-canvas toolbar. Finger mode: touch
  writes/draws/circles/connects in Step 0, lessons, Writing School, diary, games
  (circle gate), lesson play stage, free draw/handflash (shared canvas) and photo
  hunt; 1.6× thicker touch brush; `touch-action:none` already on canvases (no page
  scroll while writing); extra touches ignored while one finger draws
  (active-pointer tracking); honest palm-may-mark note. S Pen mode: touch blocked
  (palm rejection), pressure/tilt/hover unchanged; mouse always works. First
  blocked touch on a writing canvas shows a "No S Pen? Tap Finger touch 👆" hint
  chip that enables finger mode (`inputHintSeen` persisted). Microcopy adapts via
  `ww()` / live `[data-write-with]` spans ("Write with your finger").
- **Tests**: validate.mjs 52 → **60 checks** (listen rates, input modes/default/
  brush scale, exact 8 speak phrases, 15 worksheets, app/games feature presence,
  printable offline/no-URL). DOM-stub harness **27 checks**: home toggle/cards,
  pointerAllowed pen/finger, legacy migration, speak rates 0.7/0.95, touch blocked
  + hint chip + enable/persist, touch writes, microcopy, weak empty → queue order →
  trace/memory/typed wrong-keeps-weak/correct-removes/finish, speak list +
  permission-denied fallback + XP/save, printable HTML offline, diary renders,
  reset keeps finger mode.
- **Verification**: node --check all JS, validate ALL PASS, local serve + curl 200,
  private/external grep clean. Real S Pen pressure/hover, finger palm behaviour,
  nb-NO voice, microphone and Galaxy AI steps still need Sunil's on-device test.

## Local v5 (not pushed — Sunil asked to stop repo pushes) (27 Dec 2026)
Local files only again — nothing pushed, no GitHub tools used. Direction unchanged:
very basic A1 only, S Pen writing first, calm/slow, A2/B1 under "Later".

- **3 new Writing School worksheets (14 total)**:
  - **Æ Ø Å special practice** — trace Ææ/Øø/Åå with mouth tips ("Æ is not A"), then
    6 basic words containing them (vær, pære, lærer, kjære / brød, rød, grønn, søndag,
    øye / blå, båt, måne, hår, åtte; 2 per letter) alternating trace → memory/dictation,
    pair hints ("blå = blue, with å"), typed check with æ/ø/å folded-spelling hint,
    weak-word feeding on self-mark.
  - **Work words writing** — dishwasher basics with pictures (tallerken, glass, kopp,
    kniv, gaffel, skje, vask, ren, skitten, hjelp, pause, sjef; 8 per run trace/memory)
    plus copy sentence "Kan du hjelpe meg?" every run.
  - **My Basic Diary** — pick weather (sol/regn/snø/kaldt/varmt), work/free
    ("I dag jobber jeg." / "I dag har jeg fri.") and feeling (glad/trøtt/bra); copy
    4 sentences (date/day, weather, work, feeling) then write 3 from memory with
    honest self-mark + weak-word feeding; entry saved date-keyed in localStorage
    (`diary.entries`), past entries list with delete-with-confirmation, +10 XP for
    the first entry each day, diary card on Basic home. State migration adds
    `diary.entries` default; reset clears diary (confirm text updated).
- **6 new original SVG icons** (color-green, help, boss, tired, cold, warm; 132 total)
  + mappings (grønn, hjelp, sjef, trøtt, kaldt, varmt, bra, fri, kjære). Overall
  vocabulary picture coverage **181/250 → 185/250**; basic pool stays 98/98.
- **Polish**: diary choice buttons are big tap targets with pictures and a clear
  selected state; narrow-phone canvas/button rules from v4 apply to diary steps too
  (same #sheetBtns sticky row); worksheet items can now show a tip line.
- **Tests**: validate.mjs extended (14 worksheets, æøå data + pictures, work words +
  phrase, diary choices, icons ≥130) — 52 checks; DOM-stub harness 15 checks driving
  special/workwords worksheets to finish (incl. typed æ/ø/å hint + correct accept)
  and diary choose → copy/memory → save → list → delete, XP and localStorage checked.

## Local v4 (not pushed — Sunil asked to stop repo pushes) (27 Dec 2026)
Sunil: *"Now just stop posting on repo just continue improving without asking me but don't
push in repo."* This cycle is **local files only** — nothing pushed, no GitHub tools used.
Direction unchanged: very basic A1 only, much more S Pen writing, Galaxy AI companion,
A2/B1 stays under "Later".

- **4 new Writing School worksheets (11 total)**: Write about me (trace → copy personal
  basic phrases: name, Jessheim, Oslo lufthavn, oppvasker), Days & numbers writing
  (mandag–søndag trace + numbers 0–20 trace/memory/dictation, 11–20 always included),
  Food & home words (picture trace ↔ write from memory), Write the missing word
  (3–4 word basic sentences, typed check accepts the missing word or full sentence,
  æ/ø/å hint, weak-word marking on the answer word). Same canvas/XP/self-mark patterns;
  recognition only via the real feature-detected browser API.
- **Basic-word pictures 100%**: 15 new original SVG icons (monkey, tent, man, woman,
  family, zebra, number, check, cross, blue, red, hungry, towel, big, small; 126 icons
  total) + mappings. Basic pool coverage **71/98 → 98/98**; overall vocabulary coverage
  **141/250 → 181/250**; lessons 1–12 and alphabet examples now fully pictured.
- **Narrow-phone polish**: taller writing canvas on phones (360px), sticky worksheet
  next/check button row with a bigger primary button, full-width big primary button,
  guide-letter size scales with sentence length (long personal phrases fit), rotating
  mascot encouragement on worksheet finish. Reduced-motion rules unchanged.
- **Tests**: validate.mjs extended (11 worksheets, personal/days/numbers 11–20/food-home
  pictures/missing-word validity, basic-pool 100% coverage, overall ≥175, icons ≥120) —
  49 checks; worksheet-queue harness 15 checks (harness caught numbers 11–20 not being
  guaranteed in the queue; fixed).

## v3 — Basic A1, S Pen Writing First + Galaxy AI Companion (27 Dec 2026)
Sunil's correction: *"I need very basic first because i dont know anything so focus more on
basic for now just a1 ... make more s pen usage. also including writing my s pen for learning
and focus more on very basic for now"*, plus: *"if possible you can include s26 ultra ai
features to make it more attractive and usage."* V2 was complete but too much/too advanced
on the surface for an absolute beginner. V3 re-centres the default experience without
deleting any v2 content:

- **Basic A1 mode is the default for everyone** (state migration keeps progress/XP/theme;
  only an explicit saved Full choice stays Full). Clear Basic A1 / Full toggle in header and
  on the home screen. In Basic mode lessons 31–36, B1 roadmap, stories/grammar/explore sit in
  a collapsed "Later — after A1 basics" section labelled later/not now; A2 lessons cannot be
  started in Basic mode. Full mode restores the v2 surface.
- **Start Here — Step 0** before Lesson 1, all S Pen writing: 29 letters A–Å (listen,
  trace big, trace small, write from memory), numbers 0–10, hei/takk/jeg heter Sunil/
  jeg bor i Jessheim. Letter-by-letter progress saved; revisit any time.
- **S Pen Writing School** as a home-primary section: letter tracing, word tracing, copy
  the sentence, write from memory, listen & write dictation, missing letter, handwritten
  flashcards. Progress/XP (first completion per day), honest self-mark, weak words feed review.
- **Basic lesson flow, more writing, slower**: look → trace → copy → write from memory →
  circle/connect with S Pen (alternating, loop/line detection + tap fallback) → tiny quiz
  (max 3). Chunked Part 1 (first 4 words) → rest break → Part 2. Small "Skip writing" link.
  Simple microcopy: "Write with your S Pen", "Slow is good", "One word at a time".
- **Calm Basic home**: ONE big primary button (Step 0 / next basic lesson / today's
  writing), Today's Basic Writing card (date-seeded 1 letter + 3 words + 1 circle/connect),
  Writing School + Basic Games cards, A1-only progress ring, mascot encouragement.
- **Basic games pool restricted** to very basic A1 words (lessons 1–12ish + food/home/work
  basics, short words only); sentence builder only 3–4 word basic sentences in Basic mode;
  Daily Challenge becomes Today's Basic Writing in Basic mode.
- **Galaxy AI Companion — Basic A1** (`basic.js` mission data + app views): 8 optional
  missions, one suggested per day on Basic home, full list in its own section. Circle to
  Search Hunt, Interpreter Practice (+ Live Translate note, copyable phrase cards), Note
  Assist Export (real clipboard copy, .txt/.md download, handwriting PNG), Sketch to Image
  Reward (draw + PNG download), Writing Assist Check (copy sentence), Speak & Transcript
  (real MediaRecorder record/playback, optional feature-detected nb-NO speech recognition,
  no fake score; Transcript Assist + Audio Eraser steps), Photo Word Hunt (camera/file
  input, write over photo on canvas, save PNG, Photo Assist fun step), Now Brief/Nudge
  routine tip. Every mission ends with an S Pen writing step back in the app and XP for
  self-confirmed completion.
- **Honesty**: a web/Pages app cannot call Galaxy AI / Samsung SDK APIs and cannot detect
  Galaxy AI use — missions are companion steps next to the app, marked done by Sunil himself.
  Language availability varies (check Norwegian in Settings > Galaxy AI); some features use
  cloud processing, "process data only on device" privacy option noted. Now Brief/Nudge
  cannot be plugged into from the web app (native APK backlog). Handwriting recognition
  remains feature-detected only.
- **Data/tests**: new `basic.js` (alphabet, numbers, Step 0 phrases, pool config, extra
  basic words, copy/basic sentences, worksheets, Galaxy missions, interpreter phrases);
  `tests/validate.mjs` extended (29-letter alphabet completeness, basic pool A1-only and
  non-empty, worksheets, missions); package version 3.0.0.

## v1 audit (27 Dec 2026)
Plain HTML/CSS/JS, no dependencies, 6 files. 30 lessons / 208 items, Learn → Trace → Write → Quiz,
flashcards, weak-word review, phrasebook, dark/light, localStorage progress (`spen-norwegian-v1`).
Weaknesses found: text-heavy plain UI, no illustrations or mascots, no games, no explore/stories/
grammar, canvas lacked redo/eraser/thickness/hover, no XP/daily challenge, no tests/CI/dev log.

## v2 — illustrated learning world (27 Dec 2026)
Implemented in one iteration, keeping plain HTML/CSS/JS, no build step, no external assets:

- **Visual identity**: pastel Scandinavian palette, rounded illustrated cards, premium home
  dashboard with fjord hero scene, progress ring, XP + level, streak, badges, Daily Challenge
  card, illustrated nav cards, A1→A2→B1 roadmap.
- **Illustrations** (`illustrations.js`): original inline SVG mascots (fox, bear, cat, bird,
  Viking kid) with emotion variants; scenes (fjord, supermarket, café, house, city, workplace,
  school); animated weather; lesson-group banners; vocabulary icon set mapped to course words
  with letter-tile fallback for abstract words.
- **Games** (`games.js`): match picture↔word, listen & pick picture, sentence builder, circle
  the answer by drawing a loop (bounding-box/centre detection + tap fallback), connect picture
  to word by drawing lines (endpoint proximity + click fallback), missing-letter writing,
  date-seeded Daily Challenge, free draw with prompts + PNG download, handwritten flashcards.
- **Explore / Stories / Grammar** (`content.js` + app views): tappable city + house hotspots
  with listen/trace; 3 illustrated dialogues (café, supermarket, work) with tap-to-listen,
  translation toggle, comprehension questions; 4 visual grammar modules with quizzes.
- **Writing canvas upgrade**: undo + redo, eraser, colours, thickness, hover preview dot,
  tilt-aware width, pressure, palm rejection, resize-safe stroke redraw, PNG export.
- **Curriculum**: lessons 31–36 (A2 bridge) added in the same format; B1 shown as roadmap only.
- **Progression**: XP, levels, streak, badges, daily challenge state; v1 localStorage state
  migrates in place (completed/words/studyDays/theme preserved, new fields defaulted).
- **Tests**: `tests/validate.mjs` (node, no deps) and `package.json` test script.
  A GitHub Actions workflow (`.github/workflows/test.yml`) was prepared locally, but the
  first v2 push including it was rejected by GitHub (403 creating the tree — the connected
  GitHub App lacks workflows permission), so v2 was pushed without that one file. The exact
  workflow content is in BACKLOG.md for manual addition via the GitHub web UI.

### Key decisions
- **All assets are UTF-8 text (inline SVG).** The GitHub snapshot push route used for this repo
  only carries UTF-8 files, so binary images cannot be uploaded that way; original SVG keeps
  everything pushable, fast and resolution-independent.
- **No fake handwriting recognition.** Self-check + exact typed check are the default. A
  "Check my handwriting" button appears only when the browser really exposes
  `navigator.createHandwritingRecognizer`, guarded with try/catch.
- **No Samsung S Pen SDK in the browser.** A web page cannot use the native SDK; Pointer Events
  provide real pressure, tilt and hover on the S26 Ultra. Native Android + S Pen SDK is a
  backlog investigation, not a claim.
- **Progress stays per-browser** (localStorage). Sync needs an account/backend — backlog.

### Verification
See the v2 report: `node --check` on every JS file, `node tests/validate.mjs`, local HTTP serve
+ curl of all assets, private-detail grep. Real S Pen pressure/hover, Norwegian voice
availability and handwriting-API presence can only be confirmed on Sunil's S26 Ultra.
