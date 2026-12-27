# S Pen Norwegian 🇳🇴

**Very basic first.** A calm, illustrated Norwegian Bokmål app for an absolute beginner who knows nothing yet — **Basic A1 only by default, S Pen writing in almost every step**. Built for the Samsung Galaxy S26 Ultra, and fully usable on PC with mouse and keyboard.

Start at **Step 0**: trace letters A–Å, numbers 0–10, and *hei / takk / jeg heter Sunil / jeg bor i Jessheim*. Then one small lesson at a time: look, **trace, copy, write from memory, circle/connect, tiny quiz**. Slow is good. One word at a time.

Advanced content is not deleted — lessons 31–36 (A2), stories, grammar and explore live under **“Later — after A1 basics”** in Basic mode, or switch to **Full** mode any time. Basic A1 is the default for everyone, including existing users (progress, XP and theme are kept).

## Features

- **Basic A1 mode (default)** with a clear **Basic A1 / Full** toggle. Basic home has ONE big next step, Today's Basic Writing, Writing School, Basic Games, and an A1 progress ring — no clutter
- **Start Here — Step 0** before Lesson 1: trace big letter → trace small letter → write from memory for all **29 letters A–Å**, numbers **0–10**, and first phrases, with letter-by-letter progress saved
- **✎ S Pen Writing School**: letter tracing, word tracing, copy the sentence, write from memory, listen & write dictation, missing letter, handwritten flashcards — progress, XP, honest self-marking, weak words feed review
- **Today's Basic Writing** (5 minutes): 1 letter + 3 words to write + 1 circle/connect game, date-seeded
- **Basic lessons, more writing, slower**: look → trace → copy → write from memory → circle/connect with the S Pen → tiny quiz (max 3 questions). Lessons chunk into **Part 1 (first 4 words)**, a rest break, then Part 2. Small “Skip writing” link for accessibility/PC
- **Basic games only in Basic mode**: match, listen & pick, circle, connect, missing letter, trace/write, and sentence builder with only 3–4 word basic sentences — word pool restricted to very basic A1 words
- **Galaxy AI Companion — Basic A1**: 8 optional missions that use your S26 Ultra's real Galaxy AI features next to the app — Circle to Search Hunt, Interpreter Practice (+ Live Translate note), Note Assist Export (copy/download notes + handwriting PNG), Sketch to Image Reward, Writing Assist Check, Speak & Transcript (real in-app recording/playback, no fake score), Photo Word Hunt (write over your photo, save PNG), and a Now Brief morning routine tip. One mission suggested per day on the home screen. **Honest limit:** a web/Pages app cannot call Galaxy AI or Samsung SDK APIs directly, and cannot detect Galaxy AI use — you mark missions done yourself for XP. Check Norwegian is downloaded in **Settings → Galaxy AI**; some features use cloud processing, look for the “process data only on device” privacy option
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
1. Open the page (GitHub Pages link, or the local file). You land in **Basic A1** mode.
2. Tap the big **Start Here — Step 0** button. Take out your S Pen.
3. Trace letters and numbers, write *hei* and *takk*. Then Lesson 1, Part 1 only (4 words).
4. Every day: **Today's Basic Writing** — 1 letter, 3 words, 1 game. Five minutes is enough.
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

## Progress note

Progress is stored in your browser's `localStorage`:

- Progress is **per browser** — phone and PC progress **do not sync**
- Clearing browser data resets progress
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
- `tests/validate.mjs` — dependency-free validation suite
- `DEVELOPMENT_LOG.md` / `BACKLOG.md` — audit, decisions and next cycles

## Screenshots

_Screenshots coming soon — add phone and PC screenshots here._

## License

Personal learning project. Lykke til med norsk! (Good luck with Norwegian!)
