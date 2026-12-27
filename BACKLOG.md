# Backlog — S Pen Norwegian (prioritised)

## Next cycle (highest impact — basic A1 first, LOCAL ONLY until Sunil says push again)
0. **More basic writing depth** — copy diary to Samsung Notes (Note Assist),
   "my week" writing, seasons in Jessheim writing set. Keep A2/B1 under Later.
1. **More illustrations per word** — basic pool 98/98 pictured, overall
   225/250 after local v10; remaining 25 are abstract letter tiles on
   purpose (question words, alltid/aldri, kanskje…). Next: mascot
   reaction animations on correct/wrong; pictured A2 concrete words only
   if a lesson needs them.
2. **B1 lessons 37–48 (much later — after A1 basics are solid)** — opinions in depth, news/weather reports, work rights, renting contract,
   past/future storytelling, conditional "jeg ville…", relative clauses (som), comparisons.
3. **Listening depth** — dictation game (listen → write whole sentence),
   minimal-pair sounds (u/y, ø/å) with mouth-shape illustrations.
4. **Speaking practice depth** — more speak phrases (work/bus/doctor basics),
   slow-repeat shadowing; keep honest playback, no fake pronunciation scoring.
5. **Handwriting competitions** — timed trace/write rounds scored against your own previous
   best (stored locally), neatness self-rating, streak flames.

## Later
6. **Native Android app (APK phase) + Samsung S Pen SDK / Galaxy AI investigation** —
   Capacitor preparation done in local v11 (`capacitor.config.json` placeholder appId,
   `APK_BUILD.md`, icon/splash, WebView share/back/safe-area). Still Sunil's steps:
   change appId, install Node/Android Studio, `cap add android`, build/test on
   S26 Ultra, own signing keystore for release. Then investigate real Galaxy AI /
   S Pen SDK access (Air Actions, hover button events, Samsung handwriting
   recognition, Now Brief/Nudge) via a native plugin — a WebView cannot call them.
   Compare with Pointer Events + honest Companion missions before committing.
7. **Progress sync** — optional account/backend so phone and PC progress match
   automatically (manual export/import file done in local v7).
8. **More explore worlds** — seasons in Jessheim scene, collectible word
   stickers per completed scene (dynamic city/house/supermarket/workplace
   scenes done in local v9).
9. **Grammar depth** — definite/plural nouns, adjectives agreement, modal verbs (kan/vil/må/skal),
   prepositions with illustrated position scenes.
10. **Accessibility pass (partly done local v8)** — larger-text mode, strong focus
    rings and toolbar/listen/input aria labels done; still: screen-reader labels
    audit, colour-blind-safe game feedback (icons + colour), full keyboard play
    for connect/circle games.
11. **PWA polish** — manifest + SVG icon + offline shell done in local v10
    (http/https only, file:// safe). Still: PNG 192/512 + maskable icons
    for full Chrome/Android installability (binary assets — check push
    route limits when pushes resume); bump SW cache name each release.

## Done in local v11 (not pushed)
APK preparation: Capacitor config (placeholder appId), APK_BUILD.md
(exact build/signing/permissions steps, no APK built yet), WebView
share-download fallback + Back-button history + safe areas, maskable
icon + splash.svg, secrets gitignored, validate 96 checks.
Package 11.0.0-local.

## Done in local v10 (not pushed)
Route audit fixes (transient-state clearing, back buttons, Basic review
routing, local dates, import hardening, ink-required write counting,
scene dedupe, Connect palm rules), 3-step onboarding welcome,
offline/PWA shell (manifest/SVG icon/service worker, file://-safe),
picture coverage 225/250 (153 icons, basic pool 98/98), microcopy audit.
Validate 91 checks, harness 20/20. Package 10.0.0-local.

## Done in local v9 (not pushed)
Dynamic Explore scenes (city/house/supermarket/workplace: hotspot words +
positions rotate daily, shuffle avoids repeats, Picture History recording,
XP first view/day), Picture History learning loop (stats card with honest
seen/listened/written totals + favourite category, Write my history words
worksheet weak/recent first, lazy Show-more list), 3 new worksheets
(Family & people, Animals, Home rooms; 25 total with history words, all
pictured), narrow-phone Explore/history polish. Tests: 81 validate checks
+ 19 harness checks.

## Done in local v8 (not pushed)
3 new worksheets (Weather & clothes, Time & day parts, Body & feeling well;
21 total, trace/memory/dictation + copy phrases, pictured), 2 new icons
(belly, healthy; 137 total, overall pictures 187/250), study calendar on
Basic home (study/diary dots from saved dates only, honest streak, tap day
for diary entry, prev/next month), larger-text toggle (persisted) + stronger
focus rings + canvas toolbar/listen/input aria labels, dynamic Explore
Pictures (date-seeded daily set, Show different items shuffle avoiding
immediate repeats, All/Food/Home/City/Work/Weather/Animals chips, New
badges, Basic A1 pool vs fuller Full pool, scenes tab kept) + Picture
History (viewed/listened/written records with counts and last-seen time,
recent first, search/category filter, reopen/listen/write, clear with
confirmation, persisted/export-import/reset, XP first view per item per
day only). Tests: 77 validate checks + 34 harness checks.

## Done in local v7 (not pushed)
3 new worksheets (Shopping words & prices, Bus & travel basics, Colours &
describing; 18 total, trace/memory/dictation + copy phrases, pictured), 3 new
colour icons (135 total), progress export/import JSON file with validation +
confirm-before-replace (manual phone ↔ PC move, no account), 5 basic writing
badges on Basic home (first letter, 7 diary entries, 50 words written, first
Galaxy mission, pen+finger tried) with persisted writingStats. Tests: 66
validate checks + 28 harness checks.

## Done in local v6 (not pushed)
Slow (0.7×)/normal listen pair in Step 0, basic lessons, Today and Writing School
dictation; Weak-word Writing Review (15th worksheet + home card, trace → memory →
typed check, honest weak removal); Speak Basic Phrases (8 phrases, record-and-compare,
permission fallback, +5 XP/phrase/day, no fake score); printable offline worksheet
download/print with trace lines; first-class Finger touch input mode (home + every
canvas toolbar toggle, persisted, hint chip, thicker touch brush, adaptive microcopy).
Tests: 60 validate checks + 27 harness checks.

## Done in local v5 (not pushed)
3 new worksheets (Æ Ø Å special practice, Work words writing, My Basic Diary with
date-keyed saved entries/view/delete; 14 total), 6 new icons (132 total), overall
pictures 185/250, diary home card, extended tests (52 checks + 15 harness).

## Done in local v4 (not pushed)
4 new worksheets (Write about me, Days & numbers 0–20, Food & home words, Write the
missing word; 11 total), 15 new icons (126 total), basic-pool pictures 98/98, overall
181/250, narrow-phone canvas/button polish, extended tests (49 checks + 15 harness).

## Done in v3
Basic A1 default mode + Full toggle, Step 0 (A–Å/numbers/first phrases writing), S Pen
Writing School (7 worksheets), Today's Basic Writing, basic lesson flow with copy +
circle/connect and Part 1/2 chunking, basic-only games pool/sentences, Galaxy AI Companion
(8 honest companion missions), basic data + extended tests.

## Done in v2
Illustrated dashboard + mascots/scenes/icons, 6 games + Daily Challenge, Explore city/house,
3 stories, 4 grammar modules, canvas redo/eraser/colours/thickness/hover/tilt, free draw +
PNG, handwritten flashcards, lessons 31–36, XP/levels/streak/badges, tests, dev log.

## Manual step: enable CI workflow (only if/when repo pushes resume)
Sunil asked to stop repo pushes on 27 Dec 2026 — local improvements only until he says
otherwise. The connected GitHub App also cannot create workflow files (403). To enable CI, create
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
          for f in data.js illustrations.js content.js basic.js games.js app.js; do node --check "$f"; done
      - name: Validate course data and content
        run: node tests/validate.mjs
```
