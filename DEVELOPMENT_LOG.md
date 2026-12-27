# Development Log — S Pen Norwegian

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
