# Backlog — S Pen Norwegian (prioritised)

## Next cycle (highest impact — basic A1 first)
0. **More basic writing worksheets + basic-word icon coverage** — Sunil is at absolute
   beginner level: focus stays on very basic A1 and S Pen writing until basics feel easy.
   More Step 0 / Writing School worksheets (letter families, number writing, name/address
   writing, work-word writing), and pictures for every basic-pool word. A2/B1 and advanced
   features come AFTER A1 basics.
1. **More illustrations per word** — extend icon coverage toward every concrete item; add small
   scene art inside each lesson group header and story; mascot reaction animations on correct/wrong.
2. **B1 lessons 37–48 (much later — after A1 basics are solid)** — opinions in depth, news/weather reports, work rights, renting contract,
   past/future storytelling, conditional "jeg ville…", relative clauses (som), comparisons.
3. **Listening depth** — slow/fast playback toggle, dictation game (listen → write whole word),
   minimal-pair sounds (u/y, ø/å) with mouth-shape illustrations.
4. **Speaking practice** — record-and-compare with MediaRecorder (honest playback, no fake
   pronunciation scoring); optional Web Speech recognition where the browser truly supports nb-NO.
5. **Handwriting competitions** — timed trace/write rounds scored against your own previous
   best (stored locally), neatness self-rating, streak flames.

## Later
6. **Native Android app (APK phase) + Samsung S Pen SDK / Galaxy AI investigation** — wrap
   the web project (Capacitor/TWA) first; then investigate real Galaxy AI / S Pen SDK access
   (Air Actions, hover button events, Samsung handwriting recognition, Now Brief/Nudge
   integration) that a web/Pages app cannot use. Compare with the web Pointer Events version
   and the honest Galaxy AI Companion missions before committing.
7. **Progress sync** — optional account/backend so phone and PC progress match; export/import
   progress as a file as a no-account first step.
8. **More explore worlds** — airport workplace scene, supermarket aisles, seasons in Jessheim,
   collectible word stickers per completed scene.
9. **Grammar depth** — definite/plural nouns, adjectives agreement, modal verbs (kan/vil/må/skal),
   prepositions with illustrated position scenes.
10. **Accessibility pass** — screen-reader labels audit, larger-text mode, colour-blind-safe
    game feedback (icons + colour), full keyboard play for connect/circle games.
11. **PWA** — installable, offline lessons, home-screen icon (needs binary icon assets or a
    data-URI SVG icon; check push route limits first).

## Done in v3
Basic A1 default mode + Full toggle, Step 0 (A–Å/numbers/first phrases writing), S Pen
Writing School (7 worksheets), Today's Basic Writing, basic lesson flow with copy +
circle/connect and Part 1/2 chunking, basic-only games pool/sentences, Galaxy AI Companion
(8 honest companion missions), basic data + extended tests.

## Done in v2
Illustrated dashboard + mascots/scenes/icons, 6 games + Daily Challenge, Explore city/house,
3 stories, 4 grammar modules, canvas redo/eraser/colours/thickness/hover/tilt, free draw +
PNG, handwritten flashcards, lessons 31–36, XP/levels/streak/badges, tests, dev log.

## Manual step: enable CI workflow
The connected GitHub App cannot create workflow files (403). To enable CI, create
`.github/workflows/test.yml` in the GitHub web UI with exactly this content:

```yaml
name: Tests
on:
  push:
  pull_request:
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
      - name: Syntax check all JS
        run: |
          for f in data.js illustrations.js content.js games.js app.js; do node --check "$f"; done
      - name: Validate course data and content
        run: node tests/validate.mjs
```
