# S Pen Norwegian 🇳🇴

**Very basic first.** A calm, illustrated Norwegian Bokmål app for an absolute beginner who knows nothing yet — **Basic A1 only by default, S Pen writing in almost every step**. Built for the Samsung Galaxy S26 Ultra, and fully usable on PC with mouse and keyboard.

Start at **Step 0**: trace letters A–Å, numbers 0–10, and *hei / takk / jeg heter Sunil / jeg bor i Jessheim*. Then one small lesson at a time: look, **trace, copy, write from memory, circle/connect, tiny quiz**. Slow is good. One word at a time.

Advanced content is not deleted — lessons 31–36 (A2), stories, grammar and explore live under **“Later — after A1 basics”** in Basic mode, or switch to **Full** mode any time. Basic A1 is the default for everyone, including existing users (progress, XP and theme are kept).

## Features

- **👋 First-open welcome** (3 short steps, shown once): choose **S Pen or Finger touch**, “Basic A1. Slow is good.”, then **Start Step 0** — skippable, saved; existing progress is never interrupted, and it only comes back after a full progress reset
- **📴 Offline-ready (honest)**: when the app is opened over http/https (e.g. GitHub Pages), a service worker caches the app shell so lessons/writing/games keep working offline after the first visit, and a web-app manifest + SVG icon allow “add to home screen” where the browser supports it. Opening `index.html` as a local file (`file://`) still works fully — no service worker is registered there. Progress always stays in browser localStorage, never in the cache. Note: some browsers want PNG icons for a full install prompt; this project ships a text SVG icon only
- **🖼 Picture coverage 225/250** lesson items have an original SVG picture (basic A1 pool **98/98**); the remaining 25 are abstract words (question words, alltid/aldri, kanskje…) that honestly keep a letter tile instead of a misleading picture
- **Basic A1 mode (default)** with a clear **Basic A1 / Full** toggle. Basic home has ONE big next step, Today's Basic Writing, Writing School, Basic Games, and an A1 progress ring — no clutter
- **Start Here — Step 0** before Lesson 1: trace big letter → trace small letter → write from memory for all **29 letters A–Å**, numbers **0–10**, and first phrases, with letter-by-letter progress saved
- **✎ S Pen Writing School (25 worksheets)**: letter tracing, word tracing, copy the sentence, write from memory, listen & write dictation, missing letter, handwritten flashcards, **Write about me** (name/home/job), **Days & numbers writing** (mandag–søndag, 0–20), **Food & home words** with pictures, **Write the missing word**, **Æ Ø Å special practice** (trace/hear/write the 3 special letters and words like *blå, brød, vær*), **Work words writing** (dishwasher basics: *tallerken, kopp, kniv, ren, skitten, hjelp* + *Kan du hjelpe meg?*),  **My Basic Diary** — pick weather, work/free and feeling, copy 4 small sentences, write 3 from memory, entry saved by date (view/delete past entries, XP for the first entry each day), **Shopping words & prices** (*butikk, melk, brød, ost, eple, kaffe, krone* + *Hvor mye koster det?* / *Det koster ti kroner.*), **Bus & travel basics** (*buss, tog, flyplass, billett, Jessheim, Oslo* + *Hvor er bussen?*) **Colours & describing** (*rød, blå, grønn, gul, svart, hvit, stor, liten*), **Weather & clothes** (*sol, regn, snø, kaldt, varmt, jakke, lue* + *Det er kaldt i dag.*), **Time & day parts** (*morgen, dag, kveld, natt, klokka* + *God morgen / God natt*) and **Body & feeling well** (*hode, hånd, mage, syk, frisk* + *Jeg er syk. / Jeg er frisk.*) — trace/copy/memory/dictation with pictures and slow/fast listen, S Pen or finger touch, **Family & people** (*mor, far, barn, venn, mann, kvinne*), **Animals** (*katt, hund, fugl, fisk, bjørn, rev*), **Home rooms** (*kjøkken, bad, stue, soverom, dør, vindu*), **Write my history words** (your Picture History words, recent and weak first) and **Weak-word Writing Review** — your weak words first (worst first, max 5): trace → write from memory → type to check; exact typed spelling removes the weak mark, anything else honestly keeps it. Progress, XP, honest self-marking. Every basic-pool word has a picture (98/98)
- **Today's Basic Writing** (5 minutes): 1 letter + 3 words to write + 1 circle/connect game, date-seeded
- **🐢 Listen slow / 🔊 Listen** buttons (0.7× / normal) for basic words and phrases in Step 0, basic lessons, Today's Writing and Writing School dictation (dictation starts slow); honest pronunciation fallback when no Norwegian voice is installed
- **🎤 Speak Basic Phrases**: 8 phrases (hei, takk, jeg heter Sunil, jeg bor i Jessheim, kan du hjelpe meg, jeg forstår ikke, hvor er bussen, ha det bra) — listen slow/normal, record your own voice (MediaRecorder, honest permission fallback), play both and compare, self-mark for +5 XP first time per phrase per day. Speech recognition (nb-NO) only if your browser really offers it; **no fake pronunciation score**
- **🖨 Printable Worksheet**: today's letter + 3 basic words (+ up to 3 weak words) as a clean offline printable page with trace lines — download the standalone `.html` file or print the preview; no external assets
- **👆 No S Pen? Write with finger**: prominent **S Pen / Finger touch** choice on the Basic home screen and on every writing-canvas toolbar. Finger mode lets touch write/draw/circle/connect everywhere (thicker brush, no page scroll while writing, extra touches ignored; honest note: your palm may also make marks). S Pen mode (default) keeps palm rejection with pressure/tilt/hover. Mouse always works on PC. The choice is saved, survives reset, and microcopy adapts (“Write with your finger”). First blocked touch in S Pen mode shows a “No S Pen? Tap Finger touch” hint chip
- **Basic lessons, more writing, slower**: look → trace → copy → write from memory → circle/connect with the S Pen → tiny quiz (max 3 questions). Lessons chunk into **Part 1 (first 4 words)**, a rest break, then Part 2. Small “Skip writing” link for accessibility/PC
- **Basic games only in Basic mode**: match, listen & pick, circle, connect, missing letter, trace/write, and sentence builder with only 3–4 word basic sentences — word pool restricted to very basic A1 words
- **Galaxy AI Companion — Basic A1**: 8 optional missions that use your S26 Ultra's real Galaxy AI features next to the app — Circle to Search Hunt, Interpreter Practice (+ Live Translate note), Note Assist Export (copy/download notes + handwriting PNG), Sketch to Image Reward, Writing Assist Check, Speak & Transcript (real in-app recording/playback, no fake score), Photo Word Hunt (write over your photo, save PNG), and a Now Brief morning routine tip. One mission suggested per day on the home screen. **Honest limit:** a web/Pages app cannot call Galaxy AI or Samsung SDK APIs directly, and cannot detect Galaxy AI use — you mark missions done yourself for XP. Check Norwegian is downloaded in **Settings → Galaxy AI**; some features use cloud processing, look for the “process data only on device” privacy option
- **36 short lessons** (A1 foundations 1–30 + A2 bridge 31–36), 5–8 words each, with simple pronunciation, meanings, example sentences and a picture for concrete words
- **Original SVG illustrations**: mascots with emotions, fjord hero scene, supermarket, café, house, city, workplace, animated weather, and a vocabulary icon set — all drawn in code, no stock images, no external assets
- **S Pen writing canvas**: pressure-sensitive thickness, tilt-aware width, hover preview dot, undo **and redo**, eraser, colours, thickness control, palm rejection (finger touch does not write unless you turn on **Finger write**), resize-safe strokes
- **Honest handwriting checking**: self-check against the answer + exact typed-spelling check with æ/ø/å hints. If your browser really offers the Handwriting Recognition API, a "Check my handwriting" button appears and uses it; otherwise it is hidden — no fake recognition
- **6 games**: match picture↔word, listen & pick the picture, sentence builder, circle the correct answer with your S Pen, connect picture to word by drawing lines, missing-letter writing — plus a date-seeded **Daily Challenge**
- **🖼 Explore Pictures (dynamic)**: a date-seeded set of basic picture items that changes every day, plus a **🔀 Show different items** shuffle that rotates in different items without immediate repeats; category chips (**All, Food, Home, City, Work, Weather, Animals**), **New** badge on never-seen pictures, tap to listen slow/normal and write with S Pen or finger. Basic mode uses the very basic A1 pictured pool, Full mode a fuller pool; reachable from Basic home and the top nav. **Dynamic scenes** (city, house, supermarket, workplace) rotate hotspot words *and* dot positions every day, with a shuffle for different items; scene taps record Picture History too
- **↻ Picture History**: every picture viewed/listened/written in Explore is saved (thumbnail, Norwegian, English, pronunciation, category, last-seen date/time, seen/listened/written counts), newest first, with category filter + search, tap to reopen/listen/write again, and a **Your picture learning** stats card (pictures, seen/listened/written totals, favourite category from your real counts), **✎ Write my history words** worksheet, lazy Show-more list, and clear-history with confirmation. Persisted in the browser, included in progress export/import, cleared by reset. XP only for the first view of an item each day — shuffling cannot farm XP
- **Stories**: illustrated café, supermarket and workplace conversations with tap-to-listen lines, translation toggle and comprehension questions
- **Visual grammar**: en/et, jeg er/du er, present tense -r, and question word order — with illustrated examples and quizzes
- **Free draw** with vocabulary prompts and PNG download, **handwritten flashcards**, normal flashcards, weak-word spaced review, and a personal phrasebook
- **Progress system**: XP, levels, streak, study days, badges, progress ring, A1→A2→B1 roadmap — saved in the browser, v1 progress migrates automatically
- **📅 My study calendar** on Basic home: month view (Monday first, prev/next month) with a green dot for real saved study days and a red dot for diary days, today ringed, honest streak count from saved dates only — tap any day to see that day's diary entry, if there is one. No fake streaks
- **Aa Larger text**: one tap on Basic home or Writing School makes all text bigger (saved, survives reset); strong visible keyboard focus rings, labelled writing tools / input-mode / listen buttons
- **★ My writing badges** on the Basic home screen: First letter traced, Diary writer (7 entries), 50 words written, First Galaxy mission, Pen + finger writer — earned only with real saved writing, no fake progress
- **Move my progress**: download your progress as a JSON file and import it on another device (phone ↔ PC) — file is validated, you confirm before it replaces progress on that device, honest errors change nothing. No account, no cloud
- **Listen buttons** (slow 0.7× + normal) using your device's Norwegian (`nb-NO`) voice when available; otherwise pronunciation is shown
- Dark/light themes, big tap targets, keyboard access, `prefers-reduced-motion` support, responsive large-phone + desktop layouts
- Plain HTML/CSS/JavaScript — **no build step, no dependencies, no CDNs, no web fonts**

## How to use

### On phone (S Pen)
1. Open the page (GitHub Pages link, or the local file). You land in **Basic A1** mode.
2. Tap the big **Start Here — Step 0** button. Take out your S Pen.
3. Trace letters and numbers, write *hei* and *takk*. Then Lesson 1, Part 1 only (4 words).
4. Every day: **Today's Basic Writing** — 1 letter, 3 words, 1 game. Five minutes is enough. Then **My Basic Diary**: write your day in 3 small sentences.
5. Optional fun: one **Galaxy AI Companion** mission — use the phone feature, then write here.

### On PC (mouse + keyboard)
1. Open the same page in any browser.
2. Trace, write, circle and connect by holding the mouse button and drawing.
3. Type quiz answers with the keyboard (Norwegian keyboards have æ ø å keys; the app also shows the letters to copy).
4. Flashcards flip with click or <kbd>Space</kbd>.

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Tests

```bash
npm test          # or: node tests/validate.mjs
```

Validates all lessons/items, Basic A1 data (29-letter alphabet, numbers, basic pool, worksheets, Galaxy AI missions), stories, grammar, explore data, games data, icon coverage, referenced files, and that no private-detail strings are shipped. Run them before pushing changes. (A GitHub Actions workflow file is prepared in the backlog — it could not be uploaded yet because the connected GitHub App lacks workflows permission.)

## GitHub Pages

Static site, no configuration: repository **Settings → Pages → Deploy from a branch → `main` / (root)**, then open the published link on phone or PC.


## Android APK (prepared, not built yet)

This project is ready to wrap with **Capacitor** for an Android APK —
see **`APK_BUILD.md`** for the exact step-by-step (Node + Android
Studio, `npx cap add android`, run on the S26 Ultra, debug APK,
signing, permissions). **No APK has been built yet**, and the
`appId` in `capacitor.config.json` is a placeholder
(`com.example.spennorwegian`) to change before building. Signing
keystore/passwords are always your own — never share or commit them.

In the APK WebView: S Pen pressure/tilt/hover and finger touch work
via Pointer Events, exports use the system share sheet (downloads can
fail in WebViews), Android Back returns to the previous screen, and
progress lives in the app's own storage (use Move my progress to
transfer it). Galaxy AI still cannot be called directly — the
Companion missions remain companion steps, exactly as on the web.

## Progress note

Progress is stored in your browser's `localStorage`:

- Progress is **per browser** — phone and PC progress **do not sync**
- Clearing browser data resets progress; in an APK the progress is separate again — export/import moves it
- There is a **Reset progress** button on the home screen

## Curriculum

Step 0 (before Lesson 1): letters A–Å, numbers 0–10, hei, takk, jeg heter Sunil, jeg bor i Jessheim — all traced and written with the S Pen.

A1 (lessons 1–30): ÆØÅ, greetings, introducing yourself, numbers and prices, days and clock, people, food, shopping, money, bus/train Jessheim–Oslo Airport, directions, weather, home, phone, work shifts, dishwasher items, clean/dirty, help/break/sick, team leader, body, doctor, bank, Skatteetaten, emergency, questions, likes, yesterday/today/tomorrow, making plans.

A2 bridge (lessons 31–36, **Later — after A1 basics** in Basic mode): past tense basics, travel, health in detail, work meetings, housing problems, opinions and plans.

B1 is much later — see `BACKLOG.md`. Focus on basic A1 first.

## Project structure

- `index.html` — page shell and navigation
- `styles.css` — pastel Scandinavian design system, animations, dark/light themes
- `data.js` — 36 lessons and the phrasebook
- `illustrations.js` — original SVG mascots, scenes, weather and vocabulary icons
- `content.js` — stories, grammar modules, explore scenes, sentence-builder and draw-prompt data
- `basic.js` — Basic A1 data: alphabet, numbers, Step 0 phrases, basic word pool config, copy sentences, worksheets, Galaxy AI companion missions
- `games.js` — games hub, Daily Challenge, free draw, handwritten flashcards
- `app.js` — dashboard, lesson flow, writing canvas, explore/stories/grammar, XP/badges, speech, progress
- `capacitor.config.json` / `APK_BUILD.md` — Capacitor Android wrap config (placeholder appId) + honest APK build guide (no APK built yet)
- `icon.svg` / `splash.svg` / `manifest.webmanifest` / `sw.js` — app icon, splash source, PWA manifest, offline shell
- `tests/validate.mjs` — dependency-free validation suite
- `DEVELOPMENT_LOG.md` / `BACKLOG.md` — audit, decisions and next cycles

## Screenshots

_Screenshots coming soon — add phone and PC screenshots here._

## License

Personal learning project. Lykke til med norsk! (Good luck with Norwegian!)
