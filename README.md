# S Pen Norwegian 🇳🇴

A playful, illustrated Norwegian Bokmål learning world for an absolute beginner (A0 → A2), taught in very simple English — with **S Pen handwriting** at its heart. Built for the Samsung Galaxy S26 Ultra, and fully usable on PC with mouse and keyboard.

Meet your friends: a fox, a bear, a cat, a bird and a little Viking kid. Learn a word, **trace it with your S Pen**, write it from memory, play games, explore a cartoon city, read stories — one small step at a time.

## Features

- **36 short lessons** (A1 foundations 1–30 + A2 bridge 31–36), 5–8 words each, with simple pronunciation, meanings, example sentences and a picture for concrete words
- **Original SVG illustrations**: mascots with emotions, fjord hero scene, supermarket, café, house, city, workplace, animated weather, and a vocabulary icon set — all drawn in code, no stock images, no external assets
- **S Pen writing canvas**: pressure-sensitive thickness, tilt-aware width, hover preview dot, undo **and redo**, eraser, colours, thickness control, palm rejection (finger touch does not write unless you turn on **Finger write**), resize-safe strokes
- **Honest handwriting checking**: self-check against the answer + exact typed-spelling check with æ/ø/å hints. If your browser really offers the Handwriting Recognition API, a "Check my handwriting" button appears and uses it; otherwise it is hidden — no fake recognition
- **6 games**: match picture↔word, listen & pick the picture, sentence builder, circle the correct answer with your S Pen, connect picture to word by drawing lines, missing-letter writing — plus a date-seeded **Daily Challenge**
- **Explore**: tappable illustrated city and house scenes — tap a place, learn the word, listen, trace it
- **Stories**: illustrated café, supermarket and workplace conversations with tap-to-listen lines, translation toggle and comprehension questions
- **Visual grammar**: en/et, jeg er/du er, present tense -r, and question word order — with illustrated examples and quizzes
- **Free draw** with vocabulary prompts and PNG download, **handwritten flashcards**, normal flashcards, weak-word spaced review, and a personal phrasebook
- **Progress system**: XP, levels, streak, study days, badges, progress ring, A1→A2→B1 roadmap — saved in the browser, v1 progress migrates automatically
- **Listen buttons** using your device's Norwegian (`nb-NO`) voice when available; otherwise pronunciation is shown
- Dark/light themes, big tap targets, keyboard access, `prefers-reduced-motion` support, responsive large-phone + desktop layouts
- Plain HTML/CSS/JavaScript — **no build step, no dependencies, no CDNs, no web fonts**

## How to use

### On phone (S Pen)
1. Open the page (GitHub Pages link, or the local file).
2. Tap **Start Lesson 1**. Take out your S Pen.
3. For each word: look at the picture, read it, tap **🔊 Listen**, trace it, then write it from memory.
4. Finish the quiz to unlock the next lesson. Try the Daily Challenge and one game. Five minutes a day is enough.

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

Validates all lessons/items, stories, grammar, explore data, games data, icon coverage, referenced files, and that no private-detail strings are shipped. Run them before pushing changes. (A GitHub Actions workflow file is prepared in the backlog — it could not be uploaded yet because the connected GitHub App lacks workflows permission.)

## GitHub Pages

Static site, no configuration: repository **Settings → Pages → Deploy from a branch → `main` / (root)**, then open the published link on phone or PC.

## Progress note

Progress is stored in your browser's `localStorage`:

- Progress is **per browser** — phone and PC progress **do not sync**
- Clearing browser data resets progress
- There is a **Reset progress** button on the home screen

## Curriculum

A1 (lessons 1–30): ÆØÅ, greetings, introducing yourself, numbers and prices, days and clock, people, food, shopping, money, bus/train Jessheim–Oslo Airport, directions, weather, home, phone, work shifts, dishwasher items, clean/dirty, help/break/sick, team leader, body, doctor, bank, Skatteetaten, emergency, questions, likes, yesterday/today/tomorrow, making plans.

A2 bridge (lessons 31–36): past tense basics, travel, health in detail, work meetings, housing problems, opinions and plans.

B1 is on the roadmap — see `BACKLOG.md`.

## Project structure

- `index.html` — page shell and navigation
- `styles.css` — pastel Scandinavian design system, animations, dark/light themes
- `data.js` — 36 lessons and the phrasebook
- `illustrations.js` — original SVG mascots, scenes, weather and vocabulary icons
- `content.js` — stories, grammar modules, explore scenes, sentence-builder and draw-prompt data
- `games.js` — games hub, Daily Challenge, free draw, handwritten flashcards
- `app.js` — dashboard, lesson flow, writing canvas, explore/stories/grammar, XP/badges, speech, progress
- `tests/validate.mjs` — dependency-free validation suite
- `DEVELOPMENT_LOG.md` / `BACKLOG.md` — audit, decisions and next cycles

## Screenshots

_Screenshots coming soon — add phone and PC screenshots here._

## License

Personal learning project. Lykke til med norsk! (Good luck with Norwegian!)
