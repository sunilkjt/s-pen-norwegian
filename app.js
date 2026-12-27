"use strict";
/* S Pen Norwegian — plain JS, no dependencies. Progress in localStorage. */
const $app = document.getElementById("app");
const $toast = document.getElementById("toast");
const LS_KEY = "spen-norwegian-v1";
const LESSONS = window.COURSE.lessons;
const PHRASES = window.COURSE.phrases;

let state = loadState();
/* v6 local: input mode — "pen" (S Pen, palm rejection) or "finger"
   (touch writing for when there is no S Pen). Mouse always works. */
function inputModeFromSaved(s) {
  if (!s) return "pen";
  if (s.inputMode === "finger" || s.inputMode === "pen") return s.inputMode;
  if (s.fingerWrite === true || s.finger === true) return "finger"; // legacy setting
  return "pen";
}
function isFingerMode() { return state.inputMode === "finger"; }
function ww() { return isFingerMode() ? "your finger" : "your S Pen"; } // write with …
function pointerAllowed(pointerType, mode) {
  if (pointerType === "pen" || pointerType === "mouse") return true;
  return mode === "finger"; // touch only in finger mode = palm rejection in pen mode
}
function setInputMode(mode, opts) {
  state.inputMode = mode === "finger" ? "finger" : "pen";
  if (state.inputMode === "finger") state.inputHintSeen = true;
  saveState();
  refreshInputModeUI();
  if (!opts || !opts.quiet) {
    toast(state.inputMode === "finger"
      ? "Finger touch ON. Write with your finger. Your palm may also make marks — rest it lightly."
      : "S Pen mode ON. Touch is blocked so your palm makes no marks. Mouse still works.");
  }
}
function refreshInputModeUI() {
  document.querySelectorAll("[data-input-mode]").forEach(b => {
    const on = b.dataset.inputMode === state.inputMode;
    b.classList.toggle("primary", on);
    b.setAttribute("aria-pressed", String(on));
  });
  document.querySelectorAll("[data-canvas-hint]").forEach(h => {
    h.textContent = isFingerMode() ? "👆 Finger touch — write here" : "✎ S Pen or mouse — write here";
  });
  document.querySelectorAll("[data-write-with]").forEach(el => { el.textContent = ww(); });
  document.querySelectorAll(".inputhintchip").forEach(chip => { chip.hidden = isFingerMode(); });
}
function inputModeToggleHtml() {
  return `<div class="inputmode" role="group" aria-label="Choose S Pen or finger touch writing">
    <span class="inputmodelabel">No S Pen? Write with finger:</span>
    <button type="button" class="btn ${!isFingerMode() ? "primary" : ""}" data-input-mode="pen" aria-pressed="${!isFingerMode()}" aria-label="Write with S Pen, palm rejection on">✎ S Pen</button>
    <button type="button" class="btn ${isFingerMode() ? "primary" : ""}" data-input-mode="finger" aria-pressed="${isFingerMode()}" aria-label="Write with finger touch, no S Pen needed">👆 Finger touch</button>
    <small class="muted">Mouse works always on PC.${isFingerMode() ? " Finger mode: your palm may also make marks." : " S Pen mode: palm makes no marks."}</small>
  </div>`;
}
function wireInputModeToggle(root) {
  (root || document).querySelectorAll("[data-input-mode]").forEach(b => {
    if (b.dataset.inputWired) return;
    b.dataset.inputWired = "1";
    b.addEventListener("click", () => setInputMode(b.dataset.inputMode));
  });
}

/* v8 local: larger text accessibility toggle, persisted. */
function applyLargerText() {
  document.documentElement.classList.toggle("larger-text", Boolean(state.largerText));
  document.documentElement.dataset.largerText = state.largerText ? "on" : "off";
  document.querySelectorAll("[data-larger-text]").forEach(b => {
    b.setAttribute("aria-pressed", String(Boolean(state.largerText)));
    b.classList.toggle("primary", Boolean(state.largerText));
  });
}
function setLargerText(on) {
  state.largerText = Boolean(on);
  saveState();
  applyLargerText();
  toast(state.largerText ? "Larger text ON. Easier to read." : "Larger text OFF.");
}
function largerTextToggleHtml() {
  return `<div class="inputmode" role="group" aria-label="Text size">
    <span class="inputmodelabel">Text size:</span>
    <button type="button" class="btn ${state.largerText ? "primary" : ""}" data-larger-text="1"
      aria-pressed="${Boolean(state.largerText)}" aria-label="Larger text on or off">Aa Larger text</button>
  </div>`;
}
function wireLargerTextToggle(root) {
  (root || document).querySelectorAll("[data-larger-text]").forEach(b => {
    if (b.dataset.largerWired) return;
    b.dataset.largerWired = "1";
    b.addEventListener("click", () => setLargerText(!state.largerText));
  });
}

function freshState(theme) {
  return { completed: {}, words: {}, studyDays: [], theme: theme || "",
    xp: 0, badges: [], dailyDone: "", gameWins: 0, storyDone: {}, grammarDone: {}, exploreSeen: {},
    mode: "basic", step0: { letters: {}, numbers: {}, phrases: {} },
    writing: { done: {}, counts: {} }, basicDailyDone: "", galaxyDone: {},
    diary: { entries: {} }, speakDone: {}, inputMode: "pen", inputHintSeen: false, largerText: false,
    onboardingSeen: false,
    pictureHistory: {},
    writingStats: { wordsWritten: 0, modesTried: {} } };
}
function cleanWordMap(m) {
  const out = {};
  if (!m || typeof m !== "object" || Array.isArray(m)) return out;
  for (const [k, v] of Object.entries(m)) {
    if (!v || typeof v !== "object" || Array.isArray(v) || typeof v.no !== "string" || !v.no) continue;
    out[k] = { no: v.no, seen: Number(v.seen) || 0, wrong: Number(v.wrong) || 0,
      status: v.status === "weak" ? "weak" : v.status === "known" ? "known" : "new",
      nextReview: Number(v.nextReview) || 0 };
  }
  return out;
}
function cleanPictureHistory(m) {
  const out = {};
  if (!m || typeof m !== "object" || Array.isArray(m)) return out;
  for (const [k, v] of Object.entries(m)) {
    if (!v || typeof v !== "object" || Array.isArray(v) || typeof v.no !== "string" || !v.no) continue;
    out[k] = { no: v.no, en: String(v.en || ""), pron: String(v.pron || ""),
      category: String(v.category || "all"),
      firstSeen: String(v.firstSeen || ""), lastSeen: String(v.lastSeen || ""),
      seenCount: Number(v.seenCount) || 0, listenCount: Number(v.listenCount) || 0,
      writtenCount: Number(v.writtenCount) || 0, xpDay: String(v.xpDay || ""),
      writeDay: String(v.writeDay || "") };
  }
  return out;
}
function cleanDiaryEntries(m) {
  const out = {};
  if (!m || typeof m !== "object" || Array.isArray(m)) return out;
  for (const [k, v] of Object.entries(m)) {
    if (!v || typeof v !== "object" || Array.isArray(v)) continue;
    out[k] = { ...v, date: String(v.date || k),
      sentences: Array.isArray(v.sentences) ? v.sentences.filter(x => typeof x === "string") : [] };
  }
  return out;
}
function normalizeState(s) {
  if (!s || typeof s !== "object") return freshState("");
      const base = freshState(s.theme || "");
      // v1 -> v2 migration: keep completed/words/studyDays/theme exactly, add new fields.
      return Object.assign(base, {
        completed: s.completed || {}, words: cleanWordMap(s.words), studyDays: Array.isArray(s.studyDays) ? s.studyDays.filter(d => typeof d === "string") : [],
        xp: s.xp || 0, badges: s.badges || [], dailyDone: s.dailyDone || "",
        gameWins: s.gameWins || 0, storyDone: s.storyDone || {},
        grammarDone: s.grammarDone || {}, exploreSeen: s.exploreSeen || {},
        // v3: Basic A1 is the default for everyone, including v2 users.
        // Progress/XP/theme above are kept exactly; only an explicit
        // saved "full" choice stays in Full mode.
        mode: s.mode === "full" ? "full" : "basic",
        step0: {
          letters: (s.step0 && s.step0.letters) || {},
          numbers: (s.step0 && s.step0.numbers) || {},
          phrases: (s.step0 && s.step0.phrases) || {}
        },
        writing: {
          done: (s.writing && s.writing.done) || {},
          counts: (s.writing && s.writing.counts) || {}
        },
        basicDailyDone: s.basicDailyDone || "",
        galaxyDone: s.galaxyDone || {},
        diary: { entries: cleanDiaryEntries(s.diary && s.diary.entries) },
        pictureHistory: cleanPictureHistory(s.pictureHistory),
        speakDone: s.speakDone || {},
        inputMode: inputModeFromSaved(s),
        inputHintSeen: Boolean(s.inputHintSeen),
        largerText: Boolean(s.largerText),
        // v10: welcome shows once on first open. Existing users who
        // already have progress have clearly opened the app before.
        onboardingSeen: typeof s.onboardingSeen === "boolean" ? s.onboardingSeen
          : Boolean((s.xp || 0) > 0 || Object.keys(s.completed || {}).length ||
              (s.studyDays || []).length || Object.keys(s.words || {}).length ||
              Object.keys((s.diary && s.diary.entries) || {}).length ||
              Object.keys(s.pictureHistory || {}).length ||
              (s.step0 && (Object.keys(s.step0.letters || {}).length ||
                Object.keys(s.step0.numbers || {}).length ||
                Object.keys(s.step0.phrases || {}).length))),
        writingStats: {
          wordsWritten: (s.writingStats && s.writingStats.wordsWritten) || 0,
          modesTried: (s.writingStats && s.writingStats.modesTried) || {}
        }
      });
}
function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch (e) { /* fresh start */ }
  return freshState("");
}
function saveState() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
  updateBadge();
}
function today() { // local date (Oslo wall clock), not UTC
  const d = new Date();
  const p = n => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}
function dayIndex() { // whole local days since epoch, for daily rotation
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}
function markStudyDay() {
  const t = today();
  if (!state.studyDays.includes(t)) { state.studyDays.push(t); saveState(); }
}
function wordKey(no) { return no.toLowerCase(); }
function markWord(no, result) { // result: "known" | "weak"
  const k = wordKey(no);
  const w = state.words[k] || { no, seen: 0, wrong: 0, status: "new", nextReview: 0 };
  w.seen += 1;
  if (result === "weak") { w.wrong += 1; w.status = "weak"; w.nextReview = Date.now(); }
  else { w.status = "known"; w.nextReview = Date.now() + 3 * 24 * 60 * 60 * 1000; }
  state.words[k] = w;
  saveState();
}
function weakWords() {
  return Object.values(state.words).filter(w => w.status === "weak");
}
function reviewWords() {
  const now = Date.now();
  return Object.values(state.words).filter(w => w.status === "weak" || (w.nextReview && w.nextReview <= now));
}
function completedCount() { return Object.keys(state.completed).length; }
function nextLessonId() {
  for (const l of LESSONS) if (!state.completed[l.id]) return l.id;
  return null;
}
function isUnlocked(id) {
  if (id === 1) return true;
  return Boolean(state.completed[id - 1]) || Boolean(state.completed[id]);
}
function learnedItems() {
  const seen = new Set(); const out = [];
  for (const l of LESSONS) {
    if (!state.completed[l.id]) continue;
    for (const it of l.items) {
      const k = wordKey(it.no);
      if (!seen.has(k)) { seen.add(k); out.push(it); }
    }
  }
  return out;
}
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
let toastTimer = null;
function toast(msg) {
  $toast.textContent = msg;
  $toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $toast.hidden = true; }, 3600);
}
/* v11 local: APK/WebView readiness.
   In an Android WebView (Capacitor), <a download> often does nothing,
   so exports prefer the system share sheet there, then clipboard for
   text. In a normal browser the normal download stays first choice.
   No Capacitor plugin is assumed — only web APIs, feature-detected. */
function isNativeWebView() {
  try {
    if (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function" &&
        window.Capacitor.isNativePlatform()) return true;
  } catch (e) { /* fall through to UA check */ }
  return /Android/i.test(navigator.userAgent || "") && /;\s*wv\)/.test(navigator.userAgent || "");
}
function anchorDownload(filename, href) {
  const a = document.createElement("a");
  a.href = href; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
}
async function shareOrDownloadFile(filename, blob, textFallback) {
  const file = (typeof File === "function")
    ? new File([blob], filename, { type: blob.type || "application/octet-stream" }) : null;
  const canShareFile = Boolean(file && navigator.share && navigator.canShare &&
    navigator.canShare({ files: [file] }));
  if (isNativeWebView() && canShareFile) {
    try {
      await navigator.share({ files: [file], title: filename });
      toast("Choose where to save or send it.");
      return "shared";
    } catch (e) {
      if (e && e.name === "AbortError") return "cancelled"; // user closed share sheet
      // fall through to clipboard / download
    }
  }
  if (isNativeWebView() && textFallback != null) {
    copyText(textFallback, "Download does not work in this app view, so the text was copied. Paste it in Samsung Notes or a file.");
    return "copied";
  }
  const url = URL.createObjectURL(blob);
  anchorDownload(filename, url);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return "downloaded";
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}


/* ---------- XP, level, streak, badges (v2) ---------- */
function levelInfo() {
  const xp = state.xp || 0;
  const level = Math.floor(Math.sqrt(xp / 50)) + 1;
  const curBase = 50 * (level - 1) * (level - 1);
  const nextBase = 50 * level * level;
  return { xp, level, into: xp - curBase, need: nextBase - curBase,
    pct: Math.min(100, Math.round(((xp - curBase) / (nextBase - curBase)) * 100)) };
}
const BADGES = [
  { id: "first-lesson", label: "First lesson", test: () => completedCount() >= 1 },
  { id: "five-lessons", label: "5 lessons", test: () => completedCount() >= 5 },
  { id: "fifteen-lessons", label: "15 lessons", test: () => completedCount() >= 15 },
  { id: "thirty-lessons", label: "A1 hero: 30 lessons", test: () => completedCount() >= 30 },
  { id: "xp100", label: "100 XP", test: () => (state.xp || 0) >= 100 },
  { id: "xp500", label: "500 XP", test: () => (state.xp || 0) >= 500 },
  { id: "week", label: "7 study days", test: () => state.studyDays.length >= 7 },
  { id: "gamer", label: "Game winner", test: () => (state.gameWins || 0) >= 1 },
  { id: "explorer", label: "Explorer: 10 places", test: () => Object.keys(state.exploreSeen || {}).length >= 10 },
  { id: "storyteller", label: "Story reader", test: () => Object.keys(state.storyDone || {}).length >= 1 },
  // v7 local: basic writing achievements (pure tests live in basic.js)
  ...(((window.BASIC && BASIC.writingBadges) || []).map(b => ({
    id: b.id, label: b.label, sub: b.sub, writing: true, test: () => b.test(state)
  })))
];
function writingBadges() { return BADGES.filter(b => b.writing); }
function countWritten(n) {
  if (!state.writingStats) state.writingStats = { wordsWritten: 0, modesTried: {} };
  state.writingStats.wordsWritten = (state.writingStats.wordsWritten || 0) + (n || 1);
  const badge = checkBadges();
  saveState();
  if (badge) toast("New badge: " + badge.label + "!");
}
function recordInputTried(pointerType) {
  const mode = pointerType === "pen" ? "pen" : pointerType === "touch" ? "finger" : null;
  if (!mode) return;
  if (!state.writingStats) state.writingStats = { wordsWritten: 0, modesTried: {} };
  if (!state.writingStats.modesTried) state.writingStats.modesTried = {};
  if (!state.writingStats.modesTried[mode]) {
    state.writingStats.modesTried[mode] = true;
    const badge = checkBadges();
    saveState();
    if (badge) toast("New badge: " + badge.label + "!");
  }
}
function checkBadges() {
  let earned = null;
  for (const b of BADGES) {
    if (!state.badges.includes(b.id) && b.test()) { state.badges.push(b.id); earned = b; }
  }
  return earned;
}
function addXP(n, why) {
  if (!n) return;
  state.xp = (state.xp || 0) + n;
  const badge = checkBadges();
  saveState();
  toast("+" + n + " XP" + (why ? " — " + why : "") + (badge ? " · New badge: " + badge.label + "!" : ""));
}
function streakDays() {
  // Honest streak from saved study days only (pure helper in basic.js).
  if (window.BASIC && BASIC.currentStreak) return BASIC.currentStreak(state.studyDays, today());
  return state.studyDays.includes(today()) ? 1 : 0;
}
function completeDaily(score) {
  const first = state.dailyDone !== today();
  state.dailyDone = today();
  state.gameWins = (state.gameWins || 0) + 1;
  markStudyDay();
  saveState();
  if (first) addXP(25, "Daily Challenge done" + (score != null ? " (" + score + ")" : ""));
}
function allItems() {
  const seen = new Set(); const out = [];
  for (const l of LESSONS) for (const it of l.items) {
    const k = wordKey(it.no);
    if (!seen.has(k)) { seen.add(k); out.push(it); }
  }
  return out;
}
function isBasic() { return state.mode !== "full"; }
function basicData() { return window.BASIC || null; }
function basicPoolItems() {
  const B = basicData();
  const seen = new Set(); const out = [];
  const push = it => {
    if (!it || !it.no || !it.en) return;
    const k = wordKey(it.no);
    if (seen.has(k)) return;
    seen.add(k); out.push(it);
  };
  if (B) {
    const ids = (B.config && B.config.poolLessonIds) || [1,2,3,4,6,8,9,10,12,15,17,18,19];
    const maxLen = (B.config && B.config.poolMaxWordLength) || 14;
    for (const l of LESSONS) {
      if (!ids.includes(l.id)) continue;
      for (const it of l.items) {
        // Very basic only: short words/short phrases, no long sentences.
        if (it.no.length <= maxLen && it.no.split(/\s+/).length <= 3) push(it);
      }
    }
    (B.extraWords || []).forEach(it => { if (it.no.length <= maxLen) push(it); });
    // Only the short first words (hei, takk) join the games pool;
    // longer phrases stay in Step 0 / copy sentences.
    (B.step0Phrases || []).forEach(it => { if (it.no.length <= maxLen && it.no.split(/\s+/).length <= 3) push(it); });
  }
  return out;
}
function step0Counts() {
  const B = basicData();
  const lettersTotal = B ? B.alphabet.length : 29;
  const numbersTotal = B ? B.numbers.length : 11;
  const phrasesTotal = B ? B.step0Phrases.length : 4;
  return {
    letters: Object.keys(state.step0.letters).length, lettersTotal,
    numbers: Object.keys(state.step0.numbers).length, numbersTotal,
    phrases: Object.keys(state.step0.phrases).length, phrasesTotal
  };
}
function step0Done() {
  const c = step0Counts();
  return c.letters >= c.lettersTotal && c.numbers >= c.numbersTotal && c.phrases >= c.phrasesTotal;
}
function step0Started() {
  const c = step0Counts();
  return c.letters + c.numbers + c.phrases > 0;
}
function a1CompletedCount() {
  return LESSONS.filter(l => l.id <= 30 && state.completed[l.id]).length;
}
function nextBasicLessonId() {
  for (const l of LESSONS) {
    if (l.id > 30) break;
    if (!state.completed[l.id]) return l.id;
  }
  return null;
}
function setMode(mode) {
  state.mode = mode === "full" ? "full" : "basic";
  resetTransientState();
  saveState();
  updateNavMode();
  toast(state.mode === "basic"
    ? "Basic A1 mode: very basic first, lots of S Pen writing."
    : "Full mode: all lessons, stories, grammar and A2 are back.");
  go("home");
}
function updateNavMode() {
  const basic = isBasic();
  document.querySelectorAll("[data-nav]").forEach(b => {
    const v = b.dataset.nav;
    const laterOnly = ["stories", "grammar", "flashcards", "phrasebook"].includes(v); // Explore pictures stay in Basic
    b.style.display = basic && laterOnly ? "none" : "";
  });
  const modeBtn = document.getElementById("modeBtn");
  if (modeBtn) {
    modeBtn.textContent = basic ? "Basic A1" : "Full";
    modeBtn.setAttribute("aria-label", basic
      ? "Basic A1 mode is on. Tap for Full mode."
      : "Full mode is on. Tap for Basic A1 mode.");
    modeBtn.classList.toggle("active", basic);
  }
}
function gamePool() {
  if (isBasic()) {
    const basic = basicPoolItems();
    if (basic.length >= 12) return basic;
  }
  const learned = learnedItems();
  if (learned.length >= 12) return learned;
  const seen = new Set(); const out = [];
  for (const l of LESSONS.slice(0, 10)) for (const it of l.items) {
    const k = wordKey(it.no);
    if (!seen.has(k)) { seen.add(k); out.push(it); }
  }
  return out;
}
function lessonGroup(id) {
  if (id <= 7) return "start";
  if (id <= 11) return "everyday";
  if (id <= 14) return "travel";
  if (id <= 16) return "home";
  if (id <= 21) return "work";
  if (id <= 23) return "health";
  if (id <= 26) return "official";
  if (id <= 30) return "talking";
  return "a2";
}
function artIcon(item, cls) {
  try {
    const svg = window.ART && ART.iconFor ? ART.iconFor(item) : null;
    if (svg) return '<div class="iconbox ' + (cls || "") + '" aria-hidden="true">' + svg + "</div>";
  } catch (e) { /* fall through */ }
  const letters = esc(String(item.no || "?").slice(0, 2).toUpperCase());
  return '<div class="iconbox lettertile ' + (cls || "") + '" aria-hidden="true">' + letters + "</div>";
}
function artMascot(name, emotion, cls) {
  try { return window.ART ? '<div class="artwrap ' + (cls || "") + '">' + ART.mascot(name, emotion) + "</div>" : ""; }
  catch (e) { return ""; }
}
function artScene(name, cls) {
  try { return window.ART ? '<div class="artwrap scene ' + (cls || "") + '">' + ART.scene(name) + "</div>" : ""; }
  catch (e) { return ""; }
}

/* ---------- Speech (nb-NO if available, honest fallback) ---------- */
let nbVoice = null;
function pickVoice() {
  if (!("speechSynthesis" in window)) return;
  const voices = speechSynthesis.getVoices();
  nbVoice = voices.find(v => /^nb/i.test(v.lang)) || voices.find(v => /^no/i.test(v.lang)) || null;
}
if ("speechSynthesis" in window) {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}
function listenRates() {
  const B = window.BASIC;
  return (B && B.config && B.config.listenRates) || { slow: 0.7, normal: 0.95 };
}
function speak(text, pron, rate) {
  pickVoice();
  if (!("speechSynthesis" in window) || !nbVoice) {
    toast("No Norwegian voice on this device. Say it like: " + (pron || text));
    return false;
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = nbVoice;
  u.lang = nbVoice.lang;
  u.rate = rate || listenRates().normal;
  speechSynthesis.speak(u);
  return true;
}
/* v6 local: slow / normal listen buttons for basic words and phrases. */
function listenPairHtml() {
  const r = listenRates();
  return `<button class="btn blue" type="button" data-listen-rate="${r.slow}" aria-label="Listen slow in Norwegian">🐢 Listen slow</button>
          <button class="btn blue" type="button" data-listen-rate="${r.normal}" aria-label="Listen in Norwegian at normal speed">🔊 Listen</button>`;
}
function wireListenPair(text, pron) {
  $app.querySelectorAll("[data-listen-rate]").forEach(b =>
    b.addEventListener("click", () => speak(text, pron, Number(b.dataset.listenRate))));
}

/* ---------- Writing canvas: S Pen / mouse / optional finger (v2) ---------- */
/* Pointer Events: pressure + tilt + hover. Palm rejection: pen and mouse
   write; touch is blocked unless "Finger write" is on. Optional real
   handwriting recognition only when the browser exposes it. */
let penColour = "";
let penSize = 1;
function handwritingSupported() {
  return typeof navigator !== "undefined" && typeof navigator.createHandwritingRecognizer === "function";
}
function makeCanvas(guideText, opts) {
  opts = opts || {};
  const wrap = document.createElement("div");
  const box = document.createElement("div");
  box.className = "canvaswrap" + (opts.free ? " free" : "");
  const guide = document.createElement("div");
  guide.className = "guide";
  guide.textContent = guideText || "";
  guide.style.fontSize = guideText && guideText.length > 24 ? "clamp(1.35rem,6vw,2rem)" : guideText && guideText.length > 12 ? "clamp(1.8rem,8vw,2.8rem)" : "clamp(2.4rem,11vw,3.6rem)";
  const hint = document.createElement("div");
  hint.className = "canvashint";
  hint.dataset.canvasHint = "1";
  hint.textContent = isFingerMode() ? "👆 Finger touch — write here" : "✎ S Pen or mouse — write here";
  const hintChip = document.createElement("button");
  hintChip.type = "button";
  hintChip.className = "inputhintchip";
  hintChip.textContent = "No S Pen? Tap Finger touch 👆";
  hintChip.hidden = true;
  hintChip.addEventListener("click", () => { setInputMode("finger"); hintChip.hidden = true; hint.hidden = false; });
  const hoverDot = document.createElement("div");
  hoverDot.className = "hoverdot";
  hoverDot.hidden = true;
  const canvas = document.createElement("canvas");
  if (opts.height) canvas.style.height = opts.height + "px";
  canvas.setAttribute("aria-label", "Writing area. Use S Pen, finger touch, or mouse to write.");
  box.append(guide, hint, hintChip, canvas, hoverDot);

  const toolbar = document.createElement("div");
  toolbar.className = "btnrow canvastools";
  toolbar.setAttribute("role", "toolbar");
  toolbar.setAttribute("aria-label", "Writing tools");
  function toolBtn(label, cls, ariaLabel) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn tool" + (cls ? " " + cls : ""); b.textContent = label;
    b.setAttribute("aria-label", ariaLabel || label);
    return b;
  }
  const undoBtn = toolBtn("↩ Undo", "", "Undo last writing stroke");
  const redoBtn = toolBtn("↪ Redo", "", "Redo writing stroke");
  const eraserBtn = toolBtn("Eraser", "", "Eraser on or off");
  eraserBtn.setAttribute("aria-pressed", "false");
  const clearBtn = toolBtn("Clear", "", "Clear all writing on this canvas");
  const colours = ["", "#ba0c2f", "#0057b8", "#137547", "#e07b00", "#7c3aed", "#e75480"];
  const swatches = document.createElement("span");
  swatches.className = "swatches";
  swatches.setAttribute("role", "group");
  swatches.setAttribute("aria-label", "Pen colour");
  colours.forEach(c => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "swatch" + (penColour === c ? " on" : "");
    b.style.background = c || "var(--text)";
    b.setAttribute("aria-label", c ? "Pen colour " + c : "Pen colour automatic");
    b.addEventListener("click", () => {
      penColour = c; erasing = false; eraserBtn.setAttribute("aria-pressed", "false");
      eraserBtn.classList.remove("on");
      swatches.querySelectorAll(".swatch").forEach(x => x.classList.toggle("on", x === b));
    });
    swatches.appendChild(b);
  });
  const sizeLabel = document.createElement("label");
  sizeLabel.className = "sizelabel";
  sizeLabel.textContent = "Thickness ";
  const sizeInput = document.createElement("input");
  sizeInput.type = "range"; sizeInput.min = "0.5"; sizeInput.max = "2.5"; sizeInput.step = "0.25";
  sizeInput.value = String(penSize);
  sizeInput.setAttribute("aria-label", "Pen thickness");
  sizeInput.addEventListener("input", () => { penSize = Number(sizeInput.value); });
  sizeLabel.appendChild(sizeInput);
  const inputToggle = document.createElement("span");
  inputToggle.className = "inputmode canvasinputmode";
  inputToggle.setAttribute("role", "group");
  inputToggle.setAttribute("aria-label", "Choose S Pen or finger touch writing");
  inputToggle.innerHTML = `<span class="inputmodelabel">No S Pen? Write with finger:</span>
    <button type="button" class="btn tool ${!isFingerMode() ? "primary" : ""}" data-input-mode="pen" aria-pressed="${!isFingerMode()}" aria-label="Write with S Pen, palm rejection on">✎ S Pen</button>
    <button type="button" class="btn tool ${isFingerMode() ? "primary" : ""}" data-input-mode="finger" aria-pressed="${isFingerMode()}" aria-label="Write with finger touch, no S Pen needed">👆 Finger touch</button>`;
  toolbar.append(undoBtn, redoBtn, eraserBtn, clearBtn, swatches, sizeLabel, inputToggle);
  wireInputModeToggle(toolbar);
  wrap.append(box, toolbar);

  const ctx = canvas.getContext("2d");
  const strokes = [];
  const redoStack = [];
  let current = null;
  let activePointer = null;
  let erasing = false;

  function themeInk() {
    return getComputedStyle(document.documentElement).getPropertyValue("--text").trim() || "#16213a";
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    redraw();
  }
  function redraw() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (const stroke of strokes) drawStroke(stroke, rect);
    if (current) drawStroke(current, rect);
    undoBtn.disabled = strokes.length === 0;
    redoBtn.disabled = redoStack.length === 0;
  }
  function strokeWidth(stroke, pt, rect) {
    const base = Math.max(2.2, rect.width / 220) * (stroke.size || 1);
    const p = pt.p > 0 ? pt.p : 0.5;
    const tiltBoost = 1 + Math.min(0.6, (pt.tilt || 0) / 90);
    return base * (0.55 + p * 1.5) * tiltBoost * (stroke.eraser ? 3.2 : 1);
  }
  function drawStroke(stroke, rect) {
    const pts = stroke.points;
    if (!pts.length) return;
    ctx.globalCompositeOperation = stroke.eraser ? "destination-out" : "source-over";
    ctx.strokeStyle = stroke.colour || themeInk();
    ctx.fillStyle = stroke.colour || themeInk();
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x * rect.width, pts[0].y * rect.height, strokeWidth(stroke, pts[0], rect) / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (let i = 1; i < pts.length; i++) {
        ctx.beginPath();
        ctx.lineWidth = strokeWidth(stroke, pts[i], rect);
        ctx.moveTo(pts[i - 1].x * rect.width, pts[i - 1].y * rect.height);
        ctx.lineTo(pts[i].x * rect.width, pts[i].y * rect.height);
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = "source-over";
  }
  function pointFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const tilt = Math.hypot(e.tiltX || 0, e.tiltY || 0);
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
      p: e.pointerType === "pen" ? (e.pressure || 0.5) : 0.5,
      tilt, t: e.timeStamp || Date.now()
    };
  }
  function allowed(e) { return pointerAllowed(e.pointerType, state.inputMode); }
  canvas.addEventListener("pointerdown", e => {
    if (activePointer !== null) return; // ignore extra touches while drawing
    if (!allowed(e)) {
      // First blocked touch in S Pen mode: gentle hint to enable finger.
      if (e.pointerType === "touch" && !state.inputHintSeen) hintChip.hidden = false;
      return;
    }
    e.preventDefault();
    recordInputTried(e.pointerType);
    activePointer = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    const brushScale = e.pointerType === "touch"
      ? ((window.BASIC && BASIC.config.fingerBrushScale) || 1.6) : 1;
    current = { points: [pointFromEvent(e)], colour: erasing ? "" : penColour,
                size: penSize * brushScale, eraser: erasing };
    redoStack.length = 0;
    hint.hidden = true;
    redraw();
  });
  canvas.addEventListener("pointermove", e => {
    // Hover preview for pen (and mouse) when not drawing.
    if (!current && (e.pointerType === "pen" || e.pointerType === "mouse")) {
      const rect = canvas.getBoundingClientRect();
      hoverDot.hidden = false;
      hoverDot.style.left = (e.clientX - rect.left) + "px";
      hoverDot.style.top = (e.clientY - rect.top) + "px";
      const size = 6 + penSize * 6 + (e.pressure || 0) * 8;
      hoverDot.style.width = size + "px";
      hoverDot.style.height = size + "px";
    }
    if (!current || e.pointerId !== activePointer) return;
    e.preventDefault();
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of events) current.points.push(pointFromEvent(ev));
    redraw();
  });
  canvas.addEventListener("pointerleave", () => { hoverDot.hidden = true; });
  function endStroke(e) {
    if (!current || e.pointerId !== activePointer) return;
    strokes.push(current);
    current = null;
    activePointer = null;
    redraw();
  }
  canvas.addEventListener("pointerup", endStroke);
  canvas.addEventListener("pointercancel", endStroke);
  undoBtn.addEventListener("click", () => {
    const s = strokes.pop();
    if (s) redoStack.push(s);
    redraw();
  });
  redoBtn.addEventListener("click", () => {
    const s = redoStack.pop();
    if (s) strokes.push(s);
    redraw();
  });
  eraserBtn.addEventListener("click", () => {
    erasing = !erasing;
    eraserBtn.setAttribute("aria-pressed", String(erasing));
    eraserBtn.classList.toggle("on", erasing);
  });
  clearBtn.addEventListener("click", () => { strokes.length = 0; redoStack.length = 0; redraw(); });

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  window.addEventListener("orientationchange", () => setTimeout(resize, 60));
  requestAnimationFrame(resize);

  async function recognize() {
    if (!handwritingSupported()) return null;
    const rect = canvas.getBoundingClientRect();
    const drawing = {
      strokes: strokes.filter(s => !s.eraser).map(s => ({
        points: s.points.map(pt => ({ x: pt.x * rect.width, y: pt.y * rect.height, t: pt.t }))
      }))
    };
    if (!drawing.strokes.length) return null;
    const recognizer = await navigator.createHandwritingRecognizer({ languages: ["nb", "no", "en"] });
    try {
      const predictions = await recognizer.getPrediction(drawing);
      return predictions && predictions.length ? predictions[0].text : null;
    } finally {
      if (recognizer && recognizer.finish) recognizer.finish();
    }
  }
  function downloadPNG(filename) {
    const rect = canvas.getBoundingClientRect();
    const scale = 2;
    const out = document.createElement("canvas");
    out.width = Math.round(rect.width * scale);
    out.height = Math.round(rect.height * scale);
    const octx = out.getContext("2d");
    octx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--surface").trim() || "#ffffff";
    octx.fillRect(0, 0, out.width, out.height);
    octx.drawImage(canvas, 0, 0, out.width, out.height);
    const name = filename || "s-pen-drawing.png";
    if (out.toBlob) {
      out.toBlob(blob => {
        if (blob) shareOrDownloadFile(name, blob);
        else anchorDownload(name, out.toDataURL("image/png"));
      }, "image/png");
    } else anchorDownload(name, out.toDataURL("image/png"));
  }

  return {
    el: wrap,
    hasInk: () => strokes.length > 0 || Boolean(current),
    setGuide: t => { guide.textContent = t || ""; },
    clear: () => { strokes.length = 0; redoStack.length = 0; redraw(); },
    recognize,
    downloadPNG,
    redraw
  };
}

/* ---------- Navigation ---------- */
let currentView = "home";
function setActiveNav() {
  document.querySelectorAll("[data-nav]").forEach(b => b.classList.toggle("active", b.dataset.nav === currentView));
  updateBadge();
}
function updateBadge() {
  const badge = document.getElementById("reviewBadge");
  const n = weakWords().length;
  badge.textContent = n;
  badge.hidden = n === 0;
}
function go(view, opts) {
  stopSpeakRecording();
  const KNOWN = ["home","welcome","step0","writing","todaywriting","diary","weakreview",
    "speak","printsheet","galaxy","games","daily","freedraw","handflash","explore",
    "stories","grammar","flashcards","review","phrasebook"];
  if (!KNOWN.includes(view)) view = "home";
  if (view === "review" && isBasic()) view = "weakreview"; // one basic review, no A2 pool
  if (view === "home" && !state.onboardingSeen) view = "welcome";
  currentView = view;
  setActiveNav();
  /* v11 local: browser/Android back button. Each top view is a history
     entry, so Back returns to the previous screen instead of closing
     the app (Capacitor WebView uses the same history stack). */
  try {
    if (opts && opts.fromHistory) { /* already on this entry */ }
    else if (opts && opts.replace) history.replaceState({ view }, "", "#" + view);
    else if (!history.state || history.state.view !== view) history.pushState({ view }, "", "#" + view);
  } catch (e) { /* history is a bonus, never a blocker */ }
  if (view === "welcome") renderWelcome(0);
  else if (view === "home") renderHome();
  else if (view === "step0") renderStep0();
  else if (view === "writing") renderWritingSchool();
  else if (view === "todaywriting") renderTodayWriting();
  else if (view === "diary") renderDiary();
  else if (view === "weakreview") renderWeakReview();
  else if (view === "speak") renderSpeakPhrases();
  else if (view === "printsheet") renderPrintSheet();
  else if (view === "galaxy") renderGalaxy();
  else if (view === "games") { if (typeof renderGames === "function") renderGames(); else renderHome(); }
  else if (view === "daily") { if (typeof renderDailyChallenge === "function") renderDailyChallenge(); else renderHome(); }
  else if (view === "freedraw") { if (typeof renderFreeDraw === "function") renderFreeDraw(); else renderHome(); }
  else if (view === "handflash") { if (typeof renderHandFlash === "function") renderHandFlash(); else renderHome(); }
  else if (view === "explore") renderExplore();
  else if (view === "stories") renderStories();
  else if (view === "grammar") renderGrammar();
  else if (view === "flashcards") renderFlashcards();
  else if (view === "review") renderReview();
  else if (view === "phrasebook") renderPhrasebook();
  $app.focus({ preventScroll: true });
  window.scrollTo({ top: 0 });
}
function homeBackHtml() { return `<button class="btn" data-home-back type="button">← Home</button>`; }
function wireHomeBack() {
  $app.querySelectorAll("[data-home-back]").forEach(b =>
    b.addEventListener("click", () => go("home")));
}
document.querySelectorAll("[data-nav]").forEach(b => b.addEventListener("click", () => go(b.dataset.nav)));
document.getElementById("brandBtn").addEventListener("click", () => go("home"));
const modeBtnEl = document.getElementById("modeBtn");
if (modeBtnEl) modeBtnEl.addEventListener("click", () => setMode(isBasic() ? "full" : "basic"));


/* ---------- v10 local: first-open welcome (shown once, skippable) ---------- */
function finishWelcome(nextView) {
  state.onboardingSeen = true;
  saveState();
  go(nextView || "home");
}
function renderWelcome(step) {
  currentView = "welcome";
  setActiveNav();
  const dots = [0, 1, 2].map(i =>
    `<span class="welcomedot ${i === step ? "on" : ""}" aria-hidden="true"></span>`).join("");
  let body = "";
  if (step === 0) {
    body = `
      ${artMascot("fox", "happy", "welcomemascot")}
      <h1>Hei, Sunil! Welcome.</h1>
      <p>Learn Norwegian from zero, very basic first. How do you want to write?</p>
      ${inputModeToggleHtml()}
      <p class="muted">You can change this any time. Mouse works always on PC.</p>
      <div class="btnrow">
        <button class="btn primary bigprimary" id="welcomeNext" type="button">Next →</button>
        <button class="btn" id="welcomeSkip" type="button">Skip welcome</button>
      </div>`;
  } else if (step === 1) {
    body = `
      ${artMascot("cat", "happy", "welcomemascot")}
      <h1>Basic A1. Slow is good.</h1>
      <p>You know nothing yet? Perfect. One word at a time:
        look, trace, copy, write from memory with <strong><span data-write-with>${ww()}</span></strong>.
        Five minutes a day is enough.</p>
      <p class="muted">Harder lessons wait under “Later — after A1 basics”. Not now.</p>
      <div class="btnrow">
        <button class="btn" id="welcomeBack" type="button">← Back</button>
        <button class="btn primary bigprimary" id="welcomeNext" type="button">Next →</button>
        <button class="btn" id="welcomeSkip" type="button">Skip welcome</button>
      </div>`;
  } else {
    body = `
      ${artMascot("bird", "wow", "welcomemascot")}
      <h1>Start with Step 0</h1>
      <p>Letters <strong>A–Å</strong>, numbers and your first words:
        <em>hei, takk, jeg heter Sunil</em>. Trace them, then write them yourself.</p>
      <div class="btnrow">
        <button class="btn" id="welcomeBack" type="button">← Back</button>
        <button class="btn primary bigprimary" id="welcomeStart" type="button">▶ Start Step 0</button>
        <button class="btn" id="welcomeHome" type="button">Go to home</button>
      </div>`;
  }
  $app.innerHTML = `<section class="card welcome" aria-label="Welcome, step ${step + 1} of 3">
    <p class="pill">Welcome · step ${step + 1} of 3</p>
    ${body}
    <div class="welcomedots" aria-hidden="true">${dots}</div>
  </section>`;
  wireInputModeToggle($app);
  const next = document.getElementById("welcomeNext");
  if (next) next.addEventListener("click", () => renderWelcome(step + 1));
  const back = document.getElementById("welcomeBack");
  if (back) back.addEventListener("click", () => renderWelcome(step - 1));
  const skip = document.getElementById("welcomeSkip");
  if (skip) skip.addEventListener("click", () => finishWelcome("home"));
  const start = document.getElementById("welcomeStart");
  if (start) start.addEventListener("click", () => finishWelcome("step0"));
  const home = document.getElementById("welcomeHome");
  if (home) home.addEventListener("click", () => finishWelcome("home"));
  window.scrollTo({ top: 0 });
}

/* ---------- Home ---------- */
function renderHome() {
  if (isBasic()) { renderBasicHome(); return; }
  const done = completedCount();
  const pct = Math.round((done / LESSONS.length) * 100);
  const nextId = nextLessonId();
  const next = nextId ? LESSONS.find(l => l.id === nextId) : null;
  const weak = weakWords().length;
  const lv = levelInfo();
  const streak = streakDays();
  const dailyDone = state.dailyDone === today();
  const plan = next
    ? `Lesson ${next.id}: ${next.title} — learn ${next.items.length} words, trace and write each one, then a small quiz.`
    : "All lessons done. Review weak words, play games and use your phrasebook.";
  const navCards = [
    ["games", "Games", "Match, listen, circle and connect by writing", "fox"],
    ["explore", "Explore", "Tap the city and the house to learn words", "bird"],
    ["stories", "Stories", "Café, supermarket and work conversations", "cat"],
    ["grammar", "Grammar", "Small visual grammar, no hard words", "bear"],
    ["review", "Review", weak ? weak + " weak word(s) waiting for you" : "Weak words come back here", "viking"],
    ["phrasebook", "Phrasebook", "Your 7 most useful phrases", "fox"]
  ];
  $app.innerHTML = `
    <section class="hero2">
      <div class="heroart">${artScene("fjord")}</div>
      <div class="herotext">
        <h1>Hei, Sunil! Learn Norwegian from zero</h1>
        <p>One small lesson at a time. Learn a word, <strong>trace it with <span data-write-with>${ww()}</span></strong>, write it from memory, play, then quiz. On PC, use mouse and keyboard.</p>
        <div class="btnrow">
          ${next ? `<button class="btn primary" id="startBtn" type="button">${done === 0 ? "▶ Start Lesson 1" : `▶ Continue: Lesson ${next.id}`}</button>` : ""}
          <button class="btn" id="dailyBtn" type="button">${dailyDone ? "✓ Daily Challenge done" : "★ Daily Challenge"}</button>
          <button class="btn" id="drawBtn" type="button">✎ Free draw</button>
        </div>
      </div>
    </section>
    <section class="card dash">
      <div class="ringwrap" role="img" aria-label="Course progress ${pct} percent">
        <svg viewBox="0 0 120 120" class="ring"><circle cx="60" cy="60" r="52" class="ringbg"/><circle cx="60" cy="60" r="52" class="ringfg" stroke-dasharray="${(pct / 100 * 326.7).toFixed(1)} 326.7"/></svg>
        <div class="ringtext"><strong>${pct}%</strong><small>course</small></div>
      </div>
      <div class="dashmain">
        <h2>Today's 5-minute plan</h2>
        <p>${esc(plan)}${weak ? ` Then review ${weak} weak word${weak === 1 ? "" : "s"}.` : ""}</p>
        <p><span class="pill">Level ${lv.level}</span> <span class="pill">${lv.xp} XP</span>
           <span class="pill">${streak} day streak</span> <span class="pill">${done}/${LESSONS.length} lessons</span></p>
        <div class="progressbar" role="progressbar" aria-valuenow="${lv.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="XP to next level"><div style="width:${lv.pct}%"></div></div>
        <p class="muted">${lv.into} / ${lv.need} XP to Level ${lv.level + 1}</p>
        <div class="badges">${BADGES.map(b => `<span class="badgechip ${state.badges.includes(b.id) ? "earned" : ""}" title="${esc(b.label)}">${state.badges.includes(b.id) ? "★" : "☆"} ${esc(b.label)}</span>`).join("")}</div>
      </div>
      ${artMascot(done >= 30 ? "viking" : "fox", done >= 30 ? "proud" : "happy", "dashmascot")}
    </section>
    <section class="grid cols3 navcards">
      ${navCards.map(([view, title, sub, mascot]) => `
        <button type="button" class="navcard" data-goto="${view}">
          ${artMascot(mascot, "happy", "navmascot")}
          <span><strong>${title}</strong><small>${esc(sub)}</small></span>
        </button>`).join("")}
    </section>
    <section class="card">
      <h2>Lesson map — A1, then A2 bridge</h2>
      <p class="muted">Lessons unlock in order. Lessons 1–30 are A1 foundations. Lessons 31–36 start A2. Do not hurry.</p>
      <div class="lessonmap">
        ${LESSONS.map(l => {
          const isDone = Boolean(state.completed[l.id]);
          const unlocked = isUnlocked(l.id);
          const isNext = l.id === nextId;
          return `<button type="button" class="lessonbtn ${isDone ? "done" : ""} ${isNext ? "next" : ""} ${unlocked ? "" : "locked"}" data-lesson="${l.id}" ${unlocked ? "" : "disabled"} aria-label="Lesson ${l.id}: ${esc(l.title)}${isDone ? ", done" : unlocked ? "" : ", locked"}">
            <span class="n">${isDone ? "✓" : unlocked ? l.id : "🔒"}</span>
            <span><strong>Lesson ${l.id}: ${esc(l.title)}</strong><small>${esc(l.goal)}</small></span>
          </button>`;
        }).join("")}
      </div>
      <div class="roadmap" aria-label="Roadmap A1 to B1">
        <div class="roadstep ${done >= 30 ? "done" : "now"}"><strong>A1</strong><small>Lessons 1–30<br>${Math.min(done, 30)}/30 done</small></div>
        <div class="roadarrow">→</div>
        <div class="roadstep ${done >= 36 ? "done" : done >= 30 ? "now" : ""}"><strong>A2</strong><small>Lessons 31–36<br>${Math.max(0, Math.min(done - 30, 6))}/6 done</small></div>
        <div class="roadarrow">→</div>
        <div class="roadstep"><strong>B1</strong><small>Coming next<br>see backlog</small></div>
      </div>
      <div class="btnrow"><button class="btn" id="resetBtn" type="button">Reset progress</button></div>
    </section>`;
  if (next) document.getElementById("startBtn").addEventListener("click", () => startLesson(next.id));
  document.getElementById("dailyBtn").addEventListener("click", () => go("daily"));
  document.getElementById("drawBtn").addEventListener("click", () => go("freedraw"));
  $app.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => go(b.dataset.goto)));
  $app.querySelectorAll("[data-lesson]").forEach(b => b.addEventListener("click", () => startLesson(Number(b.dataset.lesson))));
  document.getElementById("resetBtn").addEventListener("click", () => {
    if (confirm("Reset all progress? Lessons, XP, badges, weak words and study days will be cleared. This cannot be undone.")) {
      const keepMode = state.mode, keepInput = state.inputMode, keepLarger = state.largerText;
      state = freshState(state.theme);
      state.mode = keepMode;
      state.inputMode = keepInput;
      state.largerText = keepLarger;
      resetTransientState();
      saveState(); updateNavMode();
      toast("Progress reset. Start again at Step 0.");
      go("home"); // onboardingSeen=false again -> welcome shows once more
    }
  });
}

/* ---------- Lesson flow ---------- */
let session = null;
function startLesson(id) {
  const lesson = LESSONS.find(l => l.id === id);
  if (!lesson) return;
  if (isBasic() && lesson.id > 30) {
    toast("Later — after A1 basics. Lesson " + lesson.id + " is A2, not now.");
    go("home");
    return;
  }
  currentView = "lesson";
  setActiveNav();
  session = { lesson, itemIndex: 0, phase: "learn", quiz: null, quizIndex: 0, score: 0, partBreakShown: false };
  markStudyDay();
  renderItem();
}
function stepsHtml(active) {
  const steps = isBasic()
    ? [["learn", "1 Look"], ["trace", "2 Trace ✎"], ["copy", "3 Copy ✎"], ["write", "4 Write ✎"], ["play", "5 Play ✎"], ["quiz", "6 Tiny quiz"]]
    : [["learn", "1 Learn"], ["trace", "2 Trace ✎"], ["write", "3 Write ✎"], ["quiz", "4 Quiz"]];
  return `<div class="steps">${steps.map(([k, label]) => `<span class="${k === active ? "on" : ""}">${label}</span>`).join("")}</div>`;
}
function skipWritingHtml() {
  return isBasic() ? `<p class="muted"><button type="button" class="linkbtn" id="skipWriteBtn">Skip writing this time</button></p>` : "";
}
function wireSkipWriting(nextPhase) {
  const b = document.getElementById("skipWriteBtn");
  if (b) b.addEventListener("click", () => {
    if (nextPhase === "advance") advanceItem();
    else { session.phase = nextPhase; renderItem(); }
  });
}
function renderItem() {
  const { lesson, itemIndex, phase } = session;
  const item = lesson.items[itemIndex];
  const head = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <h1>Lesson ${lesson.id}: ${esc(lesson.title)}</h1>
    <p class="muted">Word ${itemIndex + 1} of ${lesson.items.length}${isBasic() ? ` · Part ${itemIndex < 4 ? "1" : "2"} · One word at a time. Slow is good.` : ""} · ${esc(lesson.goal)}</p>
    ${stepsHtml(phase)}`;
  if (phase === "learn") {
    $app.innerHTML = `${head}
      <div class="bannerart">${window.ART && ART.banner ? ART.banner(lessonGroup(lesson.id)) : ""}</div>
      <section class="card learncard">
        ${artIcon(item, "bigicon")}
        <div>
        <div class="bigword" lang="nb">${esc(item.no)}</div>
        <div class="pron">Say: ${esc(item.pron)}</div>
        <div class="meaning">${esc(item.en)}</div>
        <div class="example"><div class="no" lang="nb">${esc(item.example)}</div><div class="muted">${esc(item.exampleEn)}</div></div>
        <div class="btnrow">
          ${listenPairHtml()}
          <button class="btn primary" id="nextBtn" type="button">Trace it with <span data-write-with>${ww()}</span> →</button>
        </div>
        </div>
      </section>`;
    wireListenPair(item.no, item.pron);
    document.getElementById("nextBtn").addEventListener("click", () => { session.phase = "trace"; renderItem(); });
  } else if (phase === "trace") {
    $app.innerHTML = `${head}
      <section class="card">
        <h2>Trace: <span lang="nb">${esc(item.no)}</span></h2>
        <p>Write over the faint letters with <span data-write-with>${ww()}</span>. On PC, hold the mouse button and draw. Say it out loud: <strong>${esc(item.pron)}</strong></p>
        <div id="canvasSlot"></div>
        <div class="btnrow">
          ${listenPairHtml()}
          <button class="btn primary" id="nextBtn" type="button">${isBasic() ? "Copy it yourself →" : "Write from memory →"}</button>
        </div>
        ${skipWritingHtml()}
      </section>`;
    document.getElementById("canvasSlot").appendChild(makeCanvas(item.no).el);
    wireListenPair(item.no, item.pron);
    document.getElementById("nextBtn").addEventListener("click", () => { session.phase = isBasic() ? "copy" : "write"; renderItem(); });
    wireSkipWriting(isBasic() ? "copy" : "write");
  } else if (phase === "copy") {
    $app.innerHTML = `${head}
      <section class="card">
        <h2>Copy the word</h2>
        <p>Look at the word. Write it with <span data-write-with>${ww()}</span>. No faint letters now.</p>
        <div class="bigword" lang="nb">${esc(item.no)}</div>
        <p class="pron">Say: ${esc(item.pron)} · ${esc(item.en)}</p>
        <div id="canvasSlot"></div>
        <div class="btnrow">
          ${listenPairHtml()}
          <button class="btn primary" id="nextBtn" type="button">Write from memory →</button>
        </div>
        ${skipWritingHtml()}
      </section>`;
    document.getElementById("canvasSlot").appendChild(makeCanvas("").el);
    wireListenPair(item.no, item.pron);
    document.getElementById("nextBtn").addEventListener("click", () => { session.phase = "write"; renderItem(); });
    wireSkipWriting("write");
  } else if (phase === "play") {
    renderLessonPlay(head, item);
    return;
  } else if (phase === "write") {
    $app.innerHTML = `${head}
      <section class="card">
        <h2>Write from memory</h2>
        <p>English: <strong>${esc(item.en)}</strong>. Write the Norwegian word on the lines. No peeking!</p>
        <div id="canvasSlot"></div>
        <div id="answerSlot"></div>
        <div class="btnrow" id="writeBtns">
          <button class="btn blue" id="showBtn" type="button">Show answer</button>
        </div>
        <p class="muted" id="recogNote">Honest check: compare yourself, then choose.${handwritingSupported() ? " Your browser also offers handwriting recognition — try the check button." : ""}</p>
        ${skipWritingHtml()}
      </section>`;
    const pad = makeCanvas("", { expected: item.no });
    document.getElementById("canvasSlot").appendChild(pad.el);
    wireSkipWriting(isBasic() ? "play" : "advance");
    if (handwritingSupported()) {
      const rb = document.createElement("button");
      rb.type = "button"; rb.className = "btn"; rb.textContent = "Check my handwriting";
      document.getElementById("writeBtns").prepend(rb);
      rb.addEventListener("click", async () => {
        rb.disabled = true;
        try {
          const text = await pad.recognize();
          const note = document.getElementById("recogNote");
          if (!text) note.textContent = "Recognition found nothing. Write bigger, then compare yourself.";
          else if (text.trim().toLowerCase() === item.no.toLowerCase()) note.textContent = "Recognition read: “" + text + "” — correct! Now show the answer and mark yourself.";
          else note.textContent = "Recognition read: “" + text + "”. Compare with the answer, then mark yourself honestly.";
        } catch (e) {
          document.getElementById("recogNote").textContent = "Recognition is not available here. Compare yourself instead.";
        }
        rb.disabled = false;
      });
    }
    document.getElementById("showBtn").addEventListener("click", () => {
      pad.setGuide(item.no);
      document.getElementById("answerSlot").innerHTML =
        `<div class="example"><div class="no" lang="nb">${esc(item.no)}</div><div class="muted">Say: ${esc(item.pron)} · ${esc(item.en)}</div></div>`;
      const btns = document.getElementById("writeBtns");
      btns.innerHTML = `
        <button class="btn good" id="gotBtn" type="button">✓ I got it</button>
        <button class="btn" id="againBtn" type="button">↻ Try again later</button>`;
      const afterWrite = () => {
        if (isBasic()) { session.phase = "play"; renderItem(); }
        else advanceItem();
      };
      document.getElementById("gotBtn").addEventListener("click", () => { markWord(item.no, "known"); afterWrite(); });
      document.getElementById("againBtn").addEventListener("click", () => { markWord(item.no, "weak"); afterWrite(); });
    });
  }
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  window.scrollTo({ top: 0 });
}
function advanceItem() {
  // Basic mode chunking: first 4 words = Part 1, then a calm rest break.
  if (isBasic() && session.itemIndex === 3 && session.lesson.items.length > 4 && !session.partBreakShown) {
    session.partBreakShown = true;
    session.itemIndex += 1;
    session.phase = "learn";
    $app.innerHTML = `
      <section class="card" style="text-align:center">
        ${artMascot("fox", "happy", "dashmascot")}
        <h1>Part 1 done. Bra!</h1>
        <p class="meaning">Rest a little. Slow is good.</p>
        <p class="muted">Part 2 has ${session.lesson.items.length - 4} more word(s). One word at a time.</p>
        <div class="btnrow" style="justify-content:center">
          <button class="btn primary" id="part2Btn" type="button">Start Part 2 →</button>
          <button class="btn" id="partHomeBtn" type="button">Stop here for today</button>
        </div>
      </section>`;
    document.getElementById("part2Btn").addEventListener("click", renderItem);
    document.getElementById("partHomeBtn").addEventListener("click", () => go("home"));
    window.scrollTo({ top: 0 });
    return;
  }
  if (session.itemIndex + 1 < session.lesson.items.length) {
    session.itemIndex += 1;
    session.phase = "learn";
    renderItem();
  } else {
    startQuiz();
  }
}

/* ---------- Quiz ---------- */
function distractors(item, field, count) {
  const pool = [];
  if (isBasic()) {
    for (const it of basicPoolItems()) {
      if (it[field] !== item[field] && !pool.includes(it[field])) pool.push(it[field]);
    }
    if (pool.length >= count) return shuffle(pool).slice(0, count);
  }
  for (const l of LESSONS) for (const it of l.items) {
    if (it[field] !== item[field] && !pool.includes(it[field])) pool.push(it[field]);
  }
  return shuffle(pool).slice(0, count);
}
function startQuiz() {
  const types = ["meaning", "listen", "type"];
  const quizItems = isBasic() ? shuffle(session.lesson.items).slice(0, 3) : session.lesson.items;
  session.quiz = quizItems.map((item, i) => ({ item, type: types[i % types.length] }));
  session.quizIndex = 0;
  session.score = 0;
  session.phase = "quiz";
  renderQuiz();
}
function renderQuiz() {
  const { lesson, quiz, quizIndex } = session;
  if (quizIndex >= quiz.length) { renderFinish(); return; }
  const q = quiz[quizIndex];
  const item = q.item;
  const head = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <h1>Lesson ${lesson.id} quiz</h1>
    <p class="muted">Question ${quizIndex + 1} of ${quiz.length} · Score: ${session.score}</p>
    ${stepsHtml("quiz")}`;
  let body = "";
  if (q.type === "meaning") {
    const opts = shuffle([item.en, ...distractors(item, "en", 3)]);
    body = `<h2>What does <span lang="nb">“${esc(item.no)}”</span> mean?</h2>
      <div class="options">${opts.map(o => `<button type="button" class="btn option" data-answer="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
  } else if (q.type === "listen") {
    const opts = shuffle([item.no, ...distractors(item, "no", 3)]);
    body = `<h2>Listen, then choose the word</h2>
      <div class="btnrow"><button class="btn blue" id="listenBtn" type="button">🔊 Listen</button></div>
      <p class="muted" id="listenHint">No Norwegian voice? The pronunciation will show here.</p>
      <div class="options">${opts.map(o => `<button type="button" class="btn option" data-answer="${esc(o)}" lang="nb">${esc(o)}</button>`).join("")}</div>`;
  } else {
    body = `<h2>Type the Norwegian word for: ${esc(item.en)}</h2>
      <p class="muted">Tip: æ ø å are real letters. On PC keyboard: <span class="kbd">æ</span> <span class="kbd">ø</span> <span class="kbd">å</span> keys, or copy from here: æ ø å Æ Ø Å</p>
      <form id="typeForm">
        <input class="typeinput" id="typeInput" type="text" autocomplete="off" autocapitalize="none" lang="nb" aria-label="Type the Norwegian word">
        <div class="btnrow"><button class="btn primary" type="submit">Check</button></div>
      </form>`;
  }
  $app.innerHTML = `${head}<section class="card">${body}<div id="feedback"></div></section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  const listenBtn = document.getElementById("listenBtn");
  if (listenBtn) {
    const play = () => {
      const ok = speak(item.no, item.pron);
      if (!ok) document.getElementById("listenHint").textContent = "Say it like: " + item.pron;
    };
    listenBtn.addEventListener("click", play);
    play();
  }
  $app.querySelectorAll("[data-answer]").forEach(btn => {
    btn.addEventListener("click", () => {
      const correctText = q.type === "meaning" ? item.en : item.no;
      const ok = btn.dataset.answer === correctText;
      $app.querySelectorAll("[data-answer]").forEach(b => {
        b.disabled = true;
        if (b.dataset.answer === correctText) b.classList.add("correct");
        else if (b === btn) b.classList.add("wrong");
      });
      answerQuiz(ok, item);
    });
  });
  const form = document.getElementById("typeForm");
  if (form) {
    document.getElementById("typeInput").focus();
    form.addEventListener("submit", e => {
      e.preventDefault();
      const norm = s => s.trim().toLowerCase().replace(/[.!?]/g, "").replace(/[–—-]/g, " ").replace(/\s+/g, " ");
      const given = norm(document.getElementById("typeInput").value);
      const want = norm(item.no);
      const ok = given === want;
      let hint = "";
      if (!ok) {
        const folded = want.replace(/æ/g, "a").replace(/ø/g, "o").replace(/å/g, "a");
        if (given === folded && /[æøå]/.test(want)) hint = " So close! Use æ / ø / å, not a / o.";
      }
      answerQuiz(ok, item, hint);
    });
  }
  window.scrollTo({ top: 0 });
}
function answerQuiz(ok, item, hint) {
  if (ok) session.score += 1;
  markWord(item.no, ok ? "known" : "weak");
  const fb = document.getElementById("feedback");
  fb.innerHTML = `<p class="feedback ${ok ? "ok" : "bad"}">${ok ? "✓ Correct! Bra!" : `✗ Not quite. Answer: <span lang="nb">${esc(item.no)}</span> (${esc(item.pron)}) = ${esc(item.en)}.${esc(hint || "")}`}</p>
    <div class="btnrow"><button class="btn primary" id="quizNext" type="button">${session.quizIndex + 1 < session.quiz.length ? "Next question →" : "Finish lesson →"}</button></div>`;
  document.getElementById("quizNext").focus();
  document.getElementById("quizNext").addEventListener("click", () => {
    session.quizIndex += 1;
    renderQuiz();
  });
}
function renderFinish() {
  const { lesson, score, quiz } = session;
  const prev = state.completed[lesson.id];
  const firstTime = !prev;
  state.completed[lesson.id] = {
    score: Math.max(score, prev ? prev.score : 0),
    total: quiz.length,
    date: today()
  };
  markStudyDay();
  saveState();
  addXP(firstTime ? 30 + score * 2 : 5, firstTime ? "Lesson " + lesson.id + " complete" : "Lesson repeated");
  const nextId = isBasic() ? nextBasicLessonId() : nextLessonId();
  $app.innerHTML = `
    <section class="hero2">
      <div class="herotext">
      <h1>Lesson ${lesson.id} done!</h1>
      <p>Quiz score: <strong>${score} / ${quiz.length}</strong>. ${score === quiz.length ? "Perfect — veldig bra!" : "Good work. Weak words will come back in Review."}</p>
      <p>Progress saved in this browser.</p>
      <div class="btnrow">
        ${nextId ? `<button class="btn primary" id="nextLessonBtn" type="button">Next: Lesson ${nextId} →</button>` : ""}
        <button class="btn" id="homeBtn" type="button">Home</button>
        <button class="btn" id="reviewBtn" type="button">Review weak words (${weakWords().length})</button>
      </div>
      </div>
      ${artMascot("viking", "proud", "heromascot")}
    </section>
    <section class="card"><h2>Words in this lesson</h2>
      ${lesson.items.map(it => `<p><strong lang="nb">${esc(it.no)}</strong> <span class="muted">(${esc(it.pron)})</span> — ${esc(it.en)}</p>`).join("")}
    </section>`;
  if (nextId) document.getElementById("nextLessonBtn").addEventListener("click", () => startLesson(nextId));
  document.getElementById("homeBtn").addEventListener("click", () => go("home"));
  document.getElementById("reviewBtn").addEventListener("click", () => go("review"));
  window.scrollTo({ top: 0 });
}

/* ---------- Flashcards ---------- */
let flash = null;
function renderFlashcards() {
  const items = learnedItems();
  if (!items.length) {
    $app.innerHTML = `${homeBackHtml()}<section class="card"><h1>Flashcards</h1>
      <p>No words yet. Finish Lesson 1 first, then your words appear here.</p>
      <div class="btnrow"><button class="btn primary" id="goLesson" type="button">Start Lesson 1</button></div></section>`;
    wireHomeBack();
    document.getElementById("goLesson").addEventListener("click", () => startLesson(1));
    return;
  }
  if (!flash || flash.done) flash = { items: shuffle(items), index: 0, flipped: false, done: false };
  const item = flash.items[flash.index];
  $app.innerHTML = `
    ${homeBackHtml()}
    <h1>Flashcards</h1>
    <p class="muted">Card ${flash.index + 1} of ${flash.items.length}. Tap the card or press <span class="kbd">Space</span> to flip.</p>
    <section class="card flashcard" id="flashCard" role="button" tabindex="0" aria-label="Flashcard. Activate to flip.">
      ${flash.flipped
        ? `<div><div class="meaning">${esc(item.en)}</div><div class="pron">Say: ${esc(item.pron)}</div>
           <div class="example"><div class="no" lang="nb">${esc(item.example)}</div><div class="muted">${esc(item.exampleEn)}</div></div></div>`
        : `<div>${artIcon(item, "bigicon")}<div class="bigword" lang="nb">${esc(item.no)}</div><p class="muted">What does it mean? Tap to see.</p></div>`}
    </section>
    <div class="btnrow">
      <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
      <button class="btn" id="handBtn" type="button">✎ Handwritten cards</button>
      <button class="btn good" id="knowBtn" type="button">✓ I know it</button>
      <button class="btn" id="stillBtn" type="button">↻ Still learning</button>
    </div>`;
  wireHomeBack();
  const flip = () => { flash.flipped = !flash.flipped; renderFlashcards(); };
  document.getElementById("flashCard").addEventListener("click", flip);
  document.getElementById("flashCard").addEventListener("keydown", e => {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
  });
  document.getElementById("listenBtn").addEventListener("click", () => speak(item.no, item.pron));
  const handBtn = document.getElementById("handBtn");
  if (handBtn) handBtn.addEventListener("click", () => go("handflash"));
  const advance = result => {
    markWord(item.no, result);
    markStudyDay();
    flash.index += 1;
    flash.flipped = false;
    if (flash.index >= flash.items.length) {
      flash.done = true;
      $app.innerHTML = `<section class="card"><h1>Flashcards done ✓</h1>
        <p>Words you marked “Still learning” are in Review.</p>
        <div class="btnrow"><button class="btn primary" id="againBtn" type="button">Again</button>
        <button class="btn" id="homeBtn" type="button">Home</button></div></section>`;
      document.getElementById("againBtn").addEventListener("click", renderFlashcards);
      document.getElementById("homeBtn").addEventListener("click", () => go("home"));
    } else renderFlashcards();
  };
  document.getElementById("knowBtn").addEventListener("click", () => advance("known"));
  document.getElementById("stillBtn").addEventListener("click", () => advance("weak"));
}

/* ---------- Weak-word review ---------- */
let review = null;
function findItem(no) {
  for (const l of LESSONS) for (const it of l.items) if (wordKey(it.no) === wordKey(no)) return it;
  return PHRASES.find(p => wordKey(p.no) === wordKey(no)) || null;
}
function renderReview() {
  const due = reviewWords().map(w => findItem(w.no)).filter(Boolean);
  if (!due.length) {
    review = null;
    $app.innerHTML = `<section class="card"><h1>Review</h1>
      <p>No weak words right now. 🎉 Words you miss in quizzes, or mark “Try again”, come back here.</p>
      <div class="btnrow"><button class="btn primary" id="homeBtn" type="button">Home</button></div></section>`;
    document.getElementById("homeBtn").addEventListener("click", () => go("home"));
    return;
  }
  if (!review || review.done) review = { items: due, index: 0, done: false };
  if (review.index >= review.items.length) {
    review.done = true;
    $app.innerHTML = `<section class="card"><h1>Review done ✓</h1>
      <p>${weakWords().length} weak word(s) left. They will come back again — that is how memory grows.</p>
      <div class="btnrow"><button class="btn primary" id="homeBtn" type="button">Home</button></div></section>`;
    document.getElementById("homeBtn").addEventListener("click", () => go("home"));
    return;
  }
  const item = review.items[review.index];
  $app.innerHTML = `
    ${homeBackHtml()}
    <h1>Review weak words</h1>
    <p class="muted">Word ${review.index + 1} of ${review.items.length}</p>
    <section class="card">
      <h2>Write in Norwegian: ${esc(item.en)}</h2>
      <p>Write it with <span data-write-with>${ww()}</span> (or mouse), then show the answer and check yourself honestly.</p>
      <div id="canvasSlot"></div>
      <div id="answerSlot"></div>
      <div class="btnrow" id="reviewBtns"><button class="btn blue" id="showBtn" type="button">Show answer</button></div>
    </section>`;
  wireHomeBack();
  const pad = makeCanvas("");
  document.getElementById("canvasSlot").appendChild(pad.el);
  document.getElementById("showBtn").addEventListener("click", () => {
    pad.setGuide(item.no);
    document.getElementById("answerSlot").innerHTML =
      `<div class="example"><div class="no" lang="nb">${esc(item.no)}</div><div class="muted">Say: ${esc(item.pron)} · ${esc(item.en)}</div></div>`;
    document.getElementById("reviewBtns").innerHTML = `
      <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
      <button class="btn good" id="gotBtn" type="button">✓ I got it</button>
      <button class="btn" id="againBtn" type="button">↻ Still weak</button>`;
    document.getElementById("listenBtn").addEventListener("click", () => speak(item.no, item.pron));
    const advance = result => {
      markWord(item.no, result);
      markStudyDay();
      review.index += 1;
      renderReview();
    };
    document.getElementById("gotBtn").addEventListener("click", () => advance("known"));
    document.getElementById("againBtn").addEventListener("click", () => advance("weak"));
  });
}

/* ---------- Phrasebook ---------- */
function renderPhrasebook() {
  $app.innerHTML = `
    ${homeBackHtml()}
    <h1>My phrasebook</h1>
    <p class="muted">Your 7 most useful phrases. Listen, trace, and write each one until it is easy.</p>
    ${PHRASES.map((p, i) => `
      <section class="card phrase">
        <div>
          <div class="no" lang="nb">${esc(p.no)}</div>
          <div class="pron">Say: ${esc(p.pron)}</div>
          <div>${esc(p.en)}</div>
        </div>
        <div class="btnrow">
          <button class="btn blue" type="button" data-listen="${i}">🔊 Listen</button>
          <button class="btn primary" type="button" data-practice="${i}">✎ Practice</button>
        </div>
      </section>`).join("")}`;
  wireHomeBack();
  $app.querySelectorAll("[data-listen]").forEach(b =>
    b.addEventListener("click", () => speak(PHRASES[Number(b.dataset.listen)].no, PHRASES[Number(b.dataset.listen)].pron)));
  $app.querySelectorAll("[data-practice]").forEach(b =>
    b.addEventListener("click", () => renderPhrasePractice(PHRASES[Number(b.dataset.practice)], "trace")));
}
function renderPhrasePractice(item, phase) {
  currentView = "phrasebook";
  setActiveNav();
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Phrasebook</button>
    <h1>${phase === "trace" ? "Trace the phrase" : "Write from memory"}</h1>
    <section class="card">
      ${phase === "trace"
        ? `<p>Trace over the faint words. Say it out loud: <strong>${esc(item.pron)}</strong></p>`
        : `<p>English: <strong>${esc(item.en)}</strong>. Write the Norwegian phrase. No peeking!</p>`}
      <div id="canvasSlot"></div>
      <div id="answerSlot"></div>
      <div class="btnrow" id="phraseBtns">
        <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
        ${phase === "trace"
          ? `<button class="btn primary" id="nextBtn" type="button">Write from memory →</button>`
          : `<button class="btn primary" id="showBtn" type="button">Show answer</button>`}
      </div>
    </section>`;
  const pad = makeCanvas(phase === "trace" ? item.no : "");
  document.getElementById("canvasSlot").appendChild(pad.el);
  document.getElementById("backBtn").addEventListener("click", () => go("phrasebook"));
  document.getElementById("listenBtn").addEventListener("click", () => speak(item.no, item.pron));
  if (phase === "trace") {
    document.getElementById("nextBtn").addEventListener("click", () => renderPhrasePractice(item, "write"));
  } else {
    document.getElementById("showBtn").addEventListener("click", () => {
      pad.setGuide(item.no);
      document.getElementById("answerSlot").innerHTML =
        `<div class="example"><div class="no" lang="nb">${esc(item.no)}</div><div class="muted">Say: ${esc(item.pron)} · ${esc(item.en)}</div></div>`;
      document.getElementById("phraseBtns").innerHTML = `
        <button class="btn good" id="gotBtn" type="button">✓ I got it</button>
        <button class="btn" id="againBtn" type="button">↻ Try again later</button>
        <button class="btn" id="backBtn2" type="button">Phrasebook</button>`;
      const done = result => { markWord(item.no, result); markStudyDay(); go("phrasebook"); };
      document.getElementById("gotBtn").addEventListener("click", () => done("known"));
      document.getElementById("againBtn").addEventListener("click", () => done("weak"));
      document.getElementById("backBtn2").addEventListener("click", () => go("phrasebook"));
    });
  }
  window.scrollTo({ top: 0 });
}


/* ---------- Explore: dynamic pictures + Picture History (v8 local) ----------
   Basic mode: very basic A1 picture pool, date-seeded daily set,
   "Show different items" shuffle avoiding immediate repeats, category
   chips, New badges. Full mode: fuller pictured pool. City/house scenes
   stay as their own tab (Later in spirit, still reachable). Every
   viewed/listened/written picture is recorded in Picture History
   (persisted, export/import, reset clears). XP only first view/day. */
let explorePlace = "city";
let exploreTab = "pictures"; // pictures | history | scenes
let exploreCategory = "all";
let exploreShuffle = 0;
let exploreShown = [];       // current dynamic set (item objects)
let exploreSelected = null;  // selected picture item
let historyCategory = "all";
let historyQuery = "";
let historyLimit = 30;       // lazy render: show more on tap (v9 local)
let exploreSceneShuffle = 0;
let exploreSceneShown = [];  // current dynamic scene hotspots (v9 local)
let exploreShownKey = "";    // mode+date+category the shown set belongs to
/* v10 audit: clear per-session queues so mode switch / import / reset
   never resurrect stale Full-mode words or old choices in Basic. */
function resetTransientState() {
  exploreShown = []; exploreSelected = null; exploreShownKey = "";
  exploreShuffle = 0; exploreSceneShuffle = 0; exploreSceneShown = [];
  historyQuery = ""; historyLimit = 30;
  flash = null; review = null; session = null; sheetState = null;
  diaryState = null; weakState = null; todayState = null;
  storyState = null; grammarState = null;
  calendarCursor = null; calendarSelected = "";
}
function explorePoolItems() {
  const B = basicData();
  const seen = new Set(); const out = [];
  const push = (it, category) => {
    if (!it || !it.no || !it.en) return;
    const k = wordKey(it.no);
    if (seen.has(k)) return;
    const item = { no: it.no, pron: it.pron || "", en: it.en,
      example: it.example || "", exampleEn: it.exampleEn || "",
      category: category || (B ? B.exploreCategoryFor(it) : "all") };
    if (!window.ART || !ART.iconFor(item)) return; // pictures only
    seen.add(k); out.push(item);
  };
  if (B && B.exploreCategoryItems) {
    for (const [cat, items] of Object.entries(B.exploreCategoryItems)) {
      items.forEach(it => push(it, cat));
    }
  }
  if (isBasic()) {
    basicPoolItems().forEach(it => push(it));
    if (B) {
      [...(B.colourWords || []), ...(B.dayPartWords || []), ...(B.bodyWords || [])]
        .forEach(it => push(it));
    }
  } else {
    allItems().forEach(it => push(it));
  }
  return out;
}
function exploreFilteredPool() {
  const pool = explorePoolItems();
  return exploreCategory === "all" ? pool
    : pool.filter(it => it.category === exploreCategory);
}
function exploreRefreshSet(avoidCurrent) {
  const B = basicData();
  const pool = exploreFilteredPool();
  const count = pool.length >= 12 ? 6 : Math.min(4, pool.length);
  const seed = today() + "-" + exploreCategory + "-" + (isBasic() ? "basic" : "full") +
    "-" + exploreShuffle;
  exploreShown = B.explorePick(pool, seed, count,
    avoidCurrent ? exploreShown.map(it => it.no) : []);
  exploreShownKey = today() + "-" + exploreCategory + "-" + (isBasic() ? "basic" : "full");
  return exploreShown;
}
function recordPicture(item, action) {
  const B = basicData();
  if (!B || !B.recordPictureHistory || !item) return false;
  const res = B.recordPictureHistory(state.pictureHistory, item, action,
    new Date().toISOString(), today());
  state.pictureHistory = res.history;
  markStudyDay(); saveState();
  return res.xpEligible;
}
function exploreTabsHtml() {
  const histCount = Object.keys(state.pictureHistory || {}).length;
  const tab = (id, label) => `<button type="button" class="btn ${exploreTab === id ? "primary" : ""}"
    data-explore-tab="${id}" aria-pressed="${exploreTab === id}">${label}</button>`;
  return `<div class="btnrow" role="group" aria-label="Explore tabs">
    ${tab("pictures", "🖼 Pictures")}
    ${tab("history", `↻ Picture History${histCount ? " (" + histCount + ")" : ""}`)}
    ${tab("scenes", "🎬 Dynamic scenes")}
  </div>`;
}
function wireExploreTabs() {
  $app.querySelectorAll("[data-explore-tab]").forEach(b =>
    b.addEventListener("click", () => { exploreTab = b.dataset.exploreTab; renderExplore(); }));
}
function renderExplore() {
  if (exploreTab === "history") { renderPictureHistory(); return; }
  if (exploreTab === "scenes") { renderExploreScenes(); return; }
  const B = basicData();
  const wantKey = today() + "-" + exploreCategory + "-" + (isBasic() ? "basic" : "full");
  if (!exploreShown.length || exploreShownKey !== wantKey) { exploreSelected = null; exploreRefreshSet(false); }
  const cats = B.exploreCategories || [{ id: "all", label: "All" }];
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <h1>Explore Pictures</h1>
    <p class="muted">Different basic pictures every day. Tap a picture, listen slow, then write it with <span data-write-with>${ww()}</span>.</p>
    ${exploreTabsHtml()}
    <div class="btnrow" role="group" aria-label="Picture category">
      ${cats.map(c => `<button type="button" class="btn ${exploreCategory === c.id ? "primary" : ""}"
        data-explore-cat="${c.id}" aria-pressed="${exploreCategory === c.id}">${esc(c.label)}</button>`).join("")}
    </div>
    <div class="btnrow">
      <button type="button" class="btn blue" id="exploreShuffleBtn">🔀 Show different items</button>
      <span class="muted">Today's set changes every day. Shuffle for more.</span>
    </div>
    <section class="grid cols3 exploregrid">
      ${exploreShown.map(it => {
        const seen = (state.pictureHistory || {})[wordKey(it.no)];
        return `<button type="button" class="navcard explorecard" data-explore-item="${esc(it.no)}"
          aria-label="${esc(it.no)} — ${esc(it.en)}${seen ? ", seen " + seen.seenCount + " time(s)" : ", new"}">
          ${seen ? "" : `<span class="newbadge">New</span>`}
          ${artIcon(it, "exploreicon")}
          <span><strong lang="nb">${esc(it.no)}</strong><small>${esc(it.en)}${seen ? " · seen " + seen.seenCount + "×" : ""}</small></span>
        </button>`;
      }).join("")}
    </section>
    <div id="exploreDetail">${exploreSelected ? "" : `<p class="muted">Tap a picture to learn it.</p>`}</div>`;
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  wireExploreTabs();
  $app.querySelectorAll("[data-explore-cat]").forEach(b =>
    b.addEventListener("click", () => {
      exploreCategory = b.dataset.exploreCat;
      exploreShuffle = 0; exploreSelected = null;
      exploreRefreshSet(false);
      renderExplore();
    }));
  document.getElementById("exploreShuffleBtn").addEventListener("click", () => {
    exploreShuffle += 1;
    exploreSelected = null;
    exploreRefreshSet(true); // avoid immediate repeats where possible
    renderExplore();
  });
  $app.querySelectorAll("[data-explore-item]").forEach(b =>
    b.addEventListener("click", () => {
      const item = exploreShown.find(it => it.no === b.dataset.exploreItem);
      if (item) openExploreItem(item);
    }));
  if (exploreSelected) renderExploreDetail(exploreSelected);
  window.scrollTo({ top: 0 });
}
function openExploreItem(item) {
  exploreSelected = item;
  const xp = recordPicture(item, "view");
  if (xp) addXP(2, "Explore picture: " + item.no);
  renderExplore();
  const detail = document.getElementById("exploreDetail");
  if (detail) detail.scrollIntoView({ block: "nearest" });
}
function renderExploreDetail(item) {
  const slot = document.getElementById("exploreDetail");
  if (!slot) return;
  const hist = (state.pictureHistory || {})[wordKey(item.no)] || {};
  slot.innerHTML = `
    <section class="card">
      <div class="learncard">${artIcon(item, "bigicon")}
        <div><div class="bigword" lang="nb">${esc(item.no)}</div>
        <div class="pron">Say: ${esc(item.pron)}</div><div class="meaning">${esc(item.en)}</div>
        ${item.example ? `<div class="example"><div class="no" lang="nb">${esc(item.example)}</div>
          <div class="muted">${esc(item.exampleEn)}</div></div>` : ""}
        <p class="muted">Seen ${hist.seenCount || 0}× · listened ${hist.listenCount || 0}× · written ${hist.writtenCount || 0}×</p>
        <div class="btnrow" id="exploreDetailBtns">
          ${listenPairHtml()}
          <button type="button" class="btn primary" id="exploreWriteBtn">✎ Write it</button>
        </div>
        <div id="exploreCanvas"></div></div>
      </div>
    </section>`;
  $app.querySelectorAll("#exploreDetail [data-listen-rate]").forEach(b =>
    b.addEventListener("click", () => {
      recordPicture(item, "listen");
      speak(item.no, item.pron, Number(b.dataset.listenRate));
    }));
  document.getElementById("exploreWriteBtn").addEventListener("click", () => {
    const cslot = document.getElementById("exploreCanvas");
    cslot.innerHTML = "";
    const pad = makeCanvas(item.no);
    cslot.appendChild(pad.el);
    const row = document.createElement("div");
    row.className = "btnrow";
    row.innerHTML = `<button type="button" class="btn good" id="exploreWroteBtn">✓ I wrote it</button>`;
    cslot.appendChild(row);
    let counted = false;
    document.getElementById("exploreWroteBtn").addEventListener("click", () => {
      if (counted) return;
      if (!pad.hasInk()) { toast("Write the word first, then tap I wrote it."); return; }
      counted = true;
      const hist = (state.pictureHistory || {})[wordKey(item.no)] || {};
      if (hist.writeDay !== today()) { recordPicture(item, "write"); countWritten(1); }
      toast("Bra! You wrote " + item.no + ". Saved in Picture History.");
      renderExploreDetail(item);
    });
    cslot.scrollIntoView({ block: "nearest" });
  });
}
function formatHistoryTime(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) +
    " " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
function renderPictureHistory() {
  const B = basicData();
  const cats = B.exploreCategories || [{ id: "all", label: "All" }];
  const listAll = B.pictureHistoryList(state.pictureHistory, historyCategory, historyQuery);
  const list = listAll.slice(0, historyLimit);
  const total = Object.keys(state.pictureHistory || {}).length;
  const stats = B.pictureHistoryStats ? B.pictureHistoryStats(state.pictureHistory)
    : { pictures: total, seen: 0, listened: 0, written: 0, favouriteCategory: null };
  const favLabel = stats.favouriteCategory
    ? (cats.find(c => c.id === stats.favouriteCategory) || {}).label || stats.favouriteCategory : "";
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <h1>Picture History</h1>
    <p class="muted">Pictures you viewed, listened to or wrote in Explore. Newest first. Tap one to learn it again.</p>
    ${exploreTabsHtml()}
    ${total ? `<section class="card historystats" aria-label="Picture history totals">
      <h2>Your picture learning</h2>
      <p><span class="pill">${stats.pictures} picture(s)</span>
      <span class="pill">👀 seen ${stats.seen}×</span>
      <span class="pill">🔊 listened ${stats.listened}×</span>
      <span class="pill">✎ written ${stats.written}×</span>
      ${favLabel ? `<span class="pill">★ favourite: ${esc(favLabel)}</span>` : ""}</p>
      <div class="btnrow"><button type="button" class="btn primary" id="historyWriteBtn">✎ Write my history words</button>
      <span class="muted">Recent and weak words first. Trace, write from memory, listen &amp; write.</span></div>
    </section>` : ""}
    <div class="btnrow" role="group" aria-label="History category">
      ${cats.map(c => `<button type="button" class="btn ${historyCategory === c.id ? "primary" : ""}"
        data-history-cat="${c.id}" aria-pressed="${historyCategory === c.id}">${esc(c.label)}</button>`).join("")}
    </div>
    <label class="muted" for="historySearch" style="display:block;margin-top:1rem">Search history:</label>
    <input class="typeinput" id="historySearch" type="search" value="${esc(historyQuery)}"
      placeholder="eple, apple, buss…" aria-label="Search picture history">
    ${total ? `<div class="btnrow"><button type="button" class="btn" id="historyClearBtn">Clear picture history</button></div>` : ""}
    <section class="historylist">
      ${list.length ? list.map(e => `
        <button type="button" class="historyitem" data-history-item="${esc(e.no)}"
          aria-label="Open ${esc(e.no)} — ${esc(e.en)}, seen ${e.seenCount} time(s)">
          ${artIcon(e, "historythumb")}
          <span class="historymain"><strong lang="nb">${esc(e.no)}</strong>
            <small>${esc(e.en)} · Say: ${esc(e.pron)} · ${esc(e.category)}</small>
            <small>Last seen ${esc(formatHistoryTime(e.lastSeen))} · seen ${e.seenCount}× · listened ${e.listenCount || 0}× · written ${e.writtenCount || 0}×</small></span>
        </button>`).join("")
        : `<p class="muted">${total ? "No pictures match. Try another search or category." :
            "No picture history yet. Open Explore Pictures and tap a picture."}</p>`}
    </section>
    ${listAll.length > list.length ? `<div class="btnrow"><button type="button" class="btn" id="historyMoreBtn">Show more (${list.length} of ${listAll.length})</button></div>` : ""}`;
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  wireExploreTabs();
  $app.querySelectorAll("[data-history-cat]").forEach(b =>
    b.addEventListener("click", () => { historyCategory = b.dataset.historyCat; historyLimit = 30; renderPictureHistory(); }));
  const historyWriteBtn = document.getElementById("historyWriteBtn");
  if (historyWriteBtn) historyWriteBtn.addEventListener("click", () => renderWorksheet("historywords", "explore"));
  const historyMoreBtn = document.getElementById("historyMoreBtn");
  if (historyMoreBtn) historyMoreBtn.addEventListener("click", () => { historyLimit += 30; renderPictureHistory(); });
  const search = document.getElementById("historySearch");
  search.addEventListener("input", () => {
    historyQuery = search.value;
    historyLimit = 30;
    const pos = search.selectionStart;
    renderPictureHistory();
    const again = document.getElementById("historySearch");
    again.focus();
    try { again.setSelectionRange(pos, pos); } catch (e) { /* noop */ }
  });
  const clearBtn = document.getElementById("historyClearBtn");
  if (clearBtn) clearBtn.addEventListener("click", () => {
    if (confirm("Clear all picture history? Seen counts will be deleted. This cannot be undone.")) {
      state.pictureHistory = {};
      saveState();
      toast("Picture history cleared.");
      renderPictureHistory();
    }
  });
  $app.querySelectorAll("[data-history-item]").forEach(b =>
    b.addEventListener("click", () => {
      const e = (state.pictureHistory || {})[wordKey(b.dataset.historyItem)];
      if (!e) return;
      const poolItem = explorePoolItems().find(it => wordKey(it.no) === wordKey(e.no));
      exploreTab = "pictures";
      openExploreItem(poolItem || { no: e.no, pron: e.pron, en: e.en,
        example: "", exampleEn: "", category: e.category });
    }));
  window.scrollTo({ top: 0 });
}
function renderExploreScenes() {
  const B = basicData();
  const scenes = (B && B.exploreScenes) || [];
  const scene = scenes.find(s => s.id === explorePlace) || scenes[0];
  if (!scene) { $app.innerHTML = '<section class="card"><h1>Explore</h1><p>Content loading…</p></section>'; return; }
  explorePlace = scene.id;
  const seed = today() + "-" + scene.id + "-" + (isBasic() ? "basic" : "full") +
    "-" + exploreSceneShuffle;
  if (!exploreSceneShown.length || exploreSceneShown[0].sceneId !== scene.id ||
      exploreSceneShown[0].seed !== seed) {
    exploreSceneShown = B.sceneHotspots(scene.id, seed, 8, [])
      .map(h => ({ ...h, sceneId: scene.id, seed }));
  }
  const hotspots = exploreSceneShown;
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <h1>Explore Scenes</h1>
    <p class="muted">Different places and words every day. Tap a glowing dot, listen slow,
    then trace it with <span data-write-with>${ww()}</span>. Everything is saved in Picture History.</p>
    ${exploreTabsHtml()}
    <div class="btnrow" role="group" aria-label="Choose scene">
      ${scenes.map(s => `<button type="button" class="btn ${explorePlace === s.id ? "primary" : ""}"
        data-place="${esc(s.id)}" aria-pressed="${explorePlace === s.id}">${esc(s.title.replace("Explore the ", ""))}</button>`).join("")}
    </div>
    <div class="btnrow">
      <button type="button" class="btn blue" id="sceneShuffleBtn">🔀 Show different items</button>
      <span class="muted">Today's scene changes every day. Shuffle moves the dots too.</span>
    </div>
    <section class="card">
      <h2>${esc(scene.title)}</h2>
      <div class="explorestage">
        ${artScene(scene.scene, "explorescene")}
        ${hotspots.map(h => {
          const seen = (state.pictureHistory || {})[wordKey(h.no)];
          return `<button type="button" class="hotspot ${seen ? "seen" : ""}" style="left:${h.x}%;top:${h.y}%"
            data-hotspot="${esc(h.no)}" aria-label="${esc(h.no)} — ${esc(h.en)}${seen ? ", seen " + seen.seenCount + " time(s)" : ", new"}"><span aria-hidden="true">${seen ? "✓" : "?"}</span></button>`;
        }).join("")}
      </div>
      <div id="hotspotDetail"><p class="muted">Tap a glowing dot in the picture.</p></div>
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  wireExploreTabs();
  $app.querySelectorAll("[data-place]").forEach(b => b.addEventListener("click", () => {
    explorePlace = b.dataset.place;
    exploreSceneShuffle = 0;
    exploreSceneShown = [];
    renderExploreScenes();
  }));
  document.getElementById("sceneShuffleBtn").addEventListener("click", () => {
    const avoid = exploreSceneShown.map(h => h.no);
    exploreSceneShuffle += 1;
    const nextSeed = today() + "-" + scene.id + "-" + (isBasic() ? "basic" : "full") +
      "-" + exploreSceneShuffle;
    exploreSceneShown = B.sceneHotspots(scene.id, nextSeed, 8, avoid)
      .map(h => ({ ...h, sceneId: scene.id, seed: nextSeed }));
    renderExploreScenes();
  });
  $app.querySelectorAll("[data-hotspot]").forEach(b => b.addEventListener("click", () => {
    const h = hotspots.find(x => x.no === b.dataset.hotspot);
    if (!h) return;
    state.exploreSeen[h.id] = true;
    const item = { no: h.no, pron: h.pron, en: h.en,
      example: h.example || "", exampleEn: h.exampleEn || "", category: scene.category };
    const xp = recordPicture(item, "view"); // history + XP first view/day only
    saveState();
    if (xp) addXP(2, "Explore scene: " + h.no);
    b.classList.add("seen");
    b.innerHTML = '<span aria-hidden="true">✓</span>';
    const hist = (state.pictureHistory || {})[wordKey(h.no)] || {};
    document.getElementById("hotspotDetail").innerHTML = `
      <div class="learncard">${artIcon(item, "bigicon")}
        <div><div class="bigword" lang="nb">${esc(h.no)}</div>
        <div class="pron">Say: ${esc(h.pron)}</div><div class="meaning">${esc(h.en)}</div>
        ${h.example ? `<div class="example"><div class="no" lang="nb">${esc(h.example)}</div>
          <div class="muted">${esc(h.exampleEn)}</div></div>` : ""}
        <p class="muted">Seen ${hist.seenCount || 0}× · listened ${hist.listenCount || 0}× · written ${hist.writtenCount || 0}×</p>
        <div class="btnrow">
          ${listenPairHtml()}
          <button type="button" class="btn primary" id="hsTrace">✎ Trace it</button>
        </div><div id="hsCanvas"></div></div>
      </div>`;
    $app.querySelectorAll("#hotspotDetail [data-listen-rate]").forEach(btn =>
      btn.addEventListener("click", () => {
        recordPicture(item, "listen");
        speak(h.no, h.pron, Number(btn.dataset.listenRate));
      }));
    document.getElementById("hsTrace").addEventListener("click", () => {
      const slot = document.getElementById("hsCanvas");
      slot.innerHTML = "";
      const pad = makeCanvas(h.no);
      slot.appendChild(pad.el);
      const row = document.createElement("div");
      row.className = "btnrow";
      row.innerHTML = `<button type="button" class="btn good" id="hsWroteBtn">✓ I wrote it</button>`;
      slot.appendChild(row);
      let counted = false;
      document.getElementById("hsWroteBtn").addEventListener("click", () => {
        if (counted) return;
        if (!pad.hasInk()) { toast("Write the word first, then tap I wrote it."); return; }
        counted = true;
        const histNow = (state.pictureHistory || {})[wordKey(item.no)] || {};
        if (histNow.writeDay !== today()) { recordPicture(item, "write"); countWritten(1); }
        toast("Bra! You wrote " + h.no + ". Saved in Picture History.");
      });
      slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }));
  window.scrollTo({ top: 0 });
}

/* ---------- Stories (v2) ---------- */
let storyState = null;
function renderStories() {
  const stories = window.CONTENT ? CONTENT.stories : [];
  $app.innerHTML = `${homeBackHtml()}<h1>Stories</h1>
    <p class="muted">Short real conversations. Tap a line to listen. Show English when you need help.</p>
    <section class="grid cols3 navcards">
      ${stories.map(st => `<button type="button" class="navcard" data-story="${esc(st.id)}">
        ${artScene(st.scene, "navscene")}
        <span><strong>${esc(st.title)}</strong><small>${esc(st.intro)}${state.storyDone[st.id] ? " ✓ Done" : ""}</small></span>
      </button>`).join("")}
    </section>`;
  wireHomeBack();
  $app.querySelectorAll("[data-story]").forEach(b => b.addEventListener("click", () => openStory(b.dataset.story)));
  window.scrollTo({ top: 0 });
}
function openStory(id) {
  const st = CONTENT.stories.find(x => x.id === id);
  if (!st) return;
  storyState = { story: st, showEn: false, qIndex: 0, score: 0, phase: "read" };
  renderStory();
}
function renderStory() {
  const { story: st, showEn, phase, qIndex, score } = storyState;
  if (phase === "quiz") {
    if (qIndex >= st.questions.length) {
      const first = !state.storyDone[st.id];
      state.storyDone[st.id] = { score, date: today() };
      markStudyDay(); saveState();
      if (first) addXP(15, "Story complete");
      $app.innerHTML = `<section class="card center">
        ${artMascot("cat", "proud", "dashmascot")}
        <h1>Story done!</h1><p>Score: <strong>${score} / ${st.questions.length}</strong></p>
        <div class="btnrow center"><button class="btn primary" id="againBtn" type="button">Read again</button>
        <button class="btn" id="storiesBtn" type="button">All stories</button></div></section>`;
      document.getElementById("againBtn").addEventListener("click", () => openStory(st.id));
      document.getElementById("storiesBtn").addEventListener("click", () => go("stories"));
      return;
    }
    const q = st.questions[qIndex];
    $app.innerHTML = `<button class="btn" id="backBtn" type="button">← Stories</button>
      <h1>${esc(st.title)} — questions</h1>
      <p class="muted">Question ${qIndex + 1} of ${st.questions.length} · Score ${score}</p>
      <section class="card"><h2>${esc(q.q)}</h2>
      <div class="options">${q.options.map(o => `<button type="button" class="btn option" data-answer="${esc(o)}">${esc(o)}</button>`).join("")}</div>
      <div id="feedback"></div></section>`;
    document.getElementById("backBtn").addEventListener("click", () => go("stories"));
    $app.querySelectorAll("[data-answer]").forEach(btn => btn.addEventListener("click", () => {
      const ok = btn.dataset.answer === q.answer;
      if (ok) storyState.score += 1;
      $app.querySelectorAll("[data-answer]").forEach(b => {
        b.disabled = true;
        if (b.dataset.answer === q.answer) b.classList.add("correct");
        else if (b === btn) b.classList.add("wrong");
      });
      document.getElementById("feedback").innerHTML = `<p class="feedback ${ok ? "ok" : "bad"}">${ok ? "✓ Correct!" : "✗ Answer: " + esc(q.answer)}</p>
        <div class="btnrow"><button class="btn primary" id="qNext" type="button">Next →</button></div>`;
      document.getElementById("qNext").addEventListener("click", () => { storyState.qIndex += 1; renderStory(); });
    }));
    return;
  }
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Stories</button>
    <h1>${esc(st.title)}</h1><p class="muted">${esc(st.intro)}</p>
    <div class="bannerart">${artScene(st.scene)}</div>
    <section class="card">
      <div class="btnrow">
        <button class="btn" id="toggleEn" type="button">${showEn ? "Hide English" : "Show English"}</button>
        <button class="btn blue" id="listenAll" type="button">🔊 Listen to all</button>
      </div>
      <div class="dialogue">
      ${st.lines.map((line, i) => `
        <div class="bubble-row ${i % 2 ? "right" : ""}">
          ${artMascot(line.who, "happy", "bubblemascot")}
          <button type="button" class="bubble" data-line="${i}" aria-label="Listen: ${esc(line.no)}">
            <small>${esc(line.name)}</small>
            <span lang="nb">${esc(line.no)}</span>
            <small class="pron">Say: ${esc(line.pron)}</small>
            ${showEn ? `<small>${esc(line.en)}</small>` : ""}
          </button>
        </div>`).join("")}
      </div>
      <div class="btnrow"><button class="btn primary" id="toQuiz" type="button">Answer questions →</button></div>
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("stories"));
  document.getElementById("toggleEn").addEventListener("click", () => { storyState.showEn = !storyState.showEn; renderStory(); });
  $app.querySelectorAll("[data-line]").forEach(b => b.addEventListener("click", () => {
    const line = st.lines[Number(b.dataset.line)];
    speak(line.no, line.pron);
  }));
  document.getElementById("listenAll").addEventListener("click", () => {
    let i = 0;
    const nextLine = () => {
      if (i >= st.lines.length) return;
      const line = st.lines[i++];
      if (!speak(line.no, line.pron)) return;
      const check = setInterval(() => {
        if (!speechSynthesis.speaking) { clearInterval(check); nextLine(); }
      }, 250);
    };
    nextLine();
  });
  document.getElementById("toQuiz").addEventListener("click", () => { storyState.phase = "quiz"; renderStory(); });
  window.scrollTo({ top: 0 });
}

/* ---------- Grammar (v2) ---------- */
let grammarState = null;
function renderGrammar() {
  const mods = window.CONTENT ? CONTENT.grammar : [];
  $app.innerHTML = `${homeBackHtml()}<h1>Grammar, visually</h1>
    <p class="muted">Small pictures, simple English, no hard grammar words.</p>
    <section class="grid cols2 navcards">
      ${mods.map(m => `<button type="button" class="navcard" data-grammar="${esc(m.id)}">
        ${artMascot(m.mascot, "thinking", "navmascot")}
        <span><strong>${esc(m.title)}</strong><small>${esc(m.intro)}${state.grammarDone[m.id] ? " ✓ Done" : ""}</small></span>
      </button>`).join("")}
    </section>`;
  wireHomeBack();
  $app.querySelectorAll("[data-grammar]").forEach(b => b.addEventListener("click", () => openGrammar(b.dataset.grammar)));
  window.scrollTo({ top: 0 });
}
function openGrammar(id) {
  const mod = CONTENT.grammar.find(x => x.id === id);
  if (!mod) return;
  grammarState = { mod, qIndex: 0, score: 0, phase: "learn" };
  renderGrammarModule();
}
function renderGrammarModule() {
  const { mod, phase, qIndex, score } = grammarState;
  if (phase === "quiz") {
    if (qIndex >= mod.quiz.length) {
      const first = !state.grammarDone[mod.id];
      state.grammarDone[mod.id] = { score, date: today() };
      markStudyDay(); saveState();
      if (first) addXP(15, "Grammar complete");
      $app.innerHTML = `<section class="card center">${artMascot(mod.mascot, "proud", "dashmascot")}
        <h1>Grammar done!</h1><p>Score: <strong>${score} / ${mod.quiz.length}</strong></p>
        <div class="btnrow center"><button class="btn primary" id="againBtn" type="button">Practise again</button>
        <button class="btn" id="grammarBtn" type="button">All grammar</button></div></section>`;
      document.getElementById("againBtn").addEventListener("click", () => openGrammar(mod.id));
      document.getElementById("grammarBtn").addEventListener("click", () => go("grammar"));
      return;
    }
    const q = mod.quiz[qIndex];
    $app.innerHTML = `<button class="btn" id="backBtn" type="button">← Grammar</button>
      <h1>${esc(mod.title)} — quiz</h1><p class="muted">Question ${qIndex + 1} of ${mod.quiz.length} · Score ${score}</p>
      <section class="card"><h2>${esc(q.q)}</h2>
      <div class="options">${q.options.map(o => `<button type="button" class="btn option" data-answer="${esc(o)}" lang="nb">${esc(o)}</button>`).join("")}</div>
      <div id="feedback"></div></section>`;
    document.getElementById("backBtn").addEventListener("click", () => go("grammar"));
    $app.querySelectorAll("[data-answer]").forEach(btn => btn.addEventListener("click", () => {
      const ok = btn.dataset.answer === q.answer;
      if (ok) grammarState.score += 1;
      $app.querySelectorAll("[data-answer]").forEach(b => {
        b.disabled = true;
        if (b.dataset.answer === q.answer) b.classList.add("correct");
        else if (b === btn) b.classList.add("wrong");
      });
      document.getElementById("feedback").innerHTML = `<p class="feedback ${ok ? "ok" : "bad"}">${ok ? "✓ Correct!" : "✗ Answer: " + esc(q.answer)} ${esc(q.why || "")}</p>
        <div class="btnrow"><button class="btn primary" id="qNext" type="button">Next →</button></div>`;
      document.getElementById("qNext").addEventListener("click", () => { grammarState.qIndex += 1; renderGrammarModule(); });
    }));
    return;
  }
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Grammar</button>
    <section class="card learncard">${artMascot(mod.mascot, "thinking", "bigmascot")}
      <div><h1>${esc(mod.title)}</h1><p>${esc(mod.intro)}</p>
      <ul class="points">${mod.points.map(pt => `<li>${esc(pt)}</li>`).join("")}</ul></div>
    </section>
    <section class="grid cols2">
      ${mod.examples.map((ex, i) => `<div class="card examplecard">
        <div class="no" lang="nb">${esc(ex.no)}</div>
        <div class="pron">Say: ${esc(ex.pron)}</div>
        <div>${esc(ex.en)}</div>
        <p class="muted">${esc(ex.note)}</p>
        <button type="button" class="btn blue" data-listen="${i}">🔊 Listen</button>
      </div>`).join("")}
    </section>
    <div class="btnrow"><button class="btn primary" id="toQuiz" type="button">Small quiz →</button></div>`;
  document.getElementById("backBtn").addEventListener("click", () => go("grammar"));
  $app.querySelectorAll("[data-listen]").forEach(b => b.addEventListener("click", () => {
    const ex = mod.examples[Number(b.dataset.listen)];
    speak(ex.no, ex.pron);
  }));
  document.getElementById("toQuiz").addEventListener("click", () => { grammarState.phase = "quiz"; renderGrammarModule(); });
  window.scrollTo({ top: 0 });
}


/* ---------- v3: Basic A1, S Pen Writing First ---------- */
function seededPick(arr, seedStr, n) {
  let h = 2166136261 >>> 0;
  const s = String(seedStr);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  const rng = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(n, copy.length));
}
function copyText(text, msg) {
  const done = () => toast(msg || "Copied. Paste it in the other app.");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else fallbackCopy(text, done);
}
function fallbackCopy(text, done) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); done(); }
  catch (e) { toast("Copy did not work here. Long-press the text to copy it."); }
  ta.remove();
}
function downloadText(filename, text, type) {
  const blob = new Blob([text], { type: type || "text/plain;charset=utf-8" });
  // WebView: share sheet / clipboard fallback; browser: normal download.
  shareOrDownloadFile(filename, blob, text);
}
/* ---------- v7 local: progress export / import (manual, no account) ---------- */
function progressExportObject() {
  return { app: "s-pen-norwegian", version: 11, exportedAt: new Date().toISOString(), state };
}
function exportProgress() {
  downloadText("s-pen-norwegian-progress-" + today() + ".json",
    JSON.stringify(progressExportObject(), null, 2), "application/json;charset=utf-8");
  toast("Progress file ready. Keep it safe — import it on your other device.");
}
function importProgressFile(file, statusEl) {
  const fail = msg => { if (statusEl) statusEl.textContent = "✗ " + msg; toast(msg); };
  if (!file) { fail("Choose a progress file first."); return; }
  if (file.size > 2 * 1024 * 1024) { fail("That file is too big to be a progress file."); return; }
  file.text().then(text => {
    let obj;
    try { obj = JSON.parse(text); }
    catch (e) { fail("That file is not valid JSON. Nothing was changed."); return; }
    const B = basicData();
    const check = B && B.validateProgressImport
      ? B.validateProgressImport(obj)
      : { ok: false, error: "Import check is missing. Nothing was changed." };
    if (!check.ok) { fail(check.error + " Nothing was changed."); return; }
    const s = check.summary;
    const ok = confirm(
      "Import this progress?\n\n" +
      "File: " + s.xp + " XP, " + s.lessons + " lesson(s) done, " + s.diaryEntries + " diary entr" + (s.diaryEntries === 1 ? "y" : "ies") +
      ", " + (s.pictures || 0) + " picture(s) in history" +
      (s.exportedAt ? "\nExported: " + s.exportedAt.slice(0, 10) : "") +
      "\n\nThis will REPLACE the progress on this device. This cannot be undone.");
    if (!ok) { if (statusEl) statusEl.textContent = "Import cancelled. Nothing was changed."; return; }
    state = normalizeState(obj.state);
    resetTransientState();
    checkBadges();
    saveState(); updateNavMode();
    toast("Progress imported. Velkommen tilbake, Sunil!");
    go("home");
  }).catch(() => fail("Could not read that file. Nothing was changed."));
}
function basicWordByNo(no) { return wordItemByNo(no); }
function modeToggleHtml() {
  return `<div class="modetoggle" role="group" aria-label="Choose Basic A1 or Full mode">
    <button type="button" class="btn ${isBasic() ? "primary" : ""}" id="modeBasicBtn" aria-pressed="${isBasic()}">Basic A1</button>
    <button type="button" class="btn ${!isBasic() ? "primary" : ""}" id="modeFullBtn" aria-pressed="${!isBasic()}">Full</button>
  </div>`;
}
function wireModeToggle() {
  const b = document.getElementById("modeBasicBtn");
  const f = document.getElementById("modeFullBtn");
  if (b) b.addEventListener("click", () => { if (!isBasic()) setMode("basic"); });
  if (f) f.addEventListener("click", () => { if (isBasic()) setMode("full"); });
}
function basicLessonBtn(l, nextId) {
  const isDone = Boolean(state.completed[l.id]);
  const unlocked = isUnlocked(l.id);
  const isNext = l.id === nextId;
  return `<button type="button" class="lessonbtn ${isDone ? "done" : ""} ${isNext ? "next" : ""} ${unlocked ? "" : "locked"}" data-lesson="${l.id}" ${unlocked ? "" : "disabled"} aria-label="Lesson ${l.id}: ${esc(l.title)}${isDone ? ", done" : unlocked ? "" : ", locked"}">
    <span class="n">${isDone ? "✓" : unlocked ? l.id : "🔒"}</span>
    <span><strong>Lesson ${l.id}: ${esc(l.title)}</strong><small>${esc(l.goal)}</small></span>
  </button>`;
}
function galaxySuggested() {
  const B = basicData();
  if (!B || !B.galaxyMissions || !B.galaxyMissions.length) return null;
  const day = dayIndex();
  return B.galaxyMissions[day % B.galaxyMissions.length];
}


/* v8 local: study calendar on Basic home. Dots come only from saved
   studyDays and diary entry dates — no fake streaks. Tap a day to see
   that day's diary entry, if there is one. */
let calendarCursor = null; // {year, month} month 0-11
let calendarSelected = "";
function studyCalendarHtml() {
  const B = basicData();
  if (!B || !B.studyCalendar) return "";
  const now = new Date();
  if (!calendarCursor) calendarCursor = { year: now.getFullYear(), month: now.getMonth() };
  if (!calendarSelected) calendarSelected = today();
  const cal = B.studyCalendar(calendarCursor.year, calendarCursor.month,
    state.studyDays, Object.keys(state.diary.entries || {}), today());
  const streak = streakDays();
  const entry = (state.diary.entries || {})[calendarSelected];
  const studied = state.studyDays.includes(calendarSelected);
  const blanks = Array.from({ length: cal.leadingBlanks },
    () => `<span class="calday blank" aria-hidden="true"></span>`).join("");
  const cells = cal.days.map(d => `
    <button type="button" class="calday ${d.today ? "today" : ""} ${d.date === calendarSelected ? "selected" : ""}"
      data-cal-day="${d.date}" aria-pressed="${d.date === calendarSelected}"
      aria-label="${d.day} ${esc(cal.monthName)}${d.today ? ", today" : ""}${d.study ? ", study day" : ""}${d.diary ? ", diary entry" : ""}">
      <span>${d.day}</span>
      <span class="caldots" aria-hidden="true">${d.study ? `<i class="dot study"></i>` : ""}${d.diary ? `<i class="dot diary"></i>` : ""}</span>
    </button>`).join("");
  return `<section class="card studycalendar" aria-label="Study calendar">
    <div class="calhead">
      <h2>📅 My study calendar</h2>
      <div class="btnrow" style="margin-top:0">
        <button type="button" class="btn tool" id="calPrevBtn" aria-label="Previous month">←</button>
        <strong lang="nb">${esc(cal.monthName)} ${cal.year}</strong>
        <button type="button" class="btn tool" id="calNextBtn" aria-label="Next month">→</button>
      </div>
    </div>
    <p class="muted"><span class="pill">${streak} day streak</span>
      <span class="pill">${cal.studyCount} study day(s) this month</span>
      <span class="pill">${cal.diaryCount} diary day(s)</span></p>
    <p class="muted callegend"><i class="dot study"></i> study day &nbsp; <i class="dot diary"></i> diary day &nbsp; ring = today. Tap a day to see it.</p>
    <div class="calgrid calweekdays" aria-hidden="true">${cal.weekdays.map(w => `<span lang="nb">${esc(w)}</span>`).join("")}</div>
    <div class="calgrid">${blanks}${cells}</div>
    <div class="caldetail" aria-live="polite">
      <h3 lang="nb">${esc(diaryDateInfo(calendarSelected).label)}</h3>
      ${entry
        ? entry.sentences.map(s => `<p lang="nb">${esc(s)}</p>`).join("")
        : `<p class="muted">No diary entry this day.${studied ? " You did study this day. Bra!" : ""}</p>`}
      ${entry && studied ? `<p class="muted">✓ Study day and diary day.</p>` : ""}
    </div>
  </section>`;
}
function wireStudyCalendar() {
  const prev = document.getElementById("calPrevBtn");
  const next = document.getElementById("calNextBtn");
  if (!prev || !next) return;
  const keepInView = () => {
    const el = document.querySelector(".studycalendar");
    if (el) el.scrollIntoView({ block: "start" });
  };
  const move = delta => {
    const d = new Date(calendarCursor.year, calendarCursor.month + delta, 1);
    calendarCursor = { year: d.getFullYear(), month: d.getMonth() };
    renderBasicHome();
    keepInView();
  };
  prev.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  $app.querySelectorAll("[data-cal-day]").forEach(b =>
    b.addEventListener("click", () => { calendarSelected = b.dataset.calDay; renderBasicHome(); keepInView(); }));
}

function renderBasicHome() {
  const B = basicData();
  const c = step0Counts();
  const s0done = step0Done();
  const nextId = nextBasicLessonId();
  const next = nextId ? LESSONS.find(l => l.id === nextId) : null;
  const a1done = a1CompletedCount();
  const pct = Math.round((a1done / 30) * 100);
  const lv = levelInfo();
  const streak = streakDays();
  const weak = weakWords().length;
  const todayDone = state.basicDailyDone === today();
  const mission = galaxySuggested();
  let primaryLabel, primaryAction;
  if (!s0done) {
    primaryLabel = step0Started() ? "▶ Continue Step 0 — letters & first words" : "▶ Start Here — Step 0";
    primaryAction = "step0";
  } else if (next) {
    primaryLabel = `▶ Continue: Lesson ${next.id} — ${next.title}`;
    primaryAction = "lesson";
  } else {
    primaryLabel = "▶ Today's Basic Writing";
    primaryAction = "todaywriting";
  }
  $app.innerHTML = `
    <section class="hero2 basichero">
      <div class="herotext">
        <p class="pill">Basic A1 · very basic first</p>
        <h1>Hei, Sunil. One word at a time.</h1>
        <p>You know nothing yet? Perfect. Start slow. <strong>Write with <span data-write-with>${ww()}</span></strong> in almost every step. Slow is good.</p>
        ${modeToggleHtml()}
        ${inputModeToggleHtml()}
        ${largerTextToggleHtml()}
        <div class="btnrow">
          <button class="btn primary bigprimary" id="primaryBtn" type="button">${esc(primaryLabel)}</button>
        </div>
        <p class="muted">Step 0: letters ${c.letters}/${c.lettersTotal} · numbers ${c.numbers}/${c.numbersTotal} · first phrases ${c.phrases}/${c.phrasesTotal}</p>
      </div>
      ${artMascot("fox", "happy", "heromascot")}
    </section>

    <section class="card dash">
      <div class="ringwrap" role="img" aria-label="A1 basics progress ${pct} percent">
        <svg viewBox="0 0 120 120" class="ring"><circle cx="60" cy="60" r="52" class="ringbg"/><circle cx="60" cy="60" r="52" class="ringfg" stroke-dasharray="${(pct / 100 * 326.7).toFixed(1)} 326.7"/></svg>
        <div class="ringtext"><strong>${pct}%</strong><small>A1 basics</small></div>
      </div>
      <div class="dashmain">
        <h2>Today's Basic Writing ${todayDone ? "✓ done" : ""}</h2>
        <p>Five minutes: write <strong>1 letter + 3 words</strong>, then 1 circle/connect game. With <span data-write-with>${ww()}</span>.</p>
        <p><span class="pill">Level ${lv.level}</span> <span class="pill">${lv.xp} XP</span>
           <span class="pill">${streak} day streak</span> <span class="pill">${a1done}/30 A1 lessons</span>
           ${weak ? `<span class="pill">${weak} weak word(s)</span>` : ""}</p>
        <div class="btnrow">
          <button class="btn blue" id="todayWriteBtn" type="button">${todayDone ? "Write again (practice)" : "✎ Start today's writing"}</button>
          ${weak ? `<button class="btn" data-goto="weakreview" type="button">✎ Weak-word writing review (${weak})</button>` : ""}
        </div>
      </div>
      ${artMascot("cat", "happy", "dashmascot")}
    </section>

    ${studyCalendarHtml()}

    <section class="grid cols3 navcards">
      <button type="button" class="navcard" id="step0Card">
        ${artMascot("bird", "happy", "navmascot")}
        <span><strong>Start Here — Step 0</strong><small>Letters A–Å, numbers, hei and takk. Trace and write.</small></span>
      </button>
      <button type="button" class="navcard" data-goto="writing">
        ${artMascot("fox", "happy", "navmascot")}
        <span><strong>✎ Writing School</strong><small>25 worksheets: letters, Æ Ø Å, family, animals, home rooms, work words, diary, weak-word + history-word review.</small></span>
      </button>
      <button type="button" class="navcard" data-goto="games">
        ${artMascot("viking", "happy", "navmascot")}
        <span><strong>Basic Games</strong><small>Match, listen, circle and connect. Only basic words.</small></span>
      </button>
      <button type="button" class="navcard" data-goto="explore">
        ${artMascot("bear", "wow", "navmascot")}
        <span><strong>🖼 Explore Pictures</strong><small>New basic pictures every day. Tap, listen, write. See your Picture History.</small></span>
      </button>
      <button type="button" class="navcard" data-goto="diary">
        ${artMascot("bear", "happy", "navmascot")}
        <span><strong>✎ My Basic Diary</strong><small>Write your day in 3 small sentences.${state.diary.entries[today()] ? " ✓ done today" : ""}</small></span>
      </button>
      <button type="button" class="navcard" data-goto="weakreview">
        ${artMascot("viking", "happy", "navmascot")}
        <span><strong>↻ Weak-word Writing Review</strong><small>${weak ? weak + " weak word(s) waiting. Trace, write, type to check." : "No weak words right now. Bra! Words you miss come back here."}</small></span>
      </button>
      <button type="button" class="navcard" data-goto="speak">
        ${artMascot("bird", "wow", "navmascot")}
        <span><strong>🎤 Speak Basic Phrases</strong><small>Listen slow, record your voice, compare. 8 small phrases, no score.</small></span>
      </button>
      <button type="button" class="navcard" data-goto="printsheet">
        ${artMascot("cat", "happy", "navmascot")}
        <span><strong>🖨 Printable Worksheet</strong><small>Today's basic words on paper. Trace lines, works offline.</small></span>
      </button>
    </section>

    ${mission ? `<section class="card galaxycard">
      <p class="pill">Galaxy AI Companion · optional fun</p>
      <h2>Today's phone mission: ${esc(mission.title)}</h2>
      <p>${esc(mission.sub)} Uses <strong>${esc(mission.feature)}</strong> on your S26 Ultra, then you write here with <span data-write-with>${ww()}</span>.</p>
      <p class="muted">Honest note: this web app cannot call Galaxy AI directly. You use the phone feature next to the app, then mark it done yourself.</p>
      <div class="btnrow">
        <button class="btn primary" id="galaxyTodayBtn" type="button">Open today's mission</button>
        <button class="btn" data-goto="galaxy" type="button">All Galaxy AI missions</button>
      </div>
    </section>` : ""}

    <section class="card">
      <h2>★ My writing badges</h2>
      <p class="muted">Small wins for writing. Earned only with real writing — no fake progress.
        Words written so far: <strong>${(state.writingStats && state.writingStats.wordsWritten) || 0}</strong> ·
        Diary entries: <strong>${Object.keys(state.diary.entries || {}).length}</strong></p>
      <div class="badges">${writingBadges().map(b => {
        const earned = state.badges.includes(b.id) || b.test();
        return `<span class="badgechip ${earned ? "earned" : ""}" title="${esc(b.sub || b.label)}">${earned ? "★" : "☆"} ${esc(b.label)}</span>`;
      }).join("")}</div>
    </section>

    <section class="card">
      <h2>Move my progress</h2>
      <p class="muted">Phone and PC do not sync by themselves. Download your progress file here,
        then import it on the other device. No account, no cloud — just your file.</p>
      <div class="btnrow">
        <button class="btn blue" id="exportProgressBtn" type="button">⬇ Download progress file</button>
        <label class="btn" for="importProgressInput">⬆ Import progress file</label>
        <input id="importProgressInput" type="file" accept=".json,application/json" hidden>
      </div>
      <p class="muted" id="importStatus" aria-live="polite"></p>
    </section>

    <section class="card">
      <h2>Basic lessons 1–12</h2>
      <p class="muted">Letters, greetings, numbers, food, shopping, bus and train. Each lesson: look, trace, copy, write, play, tiny quiz. Part 1 is only 4 words.</p>
      <div class="lessonmap">
        ${LESSONS.filter(l => l.id <= 12).map(l => basicLessonBtn(l, nextId)).join("")}
      </div>
      <details class="laterbox">
        <summary>More A1 lessons 13–30 (still basic, take your time)</summary>
        <div class="lessonmap" style="margin-top:.8rem">
          ${LESSONS.filter(l => l.id >= 13 && l.id <= 30).map(l => basicLessonBtn(l, nextId)).join("")}
        </div>
      </details>
      <details class="laterbox">
        <summary>Later — after A1 basics (not now)</summary>
        <p class="muted">These are here for later. You do not need them now. Finish basic A1 first, slow and happy.</p>
        <div class="lessonmap">
          ${LESSONS.filter(l => l.id >= 31).map(l => `
            <div class="lessonbtn locked" aria-label="Lesson ${l.id} locked in Basic mode">
              <span class="n">🔒</span>
              <span><strong>Lesson ${l.id}: ${esc(l.title)}</strong><small>Later — after A1 basics. Switch to Full mode only when you feel ready.</small></span>
            </div>`).join("")}
        </div>
        <div class="roadmap" aria-label="Roadmap">
          <div class="roadstep now"><strong>A1</strong><small>You are here<br>${a1done}/30 done</small></div>
          <div class="roadarrow">→</div>
          <div class="roadstep"><strong>A2</strong><small>Later<br>lessons 31–36</small></div>
          <div class="roadarrow">→</div>
          <div class="roadstep"><strong>B1</strong><small>Much later<br>coming next</small></div>
        </div>
        <div class="btnrow">
          <button class="btn" data-goto="explore" type="button">Explore pictures & scenes</button>
          <button class="btn" data-goto="stories" type="button">Stories (later)</button>
          <button class="btn" data-goto="grammar" type="button">Grammar (later)</button>
          <button class="btn" data-goto="phrasebook" type="button">Phrasebook</button>
          <button class="btn" data-goto="flashcards" type="button">Flashcards</button>
          <button class="btn" id="freedrawBtn" type="button">✎ Free draw</button>
        </div>
      </details>
      <div class="btnrow"><button class="btn" id="resetBtn" type="button">Reset progress</button></div>
    </section>`;
  wireModeToggle();
  wireInputModeToggle($app);
  wireLargerTextToggle($app);
  wireStudyCalendar();
  document.getElementById("primaryBtn").addEventListener("click", () => {
    if (primaryAction === "step0") go("step0");
    else if (primaryAction === "lesson") startLesson(next.id);
    else go("todaywriting");
  });
  document.getElementById("todayWriteBtn").addEventListener("click", () => go("todaywriting"));
  document.getElementById("step0Card").addEventListener("click", () => go("step0"));
  const gt = document.getElementById("galaxyTodayBtn");
  if (gt && mission) gt.addEventListener("click", () => renderGalaxyMission(mission.id));
  const fd = document.getElementById("freedrawBtn");
  if (fd) fd.addEventListener("click", () => go("freedraw"));
  const expBtn = document.getElementById("exportProgressBtn");
  if (expBtn) expBtn.addEventListener("click", exportProgress);
  const impInput = document.getElementById("importProgressInput");
  if (impInput) impInput.addEventListener("change", () => {
    importProgressFile(impInput.files && impInput.files[0],
      document.getElementById("importStatus"));
    impInput.value = "";
  });
  $app.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => go(b.dataset.goto)));
  $app.querySelectorAll("[data-lesson]").forEach(b => b.addEventListener("click", () => startLesson(Number(b.dataset.lesson))));
  document.getElementById("resetBtn").addEventListener("click", () => {
    if (confirm("Reset all progress? Lessons, XP, badges, Step 0, writing, diary entries and study days will be cleared. This cannot be undone.")) {
      const keepMode = state.mode, keepTheme = state.theme, keepInput = state.inputMode, keepLarger = state.largerText;
      state = freshState(keepTheme);
      state.mode = keepMode;
      state.inputMode = keepInput;
      state.largerText = keepLarger;
      resetTransientState();
      saveState(); updateNavMode();
      toast("Progress reset. Start again at Step 0.");
      go("home"); // onboardingSeen=false again -> welcome shows once more
    }
  });
}

/* ---------- Step 0: before Lesson 1, all writing ---------- */
function renderStep0() {
  const B = basicData();
  if (!B) { go("home"); return; }
  const c = step0Counts();
  const nextLetter = B.alphabet.findIndex(a => !state.step0.letters[a.upper]);
  const nextNumber = B.numbers.findIndex(n => !state.step0.numbers[n.n]);
  const nextPhrase = B.step0Phrases.findIndex((p, i) => !state.step0.phrases[i]);
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <section class="card" style="text-align:center">
      ${artMascot("bird", "happy", "dashmascot")}
      <h1>Start Here — Step 0</h1>
      <p class="meaning">Before Lesson 1. Only letters, numbers and first words.</p>
      <p class="muted">Trace with <span data-write-with>${ww()}</span>. Then write from memory. One at a time. Slow is good.</p>
      <p><span class="pill">Letters ${c.letters}/${c.lettersTotal}</span>
         <span class="pill">Numbers ${c.numbers}/${c.numbersTotal}</span>
         <span class="pill">First phrases ${c.phrases}/${c.phrasesTotal}</span></p>
      ${step0Done() ? `<p class="feedback ok">✓ Step 0 done! You can do Lesson 1 now, or write letters again any time.</p>
        <div class="btnrow" style="justify-content:center"><button class="btn primary" id="lesson1Btn" type="button">Start Lesson 1 →</button></div>` : ""}
    </section>
    <section class="card">
      <h2>1. Letters A–Å</h2>
      <p class="muted">Tap a letter. Trace big, trace small, write from memory.</p>
      <div class="lettergrid">
        ${B.alphabet.map((a, i) => `<button type="button" class="letterbtn ${state.step0.letters[a.upper] ? "done" : ""} ${i === nextLetter ? "next" : ""}" data-letter="${i}" aria-label="Letter ${a.upper} ${a.lower}${state.step0.letters[a.upper] ? ", done" : ""}">${state.step0.letters[a.upper] ? "✓ " : ""}${a.upper}${a.lower}</button>`).join("")}
      </div>
      ${nextLetter >= 0 ? `<div class="btnrow"><button class="btn primary" id="nextLetterBtn" type="button">✎ Write next letter: ${B.alphabet[nextLetter].upper}${B.alphabet[nextLetter].lower}</button></div>` : ""}
    </section>
    <section class="card">
      <h2>2. Numbers 0–10</h2>
      <div class="lettergrid">
        ${B.numbers.map((n, i) => `<button type="button" class="letterbtn ${state.step0.numbers[n.n] ? "done" : ""} ${i === nextNumber ? "next" : ""}" data-number="${i}" aria-label="Number ${n.n}, ${esc(n.no)}${state.step0.numbers[n.n] ? ", done" : ""}">${state.step0.numbers[n.n] ? "✓ " : ""}${n.n}</button>`).join("")}
      </div>
      ${nextNumber >= 0 ? `<div class="btnrow"><button class="btn primary" id="nextNumberBtn" type="button">✎ Write next number: ${B.numbers[nextNumber].n} — ${esc(B.numbers[nextNumber].no)}</button></div>` : ""}
    </section>
    <section class="card">
      <h2>3. Your first phrases</h2>
      <div class="lessonmap">
        ${B.step0Phrases.map((p, i) => `
          <button type="button" class="lessonbtn ${state.step0.phrases[i] ? "done" : ""} ${i === nextPhrase ? "next" : ""}" data-phrase="${i}">
            <span class="n">${state.step0.phrases[i] ? "✓" : i + 1}</span>
            <span><strong lang="nb">${esc(p.no)}</strong><small>${esc(p.en)} · say: ${esc(p.pron)}</small></span>
          </button>`).join("")}
      </div>
      <div class="btnrow"><button class="btn" id="lesson1Btn2" type="button">Go to Lesson 1 (you can come back here any time)</button></div>
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  $app.querySelectorAll("[data-letter]").forEach(b => b.addEventListener("click", () => renderStep0Letter(Number(b.dataset.letter), "big")));
  $app.querySelectorAll("[data-number]").forEach(b => b.addEventListener("click", () => renderStep0Number(Number(b.dataset.number), "trace")));
  $app.querySelectorAll("[data-phrase]").forEach(b => b.addEventListener("click", () => renderStep0Phrase(Number(b.dataset.phrase), "trace")));
  const nl = document.getElementById("nextLetterBtn");
  if (nl) nl.addEventListener("click", () => renderStep0Letter(nextLetter, "big"));
  const nn = document.getElementById("nextNumberBtn");
  if (nn) nn.addEventListener("click", () => renderStep0Number(nextNumber, "trace"));
  const l1 = document.getElementById("lesson1Btn");
  if (l1) l1.addEventListener("click", () => startLesson(1));
  document.getElementById("lesson1Btn2").addEventListener("click", () => startLesson(1));
  window.scrollTo({ top: 0 });
}
function step0Shell(title, sub, bodyHtml) {
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Step 0</button>
    <section class="card">
      <h1>${esc(title)}</h1>
      <p class="muted">${esc(sub)}</p>
      ${bodyHtml}
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("step0"));
  window.scrollTo({ top: 0 });
}
function renderStep0Letter(index, phase) {
  const B = basicData();
  const a = B.alphabet[index];
  if (!a) { go("step0"); return; }
  const phases = { big: "Trace the big letter", small: "Trace the small letter", memory: "Write from memory" };
  const guide = phase === "big" ? a.upper : phase === "small" ? a.lower : "";
  step0Shell(`Letter ${a.upper}${a.lower} — ${phases[phase]}`,
    `Say: ${a.pron}. Example: ${a.example} = ${a.exampleEn}. Write with ${ww()}.`,
    `<div class="bigword" style="text-align:center">${a.upper} ${a.lower}</div>
     <p style="text-align:center"><span lang="nb"><strong>${esc(a.example)}</strong></span> = ${esc(a.exampleEn)}</p>
     <div id="canvasSlot"></div>
     <div id="answerSlot"></div>
     <div class="btnrow" id="stepBtns">
       ${listenPairHtml()}
       ${phase !== "memory"
         ? `<button class="btn primary" id="nextBtn" type="button">${phase === "big" ? "Trace small letter →" : "Write from memory →"}</button>`
         : `<button class="btn blue" id="showBtn" type="button">Show answer</button>`}
     </div>
     <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip writing this time</button></p>`);
  const pad = makeCanvas(guide, { expected: a.upper + a.lower });
  document.getElementById("canvasSlot").appendChild(pad.el);
  wireListenPair(a.example, a.pron);
  const advance = () => {
    if (phase === "big") renderStep0Letter(index, "small");
    else if (phase === "small") renderStep0Letter(index, "memory");
    else go("step0");
  };
  const nextBtn = document.getElementById("nextBtn");
  if (nextBtn) nextBtn.addEventListener("click", advance);
  document.getElementById("skipBtn").addEventListener("click", advance);
  const showBtn = document.getElementById("showBtn");
  if (showBtn) showBtn.addEventListener("click", () => {
    pad.setGuide(a.upper + a.lower);
    document.getElementById("answerSlot").innerHTML =
      `<div class="example"><div class="no">${a.upper} ${a.lower}</div><div class="muted">Say: ${esc(a.pron)} · ${esc(a.example)} = ${esc(a.exampleEn)}</div></div>`;
    const btns = document.getElementById("stepBtns");
    btns.innerHTML = `
      <button class="btn good" id="gotBtn" type="button">✓ I got it</button>
      <button class="btn" id="againBtn" type="button">↻ Try again later</button>`;
    document.getElementById("gotBtn").addEventListener("click", () => {
      const first = !state.step0.letters[a.upper];
      state.step0.letters[a.upper] = today();
      markStudyDay(); saveState();
      if (first) addXP(2, "Letter " + a.upper + a.lower);
      const next = B.alphabet.findIndex(x => !state.step0.letters[x.upper]);
      if (next >= 0) renderStep0Letter(next, "big"); else go("step0");
    });
    document.getElementById("againBtn").addEventListener("click", () => go("step0"));
  });
}
function renderStep0Number(index, phase) {
  const B = basicData();
  const n = B.numbers[index];
  if (!n) { go("step0"); return; }
  step0Shell(`Number ${n.n} — ${phase === "trace" ? "Trace it" : "Write from memory"}`,
    `Norwegian: ${n.no}. Say: ${n.pron}. Means: ${n.en}. Write with ${ww()}.`,
    `<div class="bigword" style="text-align:center">${n.n} · <span lang="nb">${esc(n.no)}</span></div>
     <div id="canvasSlot"></div>
     <div id="answerSlot"></div>
     <div class="btnrow" id="stepBtns">
       ${listenPairHtml()}
       ${phase === "trace"
         ? `<button class="btn primary" id="nextBtn" type="button">Write from memory →</button>`
         : `<button class="btn blue" id="showBtn" type="button">Show answer</button>`}
     </div>
     <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip writing this time</button></p>`);
  const pad = makeCanvas(phase === "trace" ? `${n.n} ${n.no}` : "", { expected: n.no });
  document.getElementById("canvasSlot").appendChild(pad.el);
  wireListenPair(n.no, n.pron);
  const advance = () => phase === "trace" ? renderStep0Number(index, "memory") : go("step0");
  const nextBtn = document.getElementById("nextBtn");
  if (nextBtn) nextBtn.addEventListener("click", advance);
  document.getElementById("skipBtn").addEventListener("click", advance);
  const showBtn = document.getElementById("showBtn");
  if (showBtn) showBtn.addEventListener("click", () => {
    pad.setGuide(`${n.n} ${n.no}`);
    document.getElementById("answerSlot").innerHTML =
      `<div class="example"><div class="no">${n.n} · ${esc(n.no)}</div><div class="muted">Say: ${esc(n.pron)}</div></div>`;
    document.getElementById("stepBtns").innerHTML = `
      <button class="btn good" id="gotBtn" type="button">✓ I got it</button>
      <button class="btn" id="againBtn" type="button">↻ Try again later</button>`;
    document.getElementById("gotBtn").addEventListener("click", () => {
      const first = !state.step0.numbers[n.n];
      state.step0.numbers[n.n] = today();
      markStudyDay(); saveState();
      if (first) addXP(2, "Number " + n.n);
      const next = B.numbers.findIndex(x => !state.step0.numbers[x.n]);
      if (next >= 0) renderStep0Number(next, "trace"); else go("step0");
    });
    document.getElementById("againBtn").addEventListener("click", () => go("step0"));
  });
}
function renderStep0Phrase(index, phase) {
  const B = basicData();
  const p = B.step0Phrases[index];
  if (!p) { go("step0"); return; }
  step0Shell(`${phase === "trace" ? "Trace" : "Write from memory"}: ${p.no}`,
    `${p.en}. Say: ${p.pron}. Write with ${ww()}.`,
    `${phase === "trace" ? `<div class="bigword" lang="nb" style="text-align:center">${esc(p.no)}</div>` : `<p class="meaning" style="text-align:center">English: ${esc(p.en)}</p>`}
     <div id="canvasSlot"></div>
     <div id="answerSlot"></div>
     <div class="btnrow" id="stepBtns">
       ${listenPairHtml()}
       ${phase === "trace"
         ? `<button class="btn primary" id="nextBtn" type="button">Write from memory →</button>`
         : `<button class="btn blue" id="showBtn" type="button">Show answer</button>`}
     </div>
     <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip writing this time</button></p>`);
  const pad = makeCanvas(phase === "trace" ? p.no : "", { expected: p.no });
  document.getElementById("canvasSlot").appendChild(pad.el);
  wireListenPair(p.no, p.pron);
  const advance = () => phase === "trace" ? renderStep0Phrase(index, "memory") : go("step0");
  const nextBtn = document.getElementById("nextBtn");
  if (nextBtn) nextBtn.addEventListener("click", advance);
  document.getElementById("skipBtn").addEventListener("click", advance);
  const showBtn = document.getElementById("showBtn");
  if (showBtn) showBtn.addEventListener("click", () => {
    pad.setGuide(p.no);
    document.getElementById("answerSlot").innerHTML =
      `<div class="example"><div class="no" lang="nb">${esc(p.no)}</div><div class="muted">Say: ${esc(p.pron)} · ${esc(p.en)}</div></div>`;
    document.getElementById("stepBtns").innerHTML = `
      <button class="btn good" id="gotBtn" type="button">✓ I got it</button>
      <button class="btn" id="againBtn" type="button">↻ Try again later</button>`;
    document.getElementById("gotBtn").addEventListener("click", () => {
      const first = !state.step0.phrases[index];
      state.step0.phrases[index] = today();
      markWord(p.no, "known");
      markStudyDay(); saveState();
      if (first) addXP(3, "First phrase");
      const next = B.step0Phrases.findIndex((x, i) => !state.step0.phrases[i]);
      if (next >= 0) renderStep0Phrase(next, "trace"); else go("step0");
    });
    document.getElementById("againBtn").addEventListener("click", () => { markWord(p.no, "weak"); go("step0"); });
  });
}

/* ---------- S Pen Writing School ---------- */
function renderWritingSchool() {
  const B = basicData();
  const sheets = B ? B.worksheets : [];
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <section class="card" style="text-align:center">
      ${artMascot("fox", "happy", "dashmascot")}
      <h1>✎ Writing School</h1>
      <p class="meaning">Write a little every day. Slow is good.</p>
      <p class="muted">Write with <span data-write-with>${ww()}</span>. On PC, use the mouse. Honest check: you mark yourself.</p>
      ${inputModeToggleHtml()}
      ${largerTextToggleHtml()}
      <div class="btnrow" style="justify-content:center">
        <button class="btn primary" id="todayBtn" type="button">Today's Basic Writing</button>
        <button class="btn" id="step0Btn" type="button">Step 0 letters</button>
        <button class="btn" id="speakBtn" type="button">🎤 Speak basic phrases</button>
        <button class="btn" id="printBtn" type="button">🖨 Printable worksheet</button>
      </div>
    </section>
    <section class="grid cols3 navcards">
      ${sheets.map(w => `
        <button type="button" class="navcard" data-sheet="${w.id}">
          <span class="sheeticon" aria-hidden="true">${esc(w.icon)}</span>
          <span><strong>${esc(w.title)}</strong>
          <small>${esc(w.sub)}${state.writing.done[w.id] === today() ? " ✓ done today" : ""}${state.writing.counts[w.id] ? ` · practised ${state.writing.counts[w.id]} time(s)` : ""}</small></span>
        </button>`).join("")}
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  wireInputModeToggle($app);
  wireLargerTextToggle($app);
  document.getElementById("todayBtn").addEventListener("click", () => go("todaywriting"));
  document.getElementById("step0Btn").addEventListener("click", () => go("step0"));
  document.getElementById("speakBtn").addEventListener("click", () => go("speak"));
  document.getElementById("printBtn").addEventListener("click", () => go("printsheet"));
  $app.querySelectorAll("[data-sheet]").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.sheet === "handflash") go("handflash");
    else if (b.dataset.sheet === "diary") go("diary");
    else if (b.dataset.sheet === "weakreview") go("weakreview");
    else renderWorksheet(b.dataset.sheet);
  }));
  window.scrollTo({ top: 0 });
}
function worksheetQueue(kind) {
  const B = basicData();
  const pool = basicPoolItems().filter(it => it.no.split(/\s+/).length <= 2);
  if (kind === "letters") {
    return shuffle(B.alphabet).slice(0, 8).map(a => ({
      no: a.upper + a.lower, pron: a.pron, en: `the letter ${a.upper}${a.lower} — ${a.example} = ${a.exampleEn}`,
      guide: a.upper + " " + a.lower, mode: "trace", speakText: a.example
    }));
  }
  if (kind === "words") {
    return shuffle(pool).slice(0, 8).map(it => ({ ...it, guide: it.no, mode: "trace" }));
  }
  if (kind === "copy") {
    return shuffle(B.copySentences).slice(0, 6).map(s => ({ ...s, guide: "", mode: "copy" }));
  }
  if (kind === "memory") {
    return shuffle(pool).slice(0, 8).map(it => ({ ...it, guide: "", mode: "memory" }));
  }
  if (kind === "dictation") {
    return shuffle(pool).slice(0, 8).map(it => ({ ...it, guide: "", mode: "dictation" }));
  }
  if (kind === "missing") {
    return shuffle(pool.filter(it => it.no.replace(/\s/g, "").length >= 3)).slice(0, 6).map(it => {
      const words = it.no.split(/\s+/);
      let wi = 0;
      words.forEach((w, i) => { if (w.length > words[wi].length) wi = i; });
      const chars = words[wi].split("");
      const special = chars.map((c, i) => /[æøå]/i.test(c) ? i : -1).filter(i => i >= 0);
      const vowels = chars.map((c, i) => /[aeiouy]/i.test(c) && i > 0 ? i : -1).filter(i => i >= 0);
      const cands = special.length ? special : vowels.length ? vowels : chars.map((c, i) => i).slice(1);
      const bi = cands[Math.floor(Math.random() * cands.length)] || 0;
      const masked = words.map((w, i) => i === wi ? w.split("").map((c, j) => j === bi ? "_" : c).join("") : w).join(" ");
      return { ...it, guide: "", mode: "missing", masked, missingLetter: words[wi].charAt(bi) };
    });
  }
  if (kind === "personal") {
    const phrases = B.personalPhrases || [];
    return phrases.map((s, i) => i < 3
      ? { ...s, guide: s.no, mode: "trace" }
      : { ...s, guide: "", mode: "copy" });
  }
  if (kind === "daysnumbers") {
    const days = (B.days || []).map(d => ({ ...d, guide: d.no, mode: "trace" }));
    const picked = [...shuffle(B.numbersMore || []).slice(0, 4), ...shuffle(B.numbers || []).slice(0, 3)];
    const nums = picked.map((n, i) => ({
      no: n.no, pron: n.pron, en: n.n + " = " + n.en,
      guide: i % 3 === 0 ? n.no : "",
      mode: i % 3 === 0 ? "trace" : i % 3 === 1 ? "memory" : "dictation",
      speakText: n.no
    }));
    return [...days, ...nums];
  }
  if (kind === "foodhome") {
    const byNo = {};
    basicPoolItems().forEach(it => { byNo[it.no.toLowerCase()] = it; });
    const words = (B.foodHomeWords || []).map(w => byNo[w.toLowerCase()] || { no: w, pron: w, en: w });
    return shuffle(words).slice(0, 8).map((it, i) => i % 2 === 0
      ? { ...it, guide: it.no, mode: "trace" }
      : { ...it, guide: "", mode: "memory" });
  }
  if (kind === "special") {
    const letters = (B.specialLetters || []).map(L => ({
      no: L.upper + L.lower, pron: L.pron, tip: L.tip,
      en: `the special letter ${L.upper}${L.lower}`, guide: L.upper + " " + L.lower,
      mode: "trace", speakText: L.words[0].no
    }));
    const words = [];
    (B.specialLetters || []).forEach(L => {
      shuffle(L.words).slice(0, 2).forEach((w, i) => words.push({
        ...w, en: w.en + " — " + w.pair, tip: L.tip, guide: i === 0 ? w.no : "",
        mode: i === 0 ? "trace" : (Math.random() < 0.5 ? "memory" : "dictation")
      }));
    });
    return [...letters, ...shuffle(words)];
  }
  if (kind === "workwords") {
    const words = shuffle(B.workWords || []).slice(0, 8).map((w, i) => ({
      ...w, guide: i % 2 === 0 ? w.no : "", mode: i % 2 === 0 ? "trace" : "memory"
    }));
    const phrase = B.workPhrase ? [{ ...B.workPhrase, guide: "", mode: "copy" }] : [];
    return [...words, ...phrase];
  }
  if (kind === "historywords") {
    const items = B.historyWorksheetItems
      ? B.historyWorksheetItems(state.pictureHistory, weakWords().map(w => w.no), 6) : [];
    const modes = ["trace", "memory", "dictation"];
    return items.map((w, i) => ({ ...w, guide: modes[i % 3] === "trace" ? w.no : "",
      mode: modes[i % 3] }));
  }
  if (["shopping", "travel", "colours", "weatherclothes", "dayparts", "bodywell",
       "family", "animals", "homerooms"].includes(kind)) {
    const sets = {
      shopping: { words: B.shoppingWords || [], phrases: B.shoppingPhrases || [] },
      travel: { words: B.travelWords || [], phrases: B.travelPhrase ? [B.travelPhrase] : [] },
      colours: { words: B.colourWords || [], phrases: [] },
      weatherclothes: { words: B.weatherClothesWords || [], phrases: B.weatherClothesPhrases || [] },
      dayparts: { words: B.dayPartWords || [], phrases: B.dayPartPhrases || [] },
      bodywell: { words: B.bodyWords || [], phrases: B.bodyPhrases || [] },
      family: { words: B.familyWords || [], phrases: B.familyPhrases || [] },
      animals: { words: B.animalWords || [], phrases: B.animalPhrases || [] },
      homerooms: { words: B.roomWords || [], phrases: B.roomPhrases || [] }
    };
    const set = sets[kind];
    const modes = ["trace", "memory", "dictation"];
    const words = shuffle(set.words).map((w, i) => ({
      ...w, guide: modes[i % 3] === "trace" ? w.no : "", mode: modes[i % 3]
    }));
    const phrases = set.phrases.map(s => ({ ...s, guide: "", mode: "copy" }));
    return [...words, ...phrases];
  }
  if (kind === "missingword") {
    return shuffle(B.missingWordSentences || []).slice(0, 6).map(s => ({
      ...s, guide: "", mode: "missingword", speakText: s.full
    }));
  }
  return [];
}
let sheetState = null;
function renderWorksheet(kind, backView) {
  const B = basicData();
  const meta = B.worksheets.find(w => w.id === kind) || { title: "Writing", sub: "" };
  sheetState = { kind, title: meta.title, queue: worksheetQueue(kind), index: 0, score: 0,
    backView: backView || "writing",
    xpToday: state.writing.done[kind] !== today() };
  if (!sheetState.queue.length) {
    $app.innerHTML = `
      <button class="btn" id="backBtn" type="button">← Back</button>
      <section class="card" style="text-align:center">
        ${artMascot("fox", "thinking", "dashmascot")}
        <h1>${esc(meta.title)}</h1>
        <p class="meaning">No picture history yet.</p>
        <p class="muted">Open Explore Pictures, tap a picture, listen and write it.
        Then your words will wait for you here.</p>
        <div class="btnrow" style="justify-content:center">
          <button class="btn primary" id="exploreBtn" type="button">🖼 Explore Pictures</button>
          <button class="btn" id="schoolBtn" type="button">Writing School</button>
        </div>
      </section>`;
    document.getElementById("backBtn").addEventListener("click", () => go(sheetState.backView));
    document.getElementById("exploreBtn").addEventListener("click", () => go("explore"));
    document.getElementById("schoolBtn").addEventListener("click", () => go("writing"));
  const hb = document.getElementById("historyBtn");
  if (hb) hb.addEventListener("click", () => { exploreTab = "history"; go("explore"); });
    window.scrollTo({ top: 0 });
    return;
  }
  renderWorksheetItem();
}
function renderWorksheetItem() {
  const { kind, title, queue, index } = sheetState;
  if (index >= queue.length) { renderWorksheetFinish(); return; }
  const item = queue[index];
  const isTrace = item.mode === "trace";
  const isCopy = item.mode === "copy";
  const needsCheck = ["memory", "dictation", "missing", "missingword"].includes(item.mode);
  let prompt = "";
  if (isTrace) prompt = `<p>Trace over the faint letters. Say it: <strong>${esc(item.pron)}</strong> · ${esc(item.en)}</p>`;
  else if (isCopy) prompt = `<p>Look. Then write the sentence under it.</p>
    <div class="bigword" lang="nb" style="font-size:clamp(1.6rem,6vw,2.4rem)">${esc(item.no)}</div>
    <p class="pron">Say: ${esc(item.pron)} · ${esc(item.en)}</p>`;
  else if (item.mode === "memory") prompt = `${artIcon(item, "bigicon")}
    <p class="meaning">English: ${esc(item.en)}</p><p>Write the Norwegian word from memory.</p>`;
  else if (item.mode === "dictation") prompt = `<p>Listen. Write the word you hear with <span data-write-with>${ww()}</span>.</p>
    <p class="muted">Tap 🐢 Listen slow first, then 🔊 Listen. No Norwegian voice? The pronunciation will show when you tap Listen.</p>`;
  else if (item.mode === "missing") prompt = `${artIcon(item, "bigicon")}
    <div class="bigword" style="letter-spacing:.08em">${esc(item.masked)}</div>
    <p class="meaning">${esc(item.en)}</p><p>Write the missing letter — or the whole word.</p>`;
  else if (item.mode === "missingword") prompt = `
    <div class="bigword" lang="nb" style="font-size:clamp(1.7rem,6.5vw,2.6rem)">${esc(item.no)}</div>
    <p class="meaning">${esc(item.en)}</p><p>Write the missing word with <span data-write-with>${ww()}</span>. One word only.</p>`;
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← ${sheetState.backView === "explore" ? "Picture History" : "Writing School"}</button>
    <section class="card">
      <h1>✎ ${esc(title)}</h1>
      <p class="muted">${index + 1} of ${queue.length} · Write with <span data-write-with>${ww()}</span>. Slow is good.</p>
      ${prompt}
      ${item.tip ? `<p class="muted">${esc(item.tip)}</p>` : ""}
      <div id="canvasSlot"></div>
      <div id="answerSlot"></div>
      ${needsCheck ? `<label class="muted" for="typeInput" style="display:block;margin-top:1rem">Or type your answer to check:</label>
        <input class="typeinput" id="typeInput" type="text" autocomplete="off" autocapitalize="none" lang="nb" aria-label="Type your answer">
        <div class="btnrow">${["æ", "ø", "å"].map(ch => `<button type="button" class="btn" data-letter="${ch}" aria-label="Insert ${ch}">${ch}</button>`).join("")}</div>
        <p class="feedback" id="typeFb" aria-live="polite"></p>` : ""}
      <div class="btnrow" id="sheetBtns">
        ${listenPairHtml()}
        ${needsCheck
          ? `<button class="btn" id="typeCheckBtn" type="button">Check typed</button>
             <button class="btn primary" id="showBtn" type="button">Show answer</button>`
          : `<button class="btn primary" id="nextBtn" type="button">${index + 1 < queue.length ? "Next →" : "Finish →"}</button>`}
      </div>
      <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip writing this time</button></p>
    </section>`;
  const pad = makeCanvas(item.guide || "", { expected: item.no });
  document.getElementById("canvasSlot").appendChild(pad.el);
  document.getElementById("backBtn").addEventListener("click", () => go(sheetState.backView || "writing"));
  wireListenPair(item.speakText || item.no, item.pron);
  if (item.mode === "dictation") speak(item.no, item.pron, listenRates().slow);
  const advance = (gotIt, wrote) => {
    if (wrote !== false) countWritten(1);
    state.writing.counts[kind] = (state.writing.counts[kind] || 0) + 1;
    if (gotIt) sheetState.score += 1;
    saveState();
    sheetState.index += 1;
    renderWorksheetItem();
  };
  document.getElementById("skipBtn").addEventListener("click", () => advance(false, false));
  const nextBtn = document.getElementById("nextBtn");
  if (nextBtn) nextBtn.addEventListener("click", () => advance(true));
  $app.querySelectorAll("[data-letter]").forEach(b => b.addEventListener("click", () => {
    const input = document.getElementById("typeInput");
    input.value += b.dataset.letter;
    input.focus();
  }));
  const typeCheck = document.getElementById("typeCheckBtn");
  if (typeCheck) typeCheck.addEventListener("click", () => {
    const raw = document.getElementById("typeInput").value.trim().toLowerCase();
    const fb = document.getElementById("typeFb");
    const target = (item.answer || item.no).toLowerCase();
    const ok = raw === target || raw === item.no.toLowerCase() ||
      (item.full && raw === item.full.toLowerCase().replace(/\.$/, "")) ||
      (item.missingLetter && raw === item.missingLetter.toLowerCase());
    if (!raw) { fb.textContent = "Type the word first — or show the answer and mark your writing."; fb.className = "feedback bad"; return; }
    if (ok) {
      fb.textContent = "✓ Correct! " + (item.full || item.no) + " = " + item.en;
      fb.className = "feedback ok";
      markWord(item.answer || item.no, "known");
      document.getElementById("sheetBtns").innerHTML =
        `<button class="btn primary" id="nextBtn2" type="button">${index + 1 < queue.length ? "Next →" : "Finish →"}</button>`;
      document.getElementById("nextBtn2").addEventListener("click", () => advance(true));
    } else {
      const folded = target.replace(/æ/g, "a").replace(/ø/g, "o").replace(/å/g, "a");
      fb.textContent = raw === folded && /[æøå]/.test(target)
        ? "So close! Use æ / ø / å, not a / o."
        : "✗ Not quite. Listen again, or show the answer.";
      fb.className = "feedback bad";
    }
  });
  const showBtn = document.getElementById("showBtn");
  if (showBtn) showBtn.addEventListener("click", () => {
    pad.setGuide(item.full || item.no);
    document.getElementById("answerSlot").innerHTML =
      `<div class="example"><div class="no" lang="nb">${esc(item.full || item.no)}</div>
       <div class="muted">Say: ${esc(item.pron)} · ${esc(item.en)}</div></div>
       <p class="muted">Compare with your writing. Be honest — it helps your review list.</p>`;
    document.getElementById("sheetBtns").innerHTML = `
      <button class="btn good" id="gotBtn" type="button">✓ I got it</button>
      <button class="btn" id="againBtn" type="button">↻ Try again later</button>`;
    document.getElementById("gotBtn").addEventListener("click", () => { markWord(item.answer || item.no, "known"); advance(true); });
    document.getElementById("againBtn").addEventListener("click", () => { markWord(item.answer || item.no, "weak"); advance(false); });
  });
  window.scrollTo({ top: 0 });
}
function renderWorksheetFinish() {
  const { kind, title, queue, score, xpToday } = sheetState;
  const firstToday = state.writing.done[kind] !== today();
  state.writing.done[kind] = today();
  markStudyDay(); saveState();
  if (firstToday && xpToday) addXP(10, title + " done");
  const cheer = [
    ["fox", "proud", "Bra jobbet, Sunil! Good work."],
    ["bear", "happy", "Slow and steady. Your hand remembers."],
    ["cat", "proud", "One word at a time — and you did it."],
    ["bird", "wow", "Look at that writing! Keep going."],
    ["viking", "proud", "Strong writing, Sunil. Small steps every day."]
  ][Math.abs([...kind].reduce((a, c) => a + c.charCodeAt(0), 0)) % 5];
  $app.innerHTML = `
    <section class="card" style="text-align:center">
      ${artMascot(cheer[0], cheer[1], "dashmascot")}
      <h1>${esc(title)} — done!</h1>
      <p class="meaning">${cheer[2]}</p>
      <p class="meaning">You wrote ${queue.length} item(s). Score: ${score} / ${queue.length}.</p>
      <p class="muted">${firstToday ? "+10 XP for today's worksheet." : "Practice again — no extra XP today. Still good writing!"}</p>
      <div class="btnrow" style="justify-content:center">
        <button class="btn primary" id="againBtn" type="button">Write more</button>
        ${sheetState.backView === "explore" ? `<button class="btn blue" id="historyBtn" type="button">↻ Picture History</button>` : ""}
        <button class="btn blue" id="schoolBtn" type="button">Writing School</button>
        <button class="btn" id="homeBtn" type="button">Home</button>
      </div>
    </section>`;
  document.getElementById("againBtn").addEventListener("click", () => renderWorksheet(kind, sheetState.backView));
  document.getElementById("schoolBtn").addEventListener("click", () => go("writing"));
  const hb = document.getElementById("historyBtn");
  if (hb) hb.addEventListener("click", () => { exploreTab = "history"; go("explore"); });
  document.getElementById("homeBtn").addEventListener("click", () => go("home"));
  window.scrollTo({ top: 0 });
}


/* ---------- v5 local: My Basic Diary ---------- */
let diaryState = null;
function diaryDateInfo(dateStr) {
  const B = basicData();
  const d = new Date(dateStr + "T12:00:00");
  const day = (B.days || [])[(d.getDay() + 6) % 7] || { no: "", en: "" };
  const month = ((B.diary && B.diary.months) || [])[d.getMonth()] || "";
  return { dayNo: day.no, dayEn: day.en,
    label: `${day.no} ${d.getDate()}. ${month} ${d.getFullYear()}`,
    sentence: `I dag er det ${day.no}.`, sentenceEn: `Today is ${day.en}.` };
}
function diaryEntriesList() {
  return Object.values(state.diary.entries || {})
    .sort((a, b) => String(b.date).localeCompare(String(a.date)));
}
function renderDiary() {
  const B = basicData();
  const D = B.diary;
  const info = diaryDateInfo(today());
  const existing = state.diary.entries[today()];
  if (!diaryState) {
    diaryState = {
      weather: existing ? existing.weather : "sol",
      work: existing ? existing.work : "work",
      feeling: existing ? existing.feeling : "glad",
      queue: [], index: 0, score: 0
    };
  }
  const choiceBtn = (group, value, label, sub, item) => `
    <button type="button" class="btn diarychoice ${diaryState[group] === value ? "primary" : ""}"
      data-diary-${group}="${esc(value)}" aria-pressed="${diaryState[group] === value}">
      ${item ? artIcon(item, "diaryicon") : ""}<span><strong lang="nb">${esc(label)}</strong><small>${esc(sub)}</small></span>
    </button>`;
  const entries = diaryEntriesList();
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <section class="card">
      <h1>✎ My Basic Diary</h1>
      <p class="meaning">Write your day in 3 small sentences. Slow is good.</p>
      <p>Today is <strong lang="nb">${esc(info.label)}</strong> (${esc(info.dayEn)}).
      First copy the sentences. Then write them from memory with <span data-write-with>${ww()}</span>.</p>
      ${existing ? `<p class="feedback ok">✓ Diary done today. You can write it again — it will save over today's entry.</p>` : ""}
      <h2>1. Weather — været</h2>
      <div class="diarychoices">${D.weather.map(w =>
        choiceBtn("weather", w.no, w.no, w.en, w)).join("")}</div>
      <h2>2. Work or free?</h2>
      <div class="diarychoices">${D.work.map(w =>
        choiceBtn("work", w.id, w.sentence, w.sentenceEn, { no: w.no, en: w.en })).join("")}</div>
      <h2>3. How do you feel?</h2>
      <div class="diarychoices">${D.feelings.map(f =>
        choiceBtn("feeling", f.no, f.no, f.en, f)).join("")}</div>
      <div class="btnrow" id="sheetBtns">
        <button class="btn primary bigprimary" id="diaryStartBtn" type="button">✎ Write my diary</button>
      </div>
    </section>
    <section class="card">
      <h2>My diary entries</h2>
      ${entries.length ? entries.map(e => `
        <article class="diaryentry">
          <h3 lang="nb">${esc(e.label)}</h3>
          ${e.sentences.map(s => `<p lang="nb">${esc(s)}</p>`).join("")}
          <button type="button" class="btn" data-diary-delete="${esc(e.date)}">Delete this entry</button>
        </article>`).join("")
        : `<p class="muted">No diary entries yet. Write your first one today.</p>`}
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  for (const group of ["weather", "work", "feeling"]) {
    $app.querySelectorAll(`[data-diary-${group}]`).forEach(b =>
      b.addEventListener("click", () => { diaryState[group] = b.dataset["diary" + group[0].toUpperCase() + group.slice(1)]; renderDiary(); }));
  }
  document.getElementById("diaryStartBtn").addEventListener("click", startDiaryWriting);
  $app.querySelectorAll("[data-diary-delete]").forEach(b =>
    b.addEventListener("click", () => {
      if (confirm("Delete this diary entry? This cannot be undone.")) {
        delete state.diary.entries[b.dataset.diaryDelete];
        saveState(); toast("Diary entry deleted."); renderDiary();
      }
    }));
  window.scrollTo({ top: 0 });
}
function startDiaryWriting() {
  const B = basicData();
  const D = B.diary;
  const info = diaryDateInfo(today());
  const weather = D.weather.find(w => w.no === diaryState.weather) || D.weather[0];
  const work = D.work.find(w => w.id === diaryState.work) || D.work[0];
  const feeling = D.feelings.find(f => f.no === diaryState.feeling) || D.feelings[0];
  const parts = [
    { no: info.sentence, en: info.sentenceEn, pron: "", key: info.dayNo },
    { no: weather.sentence, en: weather.sentenceEn, pron: weather.pron, key: weather.no },
    { no: work.sentence, en: work.sentenceEn, pron: "", key: work.no },
    { no: feeling.sentence, en: feeling.sentenceEn, pron: feeling.pron, key: feeling.no }
  ];
  diaryState.parts = parts;
  diaryState.queue = [
    ...parts.map(s => ({ ...s, mode: "copy" })),
    ...parts.slice(1).map(s => ({ ...s, mode: "memory" }))
  ];
  diaryState.index = 0;
  diaryState.score = 0;
  renderDiaryItem();
}
function renderDiaryItem() {
  const { queue, index } = diaryState;
  if (index >= queue.length) { finishDiary(); return; }
  const item = queue[index];
  const isCopy = item.mode === "copy";
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← My Basic Diary</button>
    <section class="card">
      <h1>✎ My Basic Diary</h1>
      <p class="muted">${index + 1} of ${queue.length} · ${isCopy ? "Copy the sentence." : "Write from memory."} Write with <span data-write-with>${ww()}</span>. Slow is good.</p>
      ${isCopy
        ? `<div class="bigword" lang="nb" style="font-size:clamp(1.6rem,6vw,2.4rem)">${esc(item.no)}</div>
           <p class="meaning">${esc(item.en)}</p><p>Look. Then write the sentence under it.</p>`
        : `<p class="meaning">English: ${esc(item.en)}</p><p>Write the Norwegian sentence from memory.</p>`}
      <div id="canvasSlot"></div>
      <div id="answerSlot"></div>
      <div class="btnrow" id="sheetBtns">
        <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
        ${isCopy
          ? `<button class="btn primary" id="nextBtn" type="button">${index + 1 < queue.length ? "Next →" : "Finish →"}</button>`
          : `<button class="btn primary" id="showBtn" type="button">Show answer</button>`}
      </div>
      <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip writing this time</button></p>
    </section>`;
  const pad = makeCanvas("", { expected: item.no });
  document.getElementById("canvasSlot").appendChild(pad.el);
  document.getElementById("backBtn").addEventListener("click", () => renderDiary());
  document.getElementById("listenBtn").addEventListener("click", () => speak(item.no, item.pron));
  const advance = (gotIt) => {
    if (gotIt) diaryState.score += 1;
    diaryState.index += 1;
    renderDiaryItem();
  };
  document.getElementById("skipBtn").addEventListener("click", () => advance(false));
  const nextBtn = document.getElementById("nextBtn");
  if (nextBtn) nextBtn.addEventListener("click", () => advance(true));
  const showBtn = document.getElementById("showBtn");
  if (showBtn) showBtn.addEventListener("click", () => {
    pad.setGuide(item.no);
    document.getElementById("answerSlot").innerHTML =
      `<div class="example"><div class="no" lang="nb">${esc(item.no)}</div>
       <div class="muted">${esc(item.en)}</div></div>
       <p class="muted">Compare with your writing. Be honest — it helps your review list.</p>`;
    document.getElementById("sheetBtns").innerHTML = `
      <button class="btn good" id="gotBtn" type="button">✓ I got it</button>
      <button class="btn" id="againBtn" type="button">↻ Try again later</button>`;
    document.getElementById("gotBtn").addEventListener("click", () => { markWord(item.key, "known"); advance(true); });
    document.getElementById("againBtn").addEventListener("click", () => { markWord(item.key, "weak"); advance(false); });
  });
  window.scrollTo({ top: 0 });
}
function finishDiary() {
  const info = diaryDateInfo(today());
  const firstToday = !state.diary.entries[today()] && state.writing.done.diary !== today();
  state.diary.entries[today()] = {
    date: today(), label: info.label, dayNo: info.dayNo,
    weather: diaryState.weather, work: diaryState.work, feeling: diaryState.feeling,
    sentences: diaryState.parts.map(s => s.no)
  };
  state.writing.done.diary = today();
  state.writing.counts.diary = (state.writing.counts.diary || 0) + 1;
  markStudyDay(); saveState();
  if (firstToday) addXP(10, "My Basic Diary done");
  const entry = state.diary.entries[today()];
  $app.innerHTML = `
    <section class="card" style="text-align:center">
      ${artMascot("bear", "proud", "dashmascot")}
      <h1>My Basic Diary — done!</h1>
      <p class="meaning">Bra jobbet, Sunil. Your day is saved.</p>
      <article class="diaryentry" style="text-align:left">
        <h3 lang="nb">${esc(entry.label)}</h3>
        ${entry.sentences.map(s => `<p lang="nb">${esc(s)}</p>`).join("")}
      </article>
      <p class="muted">${firstToday ? "+10 XP for today's diary." : "Saved over today's entry — no extra XP today. Still good writing!"}</p>
      <div class="btnrow" style="justify-content:center">
        <button class="btn primary" id="diaryHomeBtn" type="button">My diary entries</button>
        ${sheetState.backView === "explore" ? `<button class="btn blue" id="historyBtn" type="button">↻ Picture History</button>` : ""}
        <button class="btn blue" id="schoolBtn" type="button">Writing School</button>
        <button class="btn" id="homeBtn" type="button">Home</button>
      </div>
    </section>`;
  document.getElementById("diaryHomeBtn").addEventListener("click", () => renderDiary());
  document.getElementById("schoolBtn").addEventListener("click", () => go("writing"));
  const hb = document.getElementById("historyBtn");
  if (hb) hb.addEventListener("click", () => { exploreTab = "history"; go("explore"); });
  document.getElementById("homeBtn").addEventListener("click", () => go("home"));
  window.scrollTo({ top: 0 });
}

/* ---------- Lesson play step: circle / connect with S Pen ---------- */
function renderLessonPlay(head, item) {
  const mode = session.itemIndex % 2 === 0 ? "circle" : "connect";
  const others = shuffle(basicPoolItems().filter(it => it.no.toLowerCase() !== item.no.toLowerCase())).slice(0, 2);
  const options = shuffle([item, ...others]);
  $app.innerHTML = `${head}
    <section class="card">
      <h2>${mode === "circle" ? "Circle the right word" : "Connect picture to word"}</h2>
      <p>${mode === "circle"
        ? `Draw a circle around <strong lang="nb">${esc(item.no)}</strong> (${esc(item.en)}) with <span data-write-with>${ww()}</span>.`
        : `Draw a line from the picture to <strong lang="nb">${esc(item.no)}</strong> with <span data-write-with>${ww()}</span>.`}
        On PC, use the mouse. You can also tap.</p>
      <div class="playstage" id="playStage">
        ${mode === "connect" ? `<div class="playsource" data-source="1" aria-label="Picture: ${esc(item.en)}">${artIcon(item, "bigicon")}<span>${esc(item.en)}</span></div>` : ""}
        <div class="playoptions">
          ${options.map(it => `<button type="button" class="tile playopt" data-no="${esc(it.no)}" lang="nb">${esc(it.no)}</button>`).join("")}
        </div>
        <canvas id="playCanvas" aria-label="Draw here with S Pen, finger touch, or mouse"></canvas>
      </div>
      <p class="feedback" id="playFb" aria-live="polite"></p>
      <div class="btnrow" id="playBtns">
        <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
        <button class="btn" id="showBtn" type="button">Show answer</button>
      </div>
      <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip writing this time</button></p>
    </section>`;
  const playBack = document.getElementById("backBtn");
  if (playBack) playBack.addEventListener("click", () => go("home"));
  document.getElementById("listenBtn").addEventListener("click", () => speak(item.no, item.pron));
  document.getElementById("skipBtn").addEventListener("click", advanceItem);
  let done = false;
  const finish = (ok) => {
    if (done) return;
    done = true;
    const fb = document.getElementById("playFb");
    fb.textContent = ok ? `✓ Yes! ${item.no} = ${item.en}. Bra!` : `The answer is ${item.no} = ${item.en}. It will come back in review.`;
    fb.className = "feedback " + (ok ? "ok" : "bad");
    markWord(item.no, ok ? "known" : "weak");
    if (ok) addXP(2, mode === "circle" ? "Circle the word" : "Connect picture to word");
    $app.querySelectorAll(".playopt").forEach(b => {
      b.classList.toggle("correct", b.dataset.no === item.no);
      b.disabled = true;
    });
    document.getElementById("playBtns").innerHTML =
      `<button class="btn primary" id="nextBtn" type="button">Next word →</button>`;
    document.getElementById("nextBtn").addEventListener("click", advanceItem);
  };
  document.getElementById("showBtn").addEventListener("click", () => finish(false));
  $app.querySelectorAll(".playopt").forEach(b => b.addEventListener("click", () => {
    // Tap fallback (also keyboard): only when no drawing is in progress.
    if (!drawing) finish(b.dataset.no === item.no);
  }));
  const stage = document.getElementById("playStage");
  const canvas = document.getElementById("playCanvas");
  const ctx = canvas.getContext("2d");
  let drawing = false, points = [], activePointer = null;
  function sizeCanvas() {
    const r = stage.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--red2") || "#d81e42";
  }
  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);
  function stagePoint(e) {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
  }
  function drawStroke() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (const p of points.slice(1)) ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }
  canvas.addEventListener("pointerdown", e => {
    if (done || activePointer !== null) return;
    if (!pointerAllowed(e.pointerType, state.inputMode)) {
      if (e.pointerType === "touch" && !state.inputHintSeen) {
        state.inputHintSeen = true; saveState();
        toast("No S Pen? Turn on Finger touch on the home screen or a writing toolbar.");
      }
      return;
    }
    e.preventDefault();
    activePointer = e.pointerId;
    drawing = true; points = [stagePoint(e)];
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  });
  canvas.addEventListener("pointermove", e => {
    if (!drawing || e.pointerId !== activePointer) return;
    e.preventDefault();
    points.push(stagePoint(e));
    drawStroke();
  });
  function endPlay(e) {
    if (!drawing || e.pointerId !== activePointer) return;
    drawing = false;
    activePointer = null;
    const r = stage.getBoundingClientRect();
    const optEls = [...$app.querySelectorAll(".playopt")];
    const rectOf = el => {
      const b = el.getBoundingClientRect();
      return { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height,
               cx: b.left - r.left + b.width / 2, cy: b.top - r.top + b.height / 2 };
    };
    if (points.length < 4) {
      // A tap on the canvas: treat as tapping the option under the point.
      const p = stagePoint(e);
      const hit = optEls.find(el => {
        const b = rectOf(el);
        return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
      });
      if (hit) finish(hit.dataset.no === item.no);
      points = []; drawStroke();
      return;
    }
    if (mode === "circle") {
      const xs = points.map(p => p.x), ys = points.map(p => p.y);
      const box = { x: Math.min(...xs), y: Math.min(...ys),
                    w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
      if (box.w * box.h > 0.85 * r.width * r.height) {
        document.getElementById("playFb").textContent = "That circle is too big. Circle only one word.";
        document.getElementById("playFb").className = "feedback bad";
        points = []; drawStroke();
        return;
      }
      const inside = optEls.filter(el => {
        const b = rectOf(el);
        return b.cx >= box.x && b.cx <= box.x + box.w && b.cy >= box.y && b.cy <= box.y + box.h;
      });
      if (inside.length === 1) finish(inside[0].dataset.no === item.no);
      else {
        document.getElementById("playFb").textContent = "Circle one word only. Try again.";
        document.getElementById("playFb").className = "feedback bad";
        points = []; drawStroke();
      }
    } else {
      const start = points[0], end = points[points.length - 1];
      const src = stage.querySelector("[data-source]");
      const sb = rectOf(src);
      const near = (p, b, pad) => p.x >= b.x - pad && p.x <= b.x + b.w + pad && p.y >= b.y - pad && p.y <= b.y + b.h + pad;
      const startedAtPicture = near(start, sb, 30);
      const hit = optEls.find(el => near(end, rectOf(el), 24));
      if (startedAtPicture && hit) finish(hit.dataset.no === item.no);
      else {
        document.getElementById("playFb").textContent = "Draw from the picture to a word, then let go.";
        document.getElementById("playFb").className = "feedback bad";
        points = []; drawStroke();
      }
    }
  }
  canvas.addEventListener("pointerup", endPlay);
  canvas.addEventListener("pointercancel", () => { drawing = false; points = []; drawStroke(); });
  window.scrollTo({ top: 0 });
}

/* ---------- Today's Basic Writing ---------- */
let todayState = null;
function todaysBasicSet(dateStr) {
  const B = basicData();
  return {
    letter: seededPick(B.alphabet, "letter-" + dateStr, 1)[0],
    words: seededPick(basicPoolItems().filter(it => it.no.split(/\s+/).length <= 2), "words-" + dateStr, 3)
  };
}
function renderTodayWriting() {
  const dateStr = today();
  const { letter, words } = todaysBasicSet(dateStr);
  const playMode = (dayIndex() % 2 === 0) ? "circle" : "connect";
  todayState = { dateStr, letter, words, playMode, step: 0, alreadyDone: state.basicDailyDone === dateStr };
  renderTodayStep();
}
function renderTodayStep() {
  const { letter, words, playMode, step, alreadyDone } = todayState;
  const totalSteps = 5; // 1 letter + 3 words + 1 play
  if (step >= totalSteps) {
    const first = state.basicDailyDone !== todayState.dateStr;
    state.basicDailyDone = todayState.dateStr;
    markStudyDay(); saveState();
    if (first) addXP(15, "Today's Basic Writing done");
    $app.innerHTML = `
      <section class="card" style="text-align:center">
        ${artMascot("viking", "proud", "dashmascot")}
        <h1>Today's Basic Writing — done!</h1>
        <p class="meaning">1 letter, 3 words, 1 game. Five minutes. Bra, Sunil!</p>
        <p class="muted">${first ? "+15 XP. Come back tomorrow for new words." : "Practice again — no extra XP today. Still good writing!"}</p>
        <div class="btnrow" style="justify-content:center">
          <button class="btn primary" id="homeBtn" type="button">Home</button>
          ${sheetState.backView === "explore" ? `<button class="btn blue" id="historyBtn" type="button">↻ Picture History</button>` : ""}
        <button class="btn blue" id="schoolBtn" type="button">Writing School</button>
          <button class="btn" id="galaxyBtn" type="button">Galaxy AI mission</button>
        </div>
      </section>`;
    document.getElementById("homeBtn").addEventListener("click", () => go("home"));
    document.getElementById("schoolBtn").addEventListener("click", () => go("writing"));
  const hb = document.getElementById("historyBtn");
  if (hb) hb.addEventListener("click", () => { exploreTab = "history"; go("explore"); });
    document.getElementById("galaxyBtn").addEventListener("click", () => go("galaxy"));
    window.scrollTo({ top: 0 });
    return;
  }
  const isLetter = step === 0;
  const isPlay = step === 4;
  const item = isLetter ? null : words[Math.min(step - 1, words.length - 1)];
  const title = isLetter ? `Write the letter ${letter.upper}${letter.lower}`
    : isPlay ? (playMode === "circle" ? "Circle the right word" : "Connect picture to word")
    : `Write the word (${step} of 3)`;
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <section class="card">
      <h1>✎ Today's Basic Writing</h1>
      <p class="muted">Step ${step + 1} of ${totalSteps} · ${alreadyDone ? "Practice again — " : ""}Write with <span data-write-with>${ww()}</span>. Slow is good.</p>
      <div class="progressbar" role="progressbar" aria-valuenow="${step}" aria-valuemin="0" aria-valuemax="${totalSteps}" aria-label="Today's writing progress"><div style="width:${Math.round(step / totalSteps * 100)}%"></div></div>
      <h2>${esc(title)}</h2>
      <div id="todayBody"></div>
      <p class="feedback" id="todayFb" aria-live="polite"></p>
      <div class="btnrow" id="todayBtns"></div>
      <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip writing this time</button></p>
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  const next = () => { todayState.step += 1; renderTodayStep(); };
  document.getElementById("skipBtn").addEventListener("click", next);
  const body = document.getElementById("todayBody");
  const btns = document.getElementById("todayBtns");
  if (isLetter) {
    body.innerHTML = `<p>Say: <strong>${esc(letter.pron)}</strong> · ${esc(letter.example)} = ${esc(letter.exampleEn)}. Trace big and small.</p><div id="canvasSlot"></div>`;
    document.getElementById("canvasSlot").appendChild(makeCanvas(letter.upper + " " + letter.lower).el);
    btns.innerHTML = `${listenPairHtml()}
      <button class="btn primary" id="nextBtn" type="button">Next: write 3 words →</button>`;
    wireListenPair(letter.example, letter.pron);
    document.getElementById("nextBtn").addEventListener("click", () => {
      if (!state.step0.letters[letter.upper]) {
        state.step0.letters[letter.upper] = today(); saveState();
      }
      next();
    });
  } else if (!isPlay) {
    body.innerHTML = `${artIcon(item, "bigicon")}
      <p class="meaning">English: ${esc(item.en)}</p>
      <p>Write the Norwegian word from memory.</p>
      <div id="canvasSlot"></div><div id="answerSlot"></div>`;
    const pad = makeCanvas("", { expected: item.no });
    document.getElementById("canvasSlot").appendChild(pad.el);
    btns.innerHTML = `${listenPairHtml()}
      <button class="btn primary" id="showBtn" type="button">Show answer</button>`;
    wireListenPair(item.no, item.pron);
    document.getElementById("showBtn").addEventListener("click", () => {
      pad.setGuide(item.no);
      document.getElementById("answerSlot").innerHTML =
        `<div class="example"><div class="no" lang="nb">${esc(item.no)}</div><div class="muted">Say: ${esc(item.pron)} · ${esc(item.en)}</div></div>`;
      btns.innerHTML = `<button class="btn good" id="gotBtn" type="button">✓ I got it</button>
        <button class="btn" id="againBtn" type="button">↻ Try again later</button>`;
      document.getElementById("gotBtn").addEventListener("click", () => { markWord(item.no, "known"); next(); });
      document.getElementById("againBtn").addEventListener("click", () => { markWord(item.no, "weak"); next(); });
    });
  } else {
    // Reuse the lesson play stage by faking a one-item session context.
    const target = words[0];
    body.innerHTML = `<div id="playSlot"></div>`;
    const savedSession = session;
    session = { lesson: { id: 0, title: "Today", goal: "", items: [target] },
                itemIndex: playMode === "circle" ? 0 : 1, phase: "play",
                quiz: null, quizIndex: 0, score: 0, partBreakShown: true };
    const head = `<button class="btn" id="backBtn" type="button">← Home</button>
      <h1>✎ Today's Basic Writing</h1>
      <p class="muted">Step 5 of 5 · Last one. Write with <span data-write-with>${ww()}</span>.</p>`;
    // renderLessonPlay replaces $app; wrap advanceItem via a one-shot override:
    const realAdvance = advanceItem;
    advanceItem = function () {
      // Only intercept the Today play step; if Sunil left via Back and
      // started a real lesson, delegate to the normal advance.
      if (!session || !session.lesson || session.lesson.id !== 0) {
        advanceItem = realAdvance;
        return realAdvance();
      }
      advanceItem = realAdvance;
      session = savedSession;
      next();
    };
    renderLessonPlay(head, target);
    // Fix back button to return home (renderLessonPlay wires it to home already).
  }
  window.scrollTo({ top: 0 });
}


/* ---------- v6 local: Weak-word Writing Review ---------- */
function wordItemByNo(no) {
  const k = String(no).toLowerCase();
  const B = basicData();
  const pools = [basicPoolItems(), PHRASES];
  for (const l of LESSONS) pools.push(l.items);
  if (B) {
    pools.push(B.extraWords || [], B.workWords || [], B.personalPhrases || [],
      B.step0Phrases || [], B.speakPhrases || [], B.days || [],
      B.shoppingWords || [], B.travelWords || [], B.colourWords || [],
      B.weatherWords || [], B.dayPartWords || [], B.bodyWords || [],
      B.familyWords || [], B.animalWords || [], B.roomWords || [],
      B.foodHomeWords || []);
    if (B.exploreCategoryItems) pools.push(...Object.values(B.exploreCategoryItems));
    if (B.exploreScenes) B.exploreScenes.forEach(sc => pools.push(sc.pool || []));
  }
  for (const pool of pools) {
    const hit = pool.find(it => it.no && it.no.toLowerCase() === k);
    if (hit) return hit;
  }
  return { no, pron: "", en: no, example: "", exampleEn: "" };
}
function weakReviewQueue(limit) {
  return weakWords()
    .slice()
    .sort((a, b) => (b.wrong - a.wrong) || ((a.nextReview || 0) - (b.nextReview || 0)))
    .slice(0, limit || 5)
    .map(w => wordItemByNo(w.no));
}
let weakState = null;
function renderWeakReview() {
  const queue = weakReviewQueue(5);
  if (!queue.length) {
    $app.innerHTML = `
      <button class="btn" id="backBtn" type="button">← Home</button>
      <section class="card" style="text-align:center">
        ${artMascot("fox", "proud", "dashmascot")}
        <h1>↻ Weak-word Writing Review</h1>
        <p class="meaning">No weak words right now. Bra, Sunil! 🎉</p>
        <p class="muted">Words you miss, or mark “Try again later”, come back here.
        Then you trace them, write them from memory, and type them to check.</p>
        <div class="btnrow" style="justify-content:center">
          <button class="btn primary" id="todayBtn" type="button">Today's Basic Writing</button>
          ${sheetState.backView === "explore" ? `<button class="btn blue" id="historyBtn" type="button">↻ Picture History</button>` : ""}
        <button class="btn blue" id="schoolBtn" type="button">Writing School</button>
          <button class="btn" id="homeBtn" type="button">Home</button>
        </div>
      </section>`;
    document.getElementById("backBtn").addEventListener("click", () => go("home"));
    document.getElementById("todayBtn").addEventListener("click", () => go("todaywriting"));
    document.getElementById("schoolBtn").addEventListener("click", () => go("writing"));
  const hb = document.getElementById("historyBtn");
  if (hb) hb.addEventListener("click", () => { exploreTab = "history"; go("explore"); });
    document.getElementById("homeBtn").addEventListener("click", () => go("home"));
    window.scrollTo({ top: 0 });
    return;
  }
  weakState = { queue, index: 0, phase: "trace", known: 0, total: queue.length };
  renderWeakItem();
}
function renderWeakItem() {
  const { queue, index, phase } = weakState;
  if (index >= queue.length) { renderWeakFinish(); return; }
  const item = queue[index];
  const head = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <section class="card">
      <h1>↻ Weak-word Writing Review</h1>
      <p class="muted">Word ${index + 1} of ${queue.length} · ${
        phase === "trace" ? "1 Trace" : phase === "memory" ? "2 Write from memory" : "3 Type to check"}
        · Write with <span data-write-with>${ww()}</span>. Slow is good.</p>`;
  const advance = (known) => {
    if (known) weakState.known += 1;
    weakState.index += 1;
    weakState.phase = "trace";
    renderWeakItem();
  };
  if (phase === "trace") {
    $app.innerHTML = `${head}
      <p>Trace your weak word. Say it: <strong>${esc(item.pron)}</strong> · ${esc(item.en)}</p>
      <div class="bigword" lang="nb" style="text-align:center">${esc(item.no)}</div>
      <div id="canvasSlot"></div>
      <div class="btnrow">${listenPairHtml()}
        <button class="btn primary" id="nextBtn" type="button">Write from memory →</button>
      </div>
      <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip — word stays weak</button></p>
    </section>`;
    document.getElementById("canvasSlot").appendChild(makeCanvas(item.no, { expected: item.no }).el);
    wireListenPair(item.no, item.pron);
    document.getElementById("nextBtn").addEventListener("click", () => {
      weakState.phase = "memory"; renderWeakItem();
    });
    document.getElementById("skipBtn").addEventListener("click", () => advance(false));
  } else if (phase === "memory") {
    $app.innerHTML = `${head}
      ${artIcon(item, "bigicon")}
      <p class="meaning">English: ${esc(item.en)}</p>
      <p>Write the Norwegian word from memory. No peeking!</p>
      <div id="canvasSlot"></div>
      <div id="answerSlot"></div>
      <div class="btnrow" id="weakBtns">${listenPairHtml()}
        <button class="btn primary" id="showBtn" type="button">Show answer</button>
      </div>
      <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip — word stays weak</button></p>
    </section>`;
    const pad = makeCanvas("", { expected: item.no });
    document.getElementById("canvasSlot").appendChild(pad.el);
    wireListenPair(item.no, item.pron);
    document.getElementById("skipBtn").addEventListener("click", () => advance(false));
    document.getElementById("showBtn").addEventListener("click", () => {
      pad.setGuide(item.no);
      document.getElementById("answerSlot").innerHTML =
        `<div class="example"><div class="no" lang="nb">${esc(item.no)}</div>
         <div class="muted">Say: ${esc(item.pron)} · ${esc(item.en)}</div></div>
         <p class="muted">Compare with your writing. Be honest.</p>`;
      document.getElementById("weakBtns").innerHTML = `
        <button class="btn good" id="gotBtn" type="button">✓ I got it — type to check</button>
        <button class="btn" id="againBtn" type="button">↻ Still weak</button>`;
      document.getElementById("gotBtn").addEventListener("click", () => {
        weakState.phase = "typed"; renderWeakItem();
      });
      document.getElementById("againBtn").addEventListener("click", () => {
        markWord(item.no, "weak"); advance(false);
      });
    });
  } else {
    $app.innerHTML = `${head}
      <p class="meaning">English: ${esc(item.en)}</p>
      <p>Type the Norwegian word. Exact letters — remember æ, ø, å.</p>
      <label class="muted" for="typeInput" style="display:block;margin-top:1rem">Type your answer:</label>
      <input class="typeinput" id="typeInput" type="text" autocomplete="off" autocapitalize="none" lang="nb" aria-label="Type the Norwegian word">
      <div class="btnrow">${["æ", "ø", "å"].map(ch =>
        `<button type="button" class="btn" data-letter="${ch}" aria-label="Insert ${ch}">${ch}</button>`).join("")}</div>
      <p class="feedback" id="typeFb" aria-live="polite"></p>
      <div class="btnrow" id="weakBtns">${listenPairHtml()}
        <button class="btn primary" id="typeCheckBtn" type="button">Check typed</button>
        <button class="btn" id="stillBtn" type="button">↻ Still weak</button>
      </div>
    </section>`;
    wireListenPair(item.no, item.pron);
    $app.querySelectorAll("[data-letter]").forEach(b => b.addEventListener("click", () => {
      const input = document.getElementById("typeInput");
      input.value += b.dataset.letter;
      input.focus();
    }));
    document.getElementById("stillBtn").addEventListener("click", () => {
      markWord(item.no, "weak"); advance(false);
    });
    document.getElementById("typeCheckBtn").addEventListener("click", () => {
      const raw = document.getElementById("typeInput").value.trim().toLowerCase();
      const fb = document.getElementById("typeFb");
      const target = item.no.toLowerCase();
      if (!raw) {
        fb.textContent = "Type the word first.";
        fb.className = "feedback bad";
        return;
      }
      if (raw === target) {
        fb.textContent = "✓ Correct! " + item.no + " = " + item.en + ". This word is not weak now.";
        fb.className = "feedback ok";
        markWord(item.no, "known");
        document.getElementById("weakBtns").innerHTML =
          `<button class="btn primary" id="nextBtn2" type="button">${index + 1 < queue.length ? "Next weak word →" : "Finish →"}</button>`;
        document.getElementById("nextBtn2").addEventListener("click", () => advance(true));
      } else {
        const folded = target.replace(/æ/g, "a").replace(/ø/g, "o").replace(/å/g, "a");
        fb.textContent = raw === folded && /[æøå]/.test(target)
          ? "So close! Use æ / ø / å, not a / o. Word stays weak until it is exact."
          : "✗ Not quite. Listen slow and try again — or mark Still weak.";
        fb.className = "feedback bad";
      }
    });
  }
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  window.scrollTo({ top: 0 });
}
function renderWeakFinish() {
  const firstToday = state.writing.done.weakreview !== today();
  state.writing.done.weakreview = today();
  state.writing.counts.weakreview = (state.writing.counts.weakreview || 0) + 1;
  markStudyDay(); saveState();
  if (firstToday) addXP(10, "Weak-word Writing Review done");
  const left = weakWords().length;
  $app.innerHTML = `
    <section class="card" style="text-align:center">
      ${artMascot("viking", "proud", "dashmascot")}
      <h1>Weak-word review — done!</h1>
      <p class="meaning">You fixed ${weakState.known} of ${weakState.total} word(s).</p>
      <p class="muted">${left ? left + " weak word(s) still waiting. They come back — that is how memory grows."
        : "No weak words left. Bra, Sunil! 🎉"}
      ${firstToday ? " +10 XP for today's review." : " Practice again — no extra XP today."}</p>
      <div class="btnrow" style="justify-content:center">
        ${left ? `<button class="btn primary" id="againBtn" type="button">Review more weak words</button>` : ""}
        ${sheetState.backView === "explore" ? `<button class="btn blue" id="historyBtn" type="button">↻ Picture History</button>` : ""}
        <button class="btn blue" id="schoolBtn" type="button">Writing School</button>
        <button class="btn" id="homeBtn" type="button">Home</button>
      </div>
    </section>`;
  const again = document.getElementById("againBtn");
  if (again) again.addEventListener("click", renderWeakReview);
  document.getElementById("schoolBtn").addEventListener("click", () => go("writing"));
  const hb = document.getElementById("historyBtn");
  if (hb) hb.addEventListener("click", () => { exploreTab = "history"; go("explore"); });
  document.getElementById("homeBtn").addEventListener("click", () => go("home"));
  window.scrollTo({ top: 0 });
}

/* ---------- v6 local: Speak basic phrases (record & compare) ---------- */
let speakRecorder = null, speakStream = null, speakRecognition = null, speakAudioUrl = "";
function stopSpeakRecording() {
  if (speakRecorder && speakRecorder.state !== "inactive") {
    try { speakRecorder.stop(); } catch (e) { /* noop */ }
  }
  if (speakStream) { speakStream.getTracks().forEach(tr => tr.stop()); speakStream = null; }
  if (speakRecognition) { try { speakRecognition.stop(); } catch (e) { /* noop */ } speakRecognition = null; }
  speakRecorder = null;
}
function renderSpeakPhrases() {
  const B = basicData();
  const phrases = (B && B.speakPhrases) || [];
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <section class="card" style="text-align:center">
      ${artMascot("bird", "wow", "dashmascot")}
      <h1>🎤 Speak Basic Phrases</h1>
      <p class="meaning">Listen slow. Say it. Record your voice. Compare.</p>
      <p class="muted">8 small phrases. No pronunciation score — you mark yourself honestly.
      +5 XP the first time you say each phrase today.</p>
    </section>
    <section class="grid cols3 navcards">
      ${phrases.map((p, i) => `
        <button type="button" class="navcard" data-speak="${i}">
          <span class="sheeticon" aria-hidden="true">🎤</span>
          <span><strong lang="nb">${esc(p.no)}</strong>
          <small>${esc(p.en)} · Say: ${esc(p.pron)}${state.speakDone[p.no] === today() ? " ✓ done today" : ""}</small></span>
        </button>`).join("")}
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  $app.querySelectorAll("[data-speak]").forEach(b =>
    b.addEventListener("click", () => renderSpeakPhrase(Number(b.dataset.speak))));
  window.scrollTo({ top: 0 });
}
function renderSpeakPhrase(index) {
  const B = basicData();
  const phrases = (B && B.speakPhrases) || [];
  const p = phrases[index];
  if (!p) { go("speak"); return; }
  stopSpeakRecording();
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const doneToday = state.speakDone[p.no] === today();
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Speak phrases</button>
    <section class="card" style="text-align:center">
      ${artMascot("bird", "happy", "dashmascot")}
      <p class="muted">Phrase ${index + 1} of ${phrases.length}${doneToday ? " · ✓ done today" : ""}</p>
      <div class="bigword" lang="nb">${esc(p.no)}</div>
      <div class="pron">Say: ${esc(p.pron)}</div>
      <div class="meaning">${esc(p.en)}</div>
      <div class="btnrow" style="justify-content:center">${listenPairHtml()}</div>
      <p class="muted">1. Listen slow. 2. Say it out loud. 3. Record and compare.</p>
      <div class="btnrow" style="justify-content:center">
        <button class="btn primary" id="recordBtn" type="button">● Record my voice</button>
        <button class="btn" id="stopRecordBtn" type="button" disabled>■ Stop</button>
      </div>
      <p class="feedback" id="recordFb" aria-live="polite"></p>
      <div id="audioSlot"></div>
      <p class="muted" id="recognitionNote">${SR
        ? "Your browser offers speech recognition. It may try Norwegian (nb-NO) when you record — honest try only, no pronunciation score."
        : "Browser speech recognition is not available here. Just listen to the model and your recording."}</p>
      <div class="btnrow" style="justify-content:center">
        <button class="btn good" id="saidBtn" type="button">✓ I said it</button>
        <button class="btn" id="againBtn" type="button">↻ Try again later</button>
        ${index + 1 < phrases.length ? `<button class="btn blue" id="nextPhraseBtn" type="button">Next phrase →</button>` : ""}
      </div>
      <p class="muted">${doneToday ? "Already done today — practice again, no extra XP." : "+5 XP first time today."}</p>
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("speak"));
  wireListenPair(p.no, p.pron);
  const fb = document.getElementById("recordFb");
  const note = document.getElementById("recognitionNote");
  const recordBtn = document.getElementById("recordBtn");
  const stopBtn = document.getElementById("stopRecordBtn");
  recordBtn.addEventListener("click", async () => {
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      fb.textContent = "Recording is not available in this browser. You can still listen, say it out loud, and mark yourself.";
      fb.className = "feedback bad";
      return;
    }
    try {
      speakStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      speakRecorder = new MediaRecorder(speakStream);
      speakRecorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      speakRecorder.onstop = () => {
        if (speakStream) { speakStream.getTracks().forEach(tr => tr.stop()); speakStream = null; }
        const blob = new Blob(chunks, { type: (speakRecorder && speakRecorder.mimeType) || "audio/webm" });
        if (speakAudioUrl) URL.revokeObjectURL(speakAudioUrl);
        speakAudioUrl = URL.createObjectURL(blob);
        const slot = document.getElementById("audioSlot");
        if (slot) slot.innerHTML =
          `<audio controls src="${speakAudioUrl}" style="width:100%;margin-top:1rem"></audio>
           <p class="muted">Your voice. Now tap 🐢 Listen slow and compare. No score.</p>`;
        recordBtn.disabled = false;
        stopBtn.disabled = true;
      };
      speakRecorder.start();
      fb.textContent = "Recording… say: " + p.no;
      fb.className = "feedback ok";
      recordBtn.disabled = true;
      stopBtn.disabled = false;
      if (SR) {
        try {
          speakRecognition = new SR();
          speakRecognition.lang = "nb-NO";
          speakRecognition.interimResults = false;
          speakRecognition.onresult = e => {
            const text = e.results[0][0].transcript;
            note.textContent = "Browser heard (nb-NO try): “" + text + "”. Compare with: " + p.no;
          };
          speakRecognition.onerror = () => {
            note.textContent = "Browser speech recognition did not work here. No problem — just compare the two voices.";
          };
          speakRecognition.start();
        } catch (e) { /* honest fallback note already shown */ }
      }
    } catch (e) {
      fb.textContent = "Microphone permission was not given. You can still listen, say it out loud, and mark yourself — or allow the microphone in browser settings and try again.";
      fb.className = "feedback bad";
      recordBtn.disabled = false;
      stopBtn.disabled = true;
    }
  });
  stopBtn.addEventListener("click", () => {
    if (speakRecorder && speakRecorder.state !== "inactive") speakRecorder.stop();
    if (speakRecognition) { try { speakRecognition.stop(); } catch (e) { /* noop */ } speakRecognition = null; }
  });
  document.getElementById("saidBtn").addEventListener("click", () => {
    stopSpeakRecording();
    const firstToday = state.speakDone[p.no] !== today();
    state.speakDone[p.no] = today();
    markStudyDay(); saveState();
    if (firstToday) addXP(5, "Spoke: " + p.no);
    toast(firstToday ? "Bra! +5 XP. " + p.no : "Bra! Practice again — no extra XP today.");
    if (index + 1 < phrases.length) renderSpeakPhrase(index + 1);
    else go("speak");
  });
  document.getElementById("againBtn").addEventListener("click", () => {
    stopSpeakRecording();
    markWord(p.no, "weak");
    toast("Saved as weak. It will come back in Weak-word Writing Review.");
    go("speak");
  });
  const nextBtn = document.getElementById("nextPhraseBtn");
  if (nextBtn) nextBtn.addEventListener("click", () => renderSpeakPhrase(index + 1));
  window.scrollTo({ top: 0 });
}

/* ---------- v6 local: Printable basic worksheet (offline) ---------- */
function printableWorksheetHtml(dateStr, letter, words, weak) {
  const wordBlock = (w, label) => `
    <section class="word">
      <h2>${esc(label)}: <span lang="nb">${esc(w.no)}</span> <small>= ${esc(w.en)} · Say: ${esc(w.pron)}</small></h2>
      <p>Trace:</p>
      <div class="trace" lang="nb">${esc(w.no)} ${esc(w.no)} ${esc(w.no)}</div>
      <p>Copy:</p>
      <div class="lines"><div class="line"></div><div class="line"></div></div>
      <p>Write from memory:</p>
      <div class="lines"><div class="line"></div></div>
      <p class="check">☐ I wrote it &nbsp; ☐ I said it out loud</p>
    </section>`;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Basic Norwegian worksheet — ${esc(dateStr)}</title>
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#16213a;max-width:760px;margin:24px auto;padding:0 20px;line-height:1.45}
  h1{font-size:1.7rem;margin-bottom:.2rem} h2{font-size:1.25rem;margin:.4rem 0}
  .muted{color:#5a6a86} .word{border:2px solid #dbe4f3;border-radius:16px;padding:14px 18px;margin:16px 0;page-break-inside:avoid}
  .trace{font-size:2.6rem;font-weight:700;letter-spacing:.06em;color:#b9c6de;border-bottom:3px solid #9db4d8;padding:.2em 0}
  .lines .line{height:3.2rem;border-bottom:3px solid #9db4d8}
  .check{font-size:1.05rem} small{color:#5a6a86;font-weight:600}
  @media print{body{margin:0} .noprint{display:none}}
</style></head><body>
<h1>✎ Basic Norwegian — today's worksheet</h1>
<p class="muted">${esc(dateStr)} · Very basic A1 · Slow is good. One word at a time.</p>
<p>Name: Sunil &nbsp;&nbsp; Date: ${esc(dateStr)}</p>
<section class="word">
  <h2>Letter of the day: ${esc(letter.upper)}${esc(letter.lower)}
  <small>Say: ${esc(letter.pron)} · ${esc(letter.example)} = ${esc(letter.exampleEn)}</small></h2>
  <p>Trace:</p>
  <div class="trace">${esc(letter.upper)} ${esc(letter.lower)} ${esc(letter.upper)} ${esc(letter.lower)} ${esc(letter.upper)} ${esc(letter.lower)}</div>
  <p>Write from memory:</p>
  <div class="lines"><div class="line"></div></div>
  <p class="check">☐ I wrote it &nbsp; ☐ I said it out loud</p>
</section>
${words.map((w, i) => wordBlock(w, "Word " + (i + 1))).join("")}
${weak && weak.length ? `<h1>↻ My weak words</h1>` + weak.map(w => wordBlock(w, "Weak word")).join("") : ""}
<p class="muted">Bra jobbet! Good work. Five minutes is enough.</p>
<p class="noprint muted">Print this page, or write on it with your S Pen or finger in a notes app.</p>
</body></html>`;
}
function renderPrintSheet() {
  const dateStr = today();
  const { letter, words } = todaysBasicSet(dateStr);
  const weak = weakReviewQueue(3);
  const html = printableWorksheetHtml(dateStr, letter, words, weak);
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <section class="card">
      <h1>🖨 Printable Worksheet</h1>
      <p class="meaning">Today's basic words on paper. Trace lines included.</p>
      <p>Letter <strong>${esc(letter.upper)}${esc(letter.lower)}</strong> +
      ${words.map(w => `<strong lang="nb">${esc(w.no)}</strong>`).join(", ")}
      ${weak.length ? `+ ${weak.length} weak word(s)` : ""}. Works offline — no internet needed.</p>
      <div class="btnrow">
        <button class="btn primary" id="downloadPrintBtn" type="button">⬇ Download printable worksheet (.html)</button>
        <button class="btn blue" id="printNowBtn" type="button">🖨 Print this page</button>
      </div>
      <p class="muted">Download, then open the file and print it — or write on it with
      <span data-write-with>${ww()}</span> in a notes app. Slow is good.</p>
    </section>
    <section class="card printpreview" aria-label="Worksheet preview">
      <h2>✎ Basic Norwegian — ${esc(dateStr)}</h2>
      <div class="printword">
        <h3>Letter: ${esc(letter.upper)}${esc(letter.lower)} <small>Say: ${esc(letter.pron)}</small></h3>
        <div class="printtrace">${esc(letter.upper)} ${esc(letter.lower)} ${esc(letter.upper)} ${esc(letter.lower)}</div>
        <div class="printline"></div>
      </div>
      ${words.concat(weak).map(w => `
      <div class="printword">
        <h3 lang="nb">${esc(w.no)} <small>= ${esc(w.en)} · Say: ${esc(w.pron)}</small></h3>
        <div class="printtrace" lang="nb">${esc(w.no)} ${esc(w.no)} ${esc(w.no)}</div>
        <div class="printline"></div>
        <div class="printline"></div>
        <p>☐ I wrote it &nbsp; ☐ I said it out loud</p>
      </div>`).join("")}
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  document.getElementById("downloadPrintBtn").addEventListener("click", () =>
    downloadText("basic-norwegian-worksheet-" + dateStr + ".html", html, "text/html;charset=utf-8"));
  document.getElementById("printNowBtn").addEventListener("click", () => window.print());
  window.scrollTo({ top: 0 });
}

/* ---------- Galaxy AI Companion (honest, no fake SDK) ---------- */
function renderGalaxy() {
  const B = basicData();
  const missions = B ? B.galaxyMissions : [];
  const suggested = galaxySuggested();
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <section class="card galaxycard">
      <p class="pill">Galaxy AI Companion · Basic A1</p>
      <h1>Use your S26 Ultra AI with Norwegian</h1>
      <p>Small, fun missions. Use a real Galaxy AI feature on your phone, then <strong>write here with <span data-write-with>${ww()}</span></strong>.</p>
      <div class="example">
        <div class="no">Honest note</div>
        <div class="muted">This web app cannot call Galaxy AI or Samsung SDK APIs directly.
        You use the phone feature next to the app, then mark the mission done yourself —
        the app cannot detect Galaxy AI use. Language availability can vary: check Norwegian
        is downloaded in <strong>Settings &gt; Galaxy AI</strong>. Some features use cloud processing;
        look for the “process data only on device” privacy option in Galaxy AI settings.</div>
      </div>
      ${suggested ? `<p class="meaning">Today's suggested mission: ${esc(suggested.title)}</p>
      <div class="btnrow"><button class="btn primary" id="suggestedBtn" type="button">Open today's mission</button></div>` : ""}
    </section>
    <section class="grid cols3 navcards">
      ${missions.map(m => `
        <button type="button" class="navcard" data-mission="${m.id}">
          <span class="sheeticon" aria-hidden="true">✦</span>
          <span><strong>${esc(m.title)}</strong>
          <small>${esc(m.feature)} · ${esc(m.sub)}${state.galaxyDone[m.id] === today() ? " ✓ done today" : state.galaxyDone[m.id] ? " ✓ done before" : ""}</small></span>
        </button>`).join("")}
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  const sb = document.getElementById("suggestedBtn");
  if (sb && suggested) sb.addEventListener("click", () => renderGalaxyMission(suggested.id));
  $app.querySelectorAll("[data-mission]").forEach(b => b.addEventListener("click", () => renderGalaxyMission(b.dataset.mission)));
  window.scrollTo({ top: 0 });
}
function galaxyWriteBlock(word) {
  return `<h2>Now write with <span data-write-with>${ww()}</span></h2>
    <p>Write: <strong lang="nb">${esc(word)}</strong></p>
    <div id="galaxyCanvas"></div>`;
}
function renderGalaxyMission(id) {
  const B = basicData();
  const m = (B.galaxyMissions || []).find(x => x.id === id);
  if (!m) { go("galaxy"); return; }
  const word = m.words[0];
  const item = basicWordByNo(word);
  let tools = "";
  if (m.id === "circle-search") {
    tools = `<h2>Big picture cards — circle one on your phone</h2>
      <div class="grid" style="grid-template-columns:1fr 1fr">
        ${m.words.map(w => { const it = basicWordByNo(w); return `
          <button type="button" class="tile galaxyword" data-word="${esc(w)}" style="min-height:150px">
            ${artIcon(it, "bigicon")}<span style="display:block;font-weight:800;font-size:1.3rem" lang="nb">${esc(w)}</span>
            <span class="muted">${esc(it.en)}</span>
          </button>`; }).join("")}
      </div>
      <p class="muted">Tap a card to choose your writing word. Then long-press home/navigation bar and circle the picture.</p>`;
  } else if (m.id === "interpreter") {
    tools = `<h2>Phrase cards — copy, say, listen, write</h2>
      ${(B.interpreterPhrases || []).map((p, i) => `
        <div class="example">
          <div class="no">${esc(p.en)}</div>
          <div lang="nb"><strong>${esc(p.no)}</strong> <span class="muted">(${esc(p.pron)})</span></div>
          <div class="btnrow">
            <button class="btn" type="button" data-copy-phrase="${i}">Copy English</button>
            <button class="btn blue" type="button" data-listen-phrase="${i}">🔊 Listen</button>
            <button class="btn" type="button" data-write-phrase="${i}">Write this one</button>
          </div>
        </div>`).join("")}`;
  } else if (m.id === "note-assist") {
    const todays = seededPick(basicPoolItems(), "words-" + today(), 3);
    tools = `<h2>Today's basic words</h2>
      ${todays.map(it => `<p><strong lang="nb">${esc(it.no)}</strong> (${esc(it.pron)}) — ${esc(it.en)}</p>`).join("")}
      <div class="btnrow">
        <button class="btn primary" id="copyWordsBtn" type="button">Copy today's basic words</button>
        <button class="btn" id="downloadTxtBtn" type="button">Download notes (.txt)</button>
        <button class="btn" id="downloadMdBtn" type="button">Download notes (.md)</button>
        <button class="btn blue" id="downloadPngBtn" type="button">Download handwriting PNG</button>
      </div>
      <p class="muted">Write a word below first, then download your handwriting picture if you like.</p>`;
  } else if (m.id === "sketch-image") {
    tools = `<h2>Draw: <span lang="nb">${esc(word)}</span> (${esc(item.en)})</h2>
      <p>Draw it big and simple with <span data-write-with>${ww()}</span>. Then download and use Sketch to Image / Drawing Assist.</p>
      <div id="sketchSlot"></div>
      <div class="btnrow"><button class="btn primary" id="downloadSketchBtn" type="button">Download my drawing (PNG)</button></div>
      <div class="btnrow">${m.words.map(w => `<button class="btn galaxyword" type="button" data-word="${esc(w)}">${esc(w)}</button>`).join("")}</div>`;
  } else if (m.id === "writing-assist") {
    tools = `<h2>Copy a basic sentence</h2>
      ${B.copySentences.slice(0, 4).map((s, i) => `
        <div class="example"><div class="no" lang="nb">${esc(s.no)}</div>
        <div class="muted">${esc(s.en)}</div>
        <div class="btnrow"><button class="btn" type="button" data-copy-sentence="${i}">Copy sentence</button>
        <button class="btn" type="button" data-write-sentence="${i}">Write this one</button></div></div>`).join("")}`;
  } else if (m.id === "speak-transcript") {
    tools = `<h2>Record your voice</h2>
      <p>Say: <strong lang="nb">${esc(word)}</strong> (${esc(item.pron)}). No score — just listen.</p>
      <div class="btnrow">
        <button class="btn primary" id="recordBtn" type="button">● Record</button>
        <button class="btn" id="stopRecordBtn" type="button" disabled>■ Stop</button>
        <button class="btn blue" id="listenPhraseBtn" type="button">🔊 Listen first</button>
      </div>
      <p class="feedback" id="recordFb" aria-live="polite"></p>
      <div id="audioSlot"></div>
      <p class="muted" id="recognitionNote"></p>`;
  } else if (m.id === "photo-hunt") {
    tools = `<h2>Your photo + Norwegian word</h2>
      <p>Take a photo of a real thing, then write its Norwegian name over it.</p>
      <div class="btnrow">
        <label class="btn primary" for="photoInput">📷 Take / pick photo</label>
        <input id="photoInput" type="file" accept="image/*" capture="environment" hidden>
        ${m.words.map(w => `<button class="btn galaxyword" type="button" data-word="${esc(w)}">${esc(w)}</button>`).join("")}
      </div>
      <div class="photostage" id="photoStage">
        <p class="muted" id="photoHint">Your photo will show here. Then write over it with <span data-write-with>${ww()}</span>.</p>
        <canvas id="photoCanvas" aria-label="Write over your photo with S Pen or finger"></canvas>
      </div>
      <div class="btnrow">
        <button class="btn" id="photoClearBtn" type="button">Clear writing</button>
        <button class="btn blue" id="photoSaveBtn" type="button">Save picture (PNG)</button>
      </div>`;
  } else if (m.id === "now-brief") {
    tools = `<div class="example"><div class="no">Your morning routine</div>
      <div class="muted">Now Brief → open this app → Today's Basic Writing (5 minutes) → one Galaxy AI mission if you feel like it.</div></div>
      <div class="btnrow"><button class="btn primary" id="todayWriteBtn2" type="button">Do Today's Basic Writing</button></div>`;
  }
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Galaxy AI missions</button>
    <section class="card galaxycard">
      <p class="pill">${esc(m.feature)}</p>
      <h1>${esc(m.title)}</h1>
      <p class="meaning">${esc(m.sub)}</p>
      ${artMascot("fox", "happy", "dashmascot")}
      <ol class="missionsteps">
        ${m.steps.map(s => `<li>${esc(s)}</li>`).join("")}
      </ol>
      <p class="muted">Check Norwegian is downloaded in Settings &gt; Galaxy AI if a feature cannot find it.
      Some features use cloud processing — look for “process data only on device” in Galaxy AI settings.</p>
    </section>
    <section class="card">
      ${tools}
      <div id="galaxyWrite">${galaxyWriteBlock(word)}</div>
      <div class="btnrow">
        <button class="btn blue" id="galaxyListenBtn" type="button">🔊 Listen to the word</button>
        <button class="btn good" id="galaxyDoneBtn" type="button">✓ I did it — mark done</button>
      </div>
      <p class="muted">Honest mark: the app cannot detect Galaxy AI use. You mark it done yourself.
      ${state.galaxyDone[m.id] === today() ? "Already done today — practice again, no extra XP." : "+10 XP first time today."}</p>
    </section>`;
  document.getElementById("backBtn").addEventListener("click", () => go("galaxy"));
  let writeWord = word;
  let writePad = makeCanvas("", { expected: writeWord });
  document.getElementById("galaxyCanvas").appendChild(writePad.el);
  const setWriteWord = (w) => {
    writeWord = w;
    const block = document.getElementById("galaxyWrite");
    block.innerHTML = galaxyWriteBlock(w);
    writePad = makeCanvas("", { expected: w });
    document.getElementById("galaxyCanvas").appendChild(writePad.el);
  };
  $app.querySelectorAll(".galaxyword").forEach(b => b.addEventListener("click", () => setWriteWord(b.dataset.word)));
  document.getElementById("galaxyListenBtn").addEventListener("click", () => {
    const it = basicWordByNo(writeWord);
    speak(writeWord, it.pron);
  });
  document.getElementById("galaxyDoneBtn").addEventListener("click", () => {
    const firstToday = state.galaxyDone[m.id] !== today();
    state.galaxyDone[m.id] = today();
    markWord(writeWord, "known");
    markStudyDay(); saveState();
    if (firstToday) addXP(10, m.title);
    toast(firstToday ? "Mission done. Bra!" : "Mission done again. Good practice!");
    go("galaxy");
  });

  if (m.id === "interpreter") {
    $app.querySelectorAll("[data-copy-phrase]").forEach(b => b.addEventListener("click", () => {
      copyText(B.interpreterPhrases[Number(b.dataset.copyPhrase)].en, "English copied. Paste or say it in Interpreter.");
    }));
    $app.querySelectorAll("[data-listen-phrase]").forEach(b => b.addEventListener("click", () => {
      const p = B.interpreterPhrases[Number(b.dataset.listenPhrase)];
      speak(p.no, p.pron);
    }));
    $app.querySelectorAll("[data-write-phrase]").forEach(b => b.addEventListener("click", () => {
      setWriteWord(B.interpreterPhrases[Number(b.dataset.writePhrase)].no);
    }));
  }
  if (m.id === "note-assist") {
    const todays = seededPick(basicPoolItems(), "words-" + today(), 3);
    const plain = "My basic Norwegian words — " + today() + "\n\n" +
      todays.map(it => `${it.no} (${it.pron}) = ${it.en}\n${it.example} (${it.exampleEn})`).join("\n\n") +
      "\n\nHei, jeg heter Sunil. Jeg bor i Jessheim. Jeg lærer norsk.";
    const md = "# My basic Norwegian words — " + today() + "\n\n" +
      todays.map(it => `- **${it.no}** (${it.pron}) = ${it.en}\n  - ${it.example} (${it.exampleEn})`).join("\n") +
      "\n\nHei, jeg heter Sunil. Jeg bor i Jessheim. Jeg lærer norsk.\n";
    document.getElementById("copyWordsBtn").addEventListener("click", () =>
      copyText(plain, "Today's basic words copied. Paste them in Samsung Notes."));
    document.getElementById("downloadTxtBtn").addEventListener("click", () =>
      downloadText("basic-norwegian-" + today() + ".txt", plain));
    document.getElementById("downloadMdBtn").addEventListener("click", () =>
      downloadText("basic-norwegian-" + today() + ".md", md, "text/markdown;charset=utf-8"));
    document.getElementById("downloadPngBtn").addEventListener("click", () => writePad.downloadPNG());
  }
  if (m.id === "sketch-image") {
    const sketchPad = makeCanvas("", { free: true });
    document.getElementById("sketchSlot").appendChild(sketchPad.el);
    document.getElementById("downloadSketchBtn").addEventListener("click", () => sketchPad.downloadPNG());
  }
  if (m.id === "writing-assist") {
    $app.querySelectorAll("[data-copy-sentence]").forEach(b => b.addEventListener("click", () => {
      copyText(B.copySentences[Number(b.dataset.copySentence)].no, "Sentence copied. Check it with Writing Assist.");
    }));
    $app.querySelectorAll("[data-write-sentence]").forEach(b => b.addEventListener("click", () => {
      setWriteWord(B.copySentences[Number(b.dataset.writeSentence)].no);
    }));
  }
  if (m.id === "speak-transcript") {
    const fb = document.getElementById("recordFb");
    const note = document.getElementById("recognitionNote");
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    note.textContent = SR
      ? "Your browser offers speech recognition. It may try Norwegian (nb-NO) when you record — honest try only, no pronunciation score."
      : "Browser speech recognition is not available here. Use Samsung Voice Recorder Transcript Assist if you want text.";
    let recorder = null, chunks = [], recognition = null;
    document.getElementById("listenPhraseBtn").addEventListener("click", () => speak(word, item.pron));
    document.getElementById("recordBtn").addEventListener("click", async () => {
      if (!navigator.mediaDevices || !window.MediaRecorder) {
        fb.textContent = "Recording is not available in this browser. Use Samsung Voice Recorder instead.";
        fb.className = "feedback bad";
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        chunks = [];
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
        recorder.onstop = () => {
          stream.getTracks().forEach(t => t.stop());
          const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
          const url = URL.createObjectURL(blob);
          document.getElementById("audioSlot").innerHTML =
            `<audio controls src="${url}" style="width:100%;margin-top:1rem"></audio>
             <p class="muted">Listen to yourself. Try again slow. No score.</p>`;
          document.getElementById("recordBtn").disabled = false;
          document.getElementById("stopRecordBtn").disabled = true;
        };
        recorder.start();
        fb.textContent = "Recording… say: " + word;
        fb.className = "feedback ok";
        document.getElementById("recordBtn").disabled = true;
        document.getElementById("stopRecordBtn").disabled = false;
        if (SR) {
          try {
            recognition = new SR();
            recognition.lang = "nb-NO";
            recognition.interimResults = false;
            recognition.onresult = e => {
              const text = e.results[0][0].transcript;
              note.textContent = "Browser heard (nb-NO try): “" + text + "”. Compare with: " + word;
            };
            recognition.onerror = () => {
              note.textContent = "Browser speech recognition did not work here. No problem — just listen to your recording.";
            };
            recognition.start();
          } catch (e) { /* honest fallback already shown */ }
        }
      } catch (e) {
        fb.textContent = "Microphone permission was not given. You can still listen, write, or use Samsung Voice Recorder.";
        fb.className = "feedback bad";
      }
    });
    document.getElementById("stopRecordBtn").addEventListener("click", () => {
      if (recorder && recorder.state !== "inactive") recorder.stop();
      if (recognition) { try { recognition.stop(); } catch (e) {} }
    });
  }
  if (m.id === "photo-hunt") {
    const stage = document.getElementById("photoStage");
    const canvas = document.getElementById("photoCanvas");
    const ctx = canvas.getContext("2d");
    let img = null, strokes = [], current = null, drawing = false;
    function sizePhotoCanvas() {
      const w = stage.clientWidth || 640;
      const h = img ? Math.round(w * img.naturalHeight / img.naturalWidth) : 360;
      canvas.width = w; canvas.height = Math.min(h, 720);
      canvas.style.width = "100%"; canvas.style.height = canvas.height + "px";
      redrawPhoto();
    }
    function redrawPhoto() {
      ctx.fillStyle = "#eef2f9";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (img) ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.lineWidth = 5; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.strokeStyle = "#d81e42";
      for (const stroke of strokes.concat(current ? [current] : [])) {
        if (stroke.length < 2) continue;
        ctx.beginPath();
        ctx.moveTo(stroke[0].x, stroke[0].y);
        for (const p of stroke.slice(1)) ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
    }
    sizePhotoCanvas();
    document.getElementById("photoInput").addEventListener("change", e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      img = new Image();
      img.onload = () => {
        document.getElementById("photoHint").textContent =
          "Now write the Norwegian word over your photo with " + ww() + ".";
        strokes = []; current = null;
        sizePhotoCanvas();
      };
      img.src = url;
    });
    function photoPoint(e) {
      const r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * canvas.width / r.width,
               y: (e.clientY - r.top) * canvas.height / r.height };
    }
    canvas.addEventListener("pointerdown", e => {
      if (drawing) return; // ignore extra touches while drawing
      if (!pointerAllowed(e.pointerType, state.inputMode)) {
        if (e.pointerType === "touch" && !state.inputHintSeen) {
          state.inputHintSeen = true; saveState();
          toast("No S Pen? Tap Finger touch on the writing toolbar, then write over your photo.");
        }
        return;
      }
      e.preventDefault();
      drawing = true; current = [photoPoint(e)];
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });
    canvas.addEventListener("pointermove", e => {
      if (!drawing) return;
      e.preventDefault();
      current.push(photoPoint(e));
      redrawPhoto();
    });
    const endPhoto = () => {
      if (!drawing) return;
      drawing = false;
      if (current && current.length > 1) strokes.push(current);
      current = null;
      redrawPhoto();
    };
    canvas.addEventListener("pointerup", endPhoto);
    canvas.addEventListener("pointercancel", endPhoto);
    document.getElementById("photoClearBtn").addEventListener("click", () => {
      strokes = []; current = null; redrawPhoto();
    });
    document.getElementById("photoSaveBtn").addEventListener("click", () => {
      const name = "photo-word-" + writeWord + ".png";
      if (canvas.toBlob) canvas.toBlob(blob => {
        if (blob) shareOrDownloadFile(name, blob);
        else anchorDownload(name, canvas.toDataURL("image/png"));
      }, "image/png");
      else anchorDownload(name, canvas.toDataURL("image/png"));
      toast("Picture ready. Try Photo Assist in Gallery if you like.");
    });
  }
  if (m.id === "now-brief") {
    const b = document.getElementById("todayWriteBtn2");
    if (b) b.addEventListener("click", () => go("todaywriting"));
  }
  window.scrollTo({ top: 0 });
}

/* ---------- Theme + init ---------- */
function applyTheme() {
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = state.theme || (prefersDark ? "dark" : "light");
  document.documentElement.dataset.theme = theme;
}
document.getElementById("themeBtn").addEventListener("click", () => {
  state.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  saveState();
  applyTheme();
});
applyTheme();
applyLargerText();
updateNavMode();
window.addEventListener("popstate", e => {
  const v = e.state && e.state.view;
  go(typeof v === "string" ? v : "home", { fromHistory: true });
});
go("home", { replace: true });
/* v10 local: offline app shell. Only on http/https — file:// keeps
   working exactly as before, with no registration attempt or error. */
if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => { /* offline is a bonus, never a blocker */ });
  });
}
