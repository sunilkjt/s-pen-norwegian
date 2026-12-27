# APK build guide — S Pen Norwegian (local preparation only)

> **Status: no APK has been built yet.** This folder is *prepared* for a
> Capacitor Android wrap (`capacitor.config.json`, `icon.svg`, `splash.svg`,
> WebView-safe downloads/back button/safe areas). Building the actual APK
> needs Node, Android Studio + Android SDK, and — for a release build —
> **your own signing keystore and passwords, created and kept by you**.
> Never share a keystore or its passwords with anyone, and never commit
> them (`.gitignore` already blocks `*.keystore`, `*.jks`,
> `key.properties`, `.env*`).

The app itself stays plain HTML/CSS/JS with no dependencies. Capacitor
only wraps these same files in an Android WebView shell. Everything that
works in the browser version keeps working offline in the APK, because
all lessons, pictures (inline SVG) and progress (`localStorage`) are
already on-device.

## 0. Before you start — change the app ID placeholder

`capacitor.config.json` currently contains a **placeholder**:

```json
"appId": "com.example.spennorwegian"
```

Change it to your own unique ID **before** `npx cap add android`, for
example `no.sunil.spennorwegian` (reverse-domain style, lowercase, no
spaces). The app ID cannot be changed after publishing to Google Play,
so choose once. `appName` is `S Pen Norwegian` and `webDir` is `.`
(the project root, where `index.html` lives).

## 1. Install the tools (one time, free)

1. **Node.js** (LTS) from <https://nodejs.org> — check with `node -v`.
2. **Android Studio** from <https://developer.android.com/studio> —
   during setup install the Android SDK, SDK Platform-Tools and an
   Android SDK Platform (API 34 or newer is a safe choice).
3. On the Galaxy S26 Ultra: **Settings → About phone → Software
   information**, tap **Build number** 7 times to unlock Developer
   options, then **Settings → Developer options → USB debugging ON**.
   Connect by USB and accept the "Allow USB debugging?" prompt.
   (Wireless debugging in Android Studio also works.)

## 2. Add Capacitor to this folder

Run inside this project folder:

```bash
npm init -y
npm install @capacitor/core @capacitor/cli
npx cap init "S Pen Norwegian" no.sunil.spennorwegian --web-dir=.
```

`npx cap init` may overwrite `capacitor.config.json` — afterwards check
that `appId` is your real ID (not the `com.example.…` placeholder),
`appName` is `S Pen Norwegian` and `webDir` is `.`.

Then create the Android project:

```bash
npm install @capacitor/android
npx cap add android
npx cap sync android
```

This creates an `android/` folder (already git-ignored) and copies the
web files into it. **Every time the web files change**, run
`npx cap sync android` again before building.

## 3. App icon and splash screen

Source art is in this folder:

- `icon.svg` — maskable-safe app icon (important art inside the centre
  80% circle)
- `splash.svg` — 1080×1920 splash source

Android needs PNGs. Generate them from the SVGs, for example with
ImageMagick, Inkscape, or any SVG→PNG converter:

```bash
# 192 and 512 for PWA/Play listing, plus a 1024 master for Android Studio
convert -background none icon.svg -resize 192x192 icon-192.png
convert -background none icon.svg -resize 512x512 icon-512.png
convert -background none icon.svg -resize 1024x1024 icon-1024.png
convert splash.svg -resize 1080x1920 splash.png
```

Then in Android Studio: right-click `android/app/src/main/res` →
**New → Image Asset**, choose `icon-1024.png` as the foreground, set a
background colour (`#1d6fb8`), and finish. For the splash, Capacitor's
SplashScreen plugin (`@capacitor/splash-screen`) can show `splash.png`;
without the plugin Android shows a plain launch screen, which is fine.

## 4. Run it on the S26 Ultra (debug)

```bash
npx cap sync android
npx cap open android
```

In Android Studio, select your phone in the device list and press
**Run ▶**. The app installs as a debug build. Test on the phone:

- Step 0 tracing with S Pen **and** with finger touch
- Listen slow/normal (needs a Norwegian `nb-NO` voice on the phone)
- Speak phrases recording (microphone permission, see §6)
- Export progress / download a drawing (share sheet, see §7)
- Android **Back** button returns to the previous screen; Back on Home
  exits the app

## 5. Build a debug APK (share/install directly)

In Android Studio: **Build → Build App Bundle(s) / APK(s) → Build
APK(s)**. The file appears at:

```
android/app/build/outputs/apk/debug/app-debug.apk
```

Copy it to the phone and tap it to install (Android will ask to allow
installs from that app — only allow it for files you built yourself).
A debug APK is for your own testing; it is signed with a debug key and
cannot go to Google Play.

## 6. Permissions

The web app needs almost nothing:

| Permission | Why | If denied |
|---|---|---|
| Microphone (`RECORD_AUDIO`) | Speak-phrases recording + Galaxy "Speak & Transcript" mission | App already falls back honestly: listen + say aloud + self-mark, no fake score |
| Internet | **Not needed** for lessons (fully offline). Galaxy AI features themselves may use cloud, but those run in Samsung's apps, not in this WebView | Everything in the app still works |
| Storage / photos | Only when Sunil picks a photo in Photo Word Hunt (system picker) or saves via the share sheet | That one mission step is skipped |

In `android/app/src/main/AndroidManifest.xml`, Capacitor adds Internet
by default; you may remove it for a fully offline app, but keep it if
you later add any online feature. For the microphone, the WebView asks
through the standard web permission prompt; if recording does not work
in the APK, add `RECORD_AUDIO` to the manifest and grant it in
**Settings → Apps → S Pen Norwegian → Permissions → Microphone**.

## 7. WebView notes (already handled in the web code)

- **Downloads:** `<a download>` often does nothing inside an Android
  WebView. The app detects a native WebView and uses the **system share
  sheet** for PNG/JSON/text exports instead, with a **clipboard
  fallback** for text if sharing is unavailable. In a normal browser,
  downloads work as before.
- **Back button:** each top screen is a browser-history entry, so
  Android Back (and browser Back) returns to the previous screen
  instead of closing the app immediately.
- **Safe areas:** `viewport-fit=cover` + CSS `env(safe-area-inset-*)`
  keeps the header, content and toast clear of the status bar, gesture
  bar and camera cutout.
- **Progress:** `localStorage` persists inside the app's WebView, but
  it is **separate** from the browser's progress. Use the in-app
  **Move my progress** export/import to move progress between browser,
  PC and APK. Uninstalling the app deletes its local progress — export
  first.
- **Service worker:** only registers on http/https, so it stays off in
  the APK; the files are already inside the APK, so offline works
  without it.

## 8. S Pen in the WebView — honest limits

- The writing canvas uses **Pointer Events**, so in the APK you still
  get real S Pen **pressure, tilt and hover**, finger-touch mode, and
  palm rejection in S Pen mode — the same as in Chrome on the phone.
- The **Samsung S Pen SDK** (Air Actions, S Pen button events, Samsung
  handwriting recognition) is a **native Android** SDK. A Capacitor
  WebView cannot call it directly; using it would need a custom native
  Capacitor plugin written in Kotlin/Java. That is a later
  investigation, not part of this preparation, and nothing in the app
  claims it today.
- **Galaxy AI cannot be called from the WebView either.** Circle to
  Search, Interpreter, Note Assist, Sketch to Image and friends have
  no public API for this app, so the **Galaxy AI Companion missions
  remain companion steps** next to the app (use the phone feature, then
  write in the app, mark done yourself) — in the APK exactly as on the
  web. Now Brief / Now Nudge integration would likewise need native
  work and Samsung's permission surface.

## 9. Release build — signing (your key, your passwords)

For an installable release APK or a Play Store AAB you sign with your
own keystore. **Create it yourself and keep it + its passwords safe
and private** — if you lose it, you cannot update the Play listing.

In Android Studio: **Build → Generate Signed App Bundle / APK** →
choose **Android App Bundle** (Play) or **APK** (direct install) →
**Create new…** keystore (store it outside this project folder) → fill
in your own passwords and name → choose the `release` build type →
Finish. Output lands in `android/app/build/outputs/`.

Never put the keystore, `key.properties`, or passwords in this folder
or in any chat/repo. `.gitignore` blocks the common filenames as a
second line of defence.

## 10. Direct APK vs Google Play

| | Direct APK | Google Play |
|---|---|---|
| Cost | Free | One-time developer account fee |
| Install | Copy file to phone, allow install | Normal Play install + auto-updates |
| Updates | Manual: build + reinstall each time | Automatic for users |
| Signing | Your release keystore (or debug for testing) | Your upload key + Play signing |
| Best for | Sunil's own phone, testing | Sharing with other learners later |

Recommendation: start with a **debug APK on your own S26 Ultra**, use
it daily for basic A1 writing, and only think about Play if other
people should install it.

## Checklist

- [ ] Change `appId` placeholder in `capacitor.config.json`
- [ ] Install Node + Android Studio + SDK; USB debugging on phone
- [ ] `npm install @capacitor/core @capacitor/cli @capacitor/android`
- [ ] `npx cap add android` then `npx cap sync android`
- [ ] Generate PNG icons (192/512/1024) from `icon.svg`; set Image Asset
- [ ] Run on S26 Ultra; test pen, finger, listen, record, export, Back
- [ ] Build debug APK; install and use it
- [ ] Later, only if needed: own keystore → signed release APK/AAB
