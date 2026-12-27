# Development Log — S Pen Norwegian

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
