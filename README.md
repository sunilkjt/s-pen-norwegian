# S Pen Norwegian 🇳🇴

A full beginner Norwegian Bokmål course for an absolute beginner (A0), taught in very simple English — with **S Pen handwriting practice** in every lesson. Works on a Samsung Galaxy S26 Ultra with the S Pen, and on PC with mouse and keyboard.

One small lesson at a time: **learn a word → trace it → write it from memory → small quiz**. No rushing.

## Features

- **30 short lessons**, 5–8 words each, with simple pronunciation for English speakers, meanings, and example sentences
- **Trace with S Pen**: faint guide letters on lined canvas, pressure-sensitive line thickness, palm rejection (finger touch does not write unless you turn on **Finger write**)
- **Write from memory**: blank lined canvas, then show the answer and honestly mark “I got it” / “Try again” (no fake handwriting recognition)
- **Quiz** after every lesson, one question at a time: meaning choice, listen-and-choose, and type-the-word (with æ/ø/å hints)
- **Listen buttons** using your device's Norwegian (`nb-NO`) voice when available; otherwise the pronunciation is shown
- **Flashcards** for learned words
- **Weak-word review**: words you miss come back until you know them
- **Phrasebook**: 7 personal everyday phrases with listen / trace / write practice
- **Progress saved** in the browser: lessons done, study days, weak words
- Dark/light mode, big tap targets, keyboard accessible, responsive phone + desktop layouts
- Plain HTML/CSS/JavaScript — **no build step, no dependencies, no CDNs, no fonts to load**

## How to use

### On phone (S Pen)
1. Open the page (GitHub Pages link, or the local file).
2. Tap **Start Lesson 1**.
3. For each word: read it, tap **🔊 Listen**, trace it with your S Pen, then write it from memory.
4. Finish the quiz to unlock the next lesson. Five minutes a day is enough.

### On PC (mouse + keyboard)
1. Open the same page in any browser.
2. Trace and write by holding the mouse button and drawing on the lines.
3. Type quiz answers with the keyboard (Norwegian keyboards have æ ø å keys; the app also shows the letters to copy).
4. Flashcards flip with click or <kbd>Space</kbd>.

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## GitHub Pages

This is a static site, so GitHub Pages works with no configuration: in the repository, go to **Settings → Pages → Deploy from a branch → `main` / (root)**, then open the published link on phone or PC.

## Progress note

Progress is stored in your browser's `localStorage`. That means:

- Progress is **per browser** — phone and PC progress **do not sync**
- Clearing browser data resets progress
- There is a **Reset progress** button on the home screen

## Curriculum

1. Æ Ø Å — the 3 extra letters
2. Greetings
3. Jeg heter Sunil — introducing yourself
4. Numbers 0–10
5. Numbers 11–20 and prices
6. Days of the week
7. Clock and time
8. People and family
9. Food basics
10. Shopping
11. Money and paying
12. Bus and train — Jessheim to Oslo Airport
13. Directions and places
14. Weather
15. Home and rent
16. Phone and internet
17. Work — vakt (shift) and times
18. Dishwasher items
19. Clean, dirty and washing
20. Help, break, sick and late at work
21. Talking to your team leader
22. Body and health
23. Doctor and pharmacy
24. Bank and money words
25. Skatteetaten and personal number
26. Emergency help
27. Questions — hva, hvor, når, hvem
28. Likes and dislikes
29. Yesterday, today, tomorrow
30. Making plans — and your review phrases

## Tech

- `index.html` — page shell
- `styles.css` — responsive design, dark/light themes (Norwegian blue/red accents)
- `data.js` — all 30 lessons and the phrasebook
- `app.js` — lesson flow, Pointer Events writing canvas (pressure, palm rejection), quiz, flashcards, review, speech, localStorage progress

## Screenshots

_Screenshots coming soon — add phone and PC screenshots here._

## License

Personal learning project. Lykke til med norsk! (Good luck with Norwegian!)
