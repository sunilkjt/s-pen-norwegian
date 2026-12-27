"use strict";
/* S Pen Norwegian — plain JS, no dependencies. Progress in localStorage. */
const $app = document.getElementById("app");
const $toast = document.getElementById("toast");
const LS_KEY = "spen-norwegian-v1";
const LESSONS = window.COURSE.lessons;
const PHRASES = window.COURSE.phrases;

let state = loadState();
let fingerWrite = false;

function freshState(theme) {
  return { completed: {}, words: {}, studyDays: [], theme: theme || "",
    xp: 0, badges: [], dailyDone: "", gameWins: 0, storyDone: {}, grammarDone: {}, exploreSeen: {},
    mode: "basic", step0: { letters: {}, numbers: {}, phrases: {} },
    writing: { done: {}, counts: {} }, basicDailyDone: "", galaxyDone: {} };
}
function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      const base = freshState(s.theme || "");
      // v1 -> v2 migration: keep completed/words/studyDays/theme exactly, add new fields.
      return Object.assign(base, {
        completed: s.completed || {}, words: s.words || {}, studyDays: s.studyDays || [],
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
        galaxyDone: s.galaxyDone || {}
      });
    }
  } catch (e) { /* fresh start */ }
  return freshState("");
}
function saveState() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* storage full/blocked */ }
  updateBadge();
}
function today() { return new Date().toISOString().slice(0, 10); }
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
  { id: "storyteller", label: "Story reader", test: () => Object.keys(state.storyDone || {}).length >= 1 }
];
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
  const days = new Set(state.studyDays);
  let streak = 0;
  const d = new Date();
  if (!days.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  while (days.has(d.toISOString().slice(0, 10))) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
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
    const laterOnly = ["explore", "stories", "grammar", "flashcards", "phrasebook"].includes(v);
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
function speak(text, pron) {
  pickVoice();
  if (!("speechSynthesis" in window) || !nbVoice) {
    toast("No Norwegian voice on this device. Say it like: " + (pron || text));
    return false;
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = nbVoice;
  u.lang = nbVoice.lang;
  u.rate = 0.82;
  speechSynthesis.speak(u);
  return true;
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
  guide.style.fontSize = guideText && guideText.length > 24 ? "2rem" : guideText && guideText.length > 12 ? "2.8rem" : "3.6rem";
  const hint = document.createElement("div");
  hint.className = "canvashint";
  hint.textContent = "✎ S Pen or mouse — write here";
  const hoverDot = document.createElement("div");
  hoverDot.className = "hoverdot";
  hoverDot.hidden = true;
  const canvas = document.createElement("canvas");
  if (opts.height) canvas.style.height = opts.height + "px";
  canvas.setAttribute("aria-label", "Writing area. Use S Pen or mouse to write.");
  box.append(guide, hint, canvas, hoverDot);

  const toolbar = document.createElement("div");
  toolbar.className = "btnrow canvastools";
  function toolBtn(label, cls) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn tool" + (cls ? " " + cls : ""); b.textContent = label;
    return b;
  }
  const undoBtn = toolBtn("↩ Undo");
  const redoBtn = toolBtn("↪ Redo");
  const eraserBtn = toolBtn("Eraser");
  eraserBtn.setAttribute("aria-pressed", "false");
  const clearBtn = toolBtn("Clear");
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
  const toggle = document.createElement("label");
  toggle.className = "toggle";
  const toggleInput = document.createElement("input");
  toggleInput.type = "checkbox";
  toggleInput.checked = fingerWrite;
  toggleInput.addEventListener("change", () => { fingerWrite = toggleInput.checked; });
  toggle.append(toggleInput, document.createTextNode("Finger write"));
  toolbar.append(undoBtn, redoBtn, eraserBtn, clearBtn, swatches, sizeLabel, toggle);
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
  function allowed(e) {
    if (e.pointerType === "pen" || e.pointerType === "mouse") return true;
    return fingerWrite; // touch/finger blocked by default = palm rejection
  }
  canvas.addEventListener("pointerdown", e => {
    if (!allowed(e) || activePointer !== null) return;
    e.preventDefault();
    activePointer = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    current = { points: [pointFromEvent(e)], colour: erasing ? "" : penColour, size: penSize, eraser: erasing };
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
    const a = document.createElement("a");
    a.download = filename || "s-pen-drawing.png";
    a.href = out.toDataURL("image/png");
    a.click();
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
function go(view) {
  currentView = view;
  setActiveNav();
  if (view === "home") renderHome();
  else if (view === "step0") renderStep0();
  else if (view === "writing") renderWritingSchool();
  else if (view === "todaywriting") renderTodayWriting();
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
document.querySelectorAll("[data-nav]").forEach(b => b.addEventListener("click", () => go(b.dataset.nav)));
document.getElementById("brandBtn").addEventListener("click", () => go("home"));
const modeBtnEl = document.getElementById("modeBtn");
if (modeBtnEl) modeBtnEl.addEventListener("click", () => setMode(isBasic() ? "full" : "basic"));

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
    ["games", "Games", "Match, listen, circle and connect with your S Pen", "fox"],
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
        <p>One small lesson at a time. Learn a word, <strong>trace it with your S Pen</strong>, write it from memory, play, then quiz. On PC, use mouse and keyboard.</p>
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
      const keepMode = state.mode;
      state = freshState(state.theme);
      state.mode = keepMode;
      saveState(); updateNavMode();
      toast("Progress reset. Start again at Step 0.");
      renderHome();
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
          <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
          <button class="btn primary" id="nextBtn" type="button">Trace it with S Pen →</button>
        </div>
        </div>
      </section>`;
    document.getElementById("listenBtn").addEventListener("click", () => speak(item.no, item.pron));
    document.getElementById("nextBtn").addEventListener("click", () => { session.phase = "trace"; renderItem(); });
  } else if (phase === "trace") {
    $app.innerHTML = `${head}
      <section class="card">
        <h2>Trace: <span lang="nb">${esc(item.no)}</span></h2>
        <p>Write over the faint letters with your S Pen. On PC, hold the mouse button and draw. Say it out loud: <strong>${esc(item.pron)}</strong></p>
        <div id="canvasSlot"></div>
        <div class="btnrow">
          <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
          <button class="btn primary" id="nextBtn" type="button">${isBasic() ? "Copy it yourself →" : "Write from memory →"}</button>
        </div>
        ${skipWritingHtml()}
      </section>`;
    document.getElementById("canvasSlot").appendChild(makeCanvas(item.no).el);
    document.getElementById("listenBtn").addEventListener("click", () => speak(item.no, item.pron));
    document.getElementById("nextBtn").addEventListener("click", () => { session.phase = isBasic() ? "copy" : "write"; renderItem(); });
    wireSkipWriting(isBasic() ? "copy" : "write");
  } else if (phase === "copy") {
    $app.innerHTML = `${head}
      <section class="card">
        <h2>Copy the word</h2>
        <p>Look at the word. Write it with your S Pen. No faint letters now.</p>
        <div class="bigword" lang="nb">${esc(item.no)}</div>
        <p class="pron">Say: ${esc(item.pron)} · ${esc(item.en)}</p>
        <div id="canvasSlot"></div>
        <div class="btnrow">
          <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
          <button class="btn primary" id="nextBtn" type="button">Write from memory →</button>
        </div>
        ${skipWritingHtml()}
      </section>`;
    document.getElementById("canvasSlot").appendChild(makeCanvas("").el);
    document.getElementById("listenBtn").addEventListener("click", () => speak(item.no, item.pron));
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
    $app.innerHTML = `<section class="card"><h1>Flashcards</h1>
      <p>No words yet. Finish Lesson 1 first, then your words appear here.</p>
      <div class="btnrow"><button class="btn primary" id="goLesson" type="button">Start Lesson 1</button></div></section>`;
    document.getElementById("goLesson").addEventListener("click", () => startLesson(1));
    return;
  }
  if (!flash || flash.done) flash = { items: shuffle(items), index: 0, flipped: false, done: false };
  const item = flash.items[flash.index];
  $app.innerHTML = `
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
    <h1>Review weak words</h1>
    <p class="muted">Word ${review.index + 1} of ${review.items.length}</p>
    <section class="card">
      <h2>Write in Norwegian: ${esc(item.en)}</h2>
      <p>Write it with your S Pen (or mouse), then show the answer and check yourself honestly.</p>
      <div id="canvasSlot"></div>
      <div id="answerSlot"></div>
      <div class="btnrow" id="reviewBtns"><button class="btn blue" id="showBtn" type="button">Show answer</button></div>
    </section>`;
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


/* ---------- Explore (v2) ---------- */
let explorePlace = "city";
function renderExplore() {
  const data = window.CONTENT && CONTENT.explore ? CONTENT.explore[explorePlace] : null;
  if (!data) { $app.innerHTML = '<section class="card"><h1>Explore</h1><p>Content loading…</p></section>'; return; }
  $app.innerHTML = `
    <h1>Explore</h1>
    <p class="muted">Tap a place in the picture. Learn the word, listen, then trace it with your S Pen.</p>
    <div class="btnrow" role="group" aria-label="Choose place">
      <button type="button" class="btn ${explorePlace === "city" ? "primary" : ""}" data-place="city">City</button>
      <button type="button" class="btn ${explorePlace === "house" ? "primary" : ""}" data-place="house">House</button>
    </div>
    <section class="card">
      <h2>${esc(data.title)}</h2>
      <div class="explorestage">
        ${artScene(data.scene, "explorescene")}
        ${data.hotspots.map(h => `<button type="button" class="hotspot ${state.exploreSeen[h.id] ? "seen" : ""}" style="left:${h.x}%;top:${h.y}%" data-hotspot="${esc(h.id)}" aria-label="${esc(h.no)} — ${esc(h.en)}"><span aria-hidden="true">${state.exploreSeen[h.id] ? "✓" : "?"}</span></button>`).join("")}
      </div>
      <div id="hotspotDetail"><p class="muted">Tap a glowing dot in the picture.</p></div>
    </section>`;
  $app.querySelectorAll("[data-place]").forEach(b => b.addEventListener("click", () => { explorePlace = b.dataset.place; renderExplore(); }));
  $app.querySelectorAll("[data-hotspot]").forEach(b => b.addEventListener("click", () => {
    const h = data.hotspots.find(x => x.id === b.dataset.hotspot);
    if (!h) return;
    const first = !state.exploreSeen[h.id];
    state.exploreSeen[h.id] = true;
    markStudyDay(); saveState();
    if (first) addXP(2, "New place: " + h.no);
    b.classList.add("seen");
    b.innerHTML = '<span aria-hidden="true">✓</span>';
    const item = { no: h.no, pron: h.pron, en: h.en, example: "", exampleEn: "" };
    document.getElementById("hotspotDetail").innerHTML = `
      <div class="learncard">${artIcon(item, "bigicon")}
        <div><div class="bigword" lang="nb">${esc(h.no)}</div>
        <div class="pron">Say: ${esc(h.pron)}</div><div class="meaning">${esc(h.en)}</div>
        <div class="btnrow">
          <button type="button" class="btn blue" id="hsListen">🔊 Listen</button>
          <button type="button" class="btn primary" id="hsTrace">✎ Trace it</button>
        </div><div id="hsCanvas"></div></div>
      </div>`;
    document.getElementById("hsListen").addEventListener("click", () => speak(h.no, h.pron));
    document.getElementById("hsTrace").addEventListener("click", () => {
      const slot = document.getElementById("hsCanvas");
      slot.innerHTML = "";
      slot.appendChild(makeCanvas(h.no).el);
      slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }));
  window.scrollTo({ top: 0 });
}

/* ---------- Stories (v2) ---------- */
let storyState = null;
function renderStories() {
  const stories = window.CONTENT ? CONTENT.stories : [];
  $app.innerHTML = `<h1>Stories</h1>
    <p class="muted">Short real conversations. Tap a line to listen. Show English when you need help.</p>
    <section class="grid cols3 navcards">
      ${stories.map(st => `<button type="button" class="navcard" data-story="${esc(st.id)}">
        ${artScene(st.scene, "navscene")}
        <span><strong>${esc(st.title)}</strong><small>${esc(st.intro)}${state.storyDone[st.id] ? " ✓ Done" : ""}</small></span>
      </button>`).join("")}
    </section>`;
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
  $app.innerHTML = `<h1>Grammar, visually</h1>
    <p class="muted">Small pictures, simple English, no hard grammar words.</p>
    <section class="grid cols2 navcards">
      ${mods.map(m => `<button type="button" class="navcard" data-grammar="${esc(m.id)}">
        ${artMascot(m.mascot, "thinking", "navmascot")}
        <span><strong>${esc(m.title)}</strong><small>${esc(m.intro)}${state.grammarDone[m.id] ? " ✓ Done" : ""}</small></span>
      </button>`).join("")}
    </section>`;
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
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
function basicWordByNo(no) {
  const k = String(no).toLowerCase();
  return basicPoolItems().find(it => it.no.toLowerCase() === k) ||
    { no, pron: "", en: no, example: "", exampleEn: "" };
}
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
  const day = Math.floor(Date.now() / 86400000);
  return B.galaxyMissions[day % B.galaxyMissions.length];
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
        <p>You know nothing yet? Perfect. Start slow. <strong>Write with your S Pen</strong> in almost every step. Slow is good.</p>
        ${modeToggleHtml()}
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
        <p>Five minutes: write <strong>1 letter + 3 words</strong>, then 1 circle/connect game. With your S Pen.</p>
        <p><span class="pill">Level ${lv.level}</span> <span class="pill">${lv.xp} XP</span>
           <span class="pill">${streak} day streak</span> <span class="pill">${a1done}/30 A1 lessons</span>
           ${weak ? `<span class="pill">${weak} weak word(s)</span>` : ""}</p>
        <div class="btnrow">
          <button class="btn blue" id="todayWriteBtn" type="button">${todayDone ? "Write again (practice)" : "✎ Start today's writing"}</button>
          ${weak ? `<button class="btn" data-goto="review" type="button">Review weak words</button>` : ""}
        </div>
      </div>
      ${artMascot("cat", "happy", "dashmascot")}
    </section>

    <section class="grid cols3 navcards">
      <button type="button" class="navcard" id="step0Card">
        ${artMascot("bird", "happy", "navmascot")}
        <span><strong>Start Here — Step 0</strong><small>Letters A–Å, numbers, hei and takk. Trace and write.</small></span>
      </button>
      <button type="button" class="navcard" data-goto="writing">
        ${artMascot("fox", "happy", "navmascot")}
        <span><strong>✎ S Pen Writing School</strong><small>Trace, copy, write from memory, listen &amp; write.</small></span>
      </button>
      <button type="button" class="navcard" data-goto="games">
        ${artMascot("viking", "happy", "navmascot")}
        <span><strong>Basic Games</strong><small>Match, listen, circle and connect. Only basic words.</small></span>
      </button>
    </section>

    ${mission ? `<section class="card galaxycard">
      <p class="pill">Galaxy AI Companion · optional fun</p>
      <h2>Today's phone mission: ${esc(mission.title)}</h2>
      <p>${esc(mission.sub)} Uses <strong>${esc(mission.feature)}</strong> on your S26 Ultra, then you write here with your S Pen.</p>
      <p class="muted">Honest note: this web app cannot call Galaxy AI directly. You use the phone feature next to the app, then mark it done yourself.</p>
      <div class="btnrow">
        <button class="btn primary" id="galaxyTodayBtn" type="button">Open today's mission</button>
        <button class="btn" data-goto="galaxy" type="button">All Galaxy AI missions</button>
      </div>
    </section>` : ""}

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
          <button class="btn" data-goto="explore" type="button">Explore (later)</button>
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
  $app.querySelectorAll("[data-goto]").forEach(b => b.addEventListener("click", () => go(b.dataset.goto)));
  $app.querySelectorAll("[data-lesson]").forEach(b => b.addEventListener("click", () => startLesson(Number(b.dataset.lesson))));
  document.getElementById("resetBtn").addEventListener("click", () => {
    if (confirm("Reset all progress? Lessons, XP, badges, Step 0, writing and study days will be cleared. This cannot be undone.")) {
      const keepMode = state.mode, keepTheme = state.theme;
      state = freshState(keepTheme);
      state.mode = keepMode;
      saveState(); updateNavMode();
      toast("Progress reset. Start again at Step 0.");
      renderHome();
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
      <p class="muted">Trace with your S Pen. Then write from memory. One at a time. Slow is good.</p>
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
    `Say: ${a.pron}. Example: ${a.example} = ${a.exampleEn}. Write with your S Pen.`,
    `<div class="bigword" style="text-align:center">${a.upper} ${a.lower}</div>
     <p style="text-align:center"><span lang="nb"><strong>${esc(a.example)}</strong></span> = ${esc(a.exampleEn)}</p>
     <div id="canvasSlot"></div>
     <div id="answerSlot"></div>
     <div class="btnrow" id="stepBtns">
       <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
       ${phase !== "memory"
         ? `<button class="btn primary" id="nextBtn" type="button">${phase === "big" ? "Trace small letter →" : "Write from memory →"}</button>`
         : `<button class="btn blue" id="showBtn" type="button">Show answer</button>`}
     </div>
     <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip writing this time</button></p>`);
  const pad = makeCanvas(guide, { expected: a.upper + a.lower });
  document.getElementById("canvasSlot").appendChild(pad.el);
  document.getElementById("listenBtn").addEventListener("click", () => speak(a.example, a.pron));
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
    `Norwegian: ${n.no}. Say: ${n.pron}. Means: ${n.en}. Write with your S Pen.`,
    `<div class="bigword" style="text-align:center">${n.n} · <span lang="nb">${esc(n.no)}</span></div>
     <div id="canvasSlot"></div>
     <div id="answerSlot"></div>
     <div class="btnrow" id="stepBtns">
       <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
       ${phase === "trace"
         ? `<button class="btn primary" id="nextBtn" type="button">Write from memory →</button>`
         : `<button class="btn blue" id="showBtn" type="button">Show answer</button>`}
     </div>
     <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip writing this time</button></p>`);
  const pad = makeCanvas(phase === "trace" ? `${n.n} ${n.no}` : "", { expected: n.no });
  document.getElementById("canvasSlot").appendChild(pad.el);
  document.getElementById("listenBtn").addEventListener("click", () => speak(n.no, n.pron));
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
    `${p.en}. Say: ${p.pron}. Write with your S Pen.`,
    `${phase === "trace" ? `<div class="bigword" lang="nb" style="text-align:center">${esc(p.no)}</div>` : `<p class="meaning" style="text-align:center">English: ${esc(p.en)}</p>`}
     <div id="canvasSlot"></div>
     <div id="answerSlot"></div>
     <div class="btnrow" id="stepBtns">
       <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
       ${phase === "trace"
         ? `<button class="btn primary" id="nextBtn" type="button">Write from memory →</button>`
         : `<button class="btn blue" id="showBtn" type="button">Show answer</button>`}
     </div>
     <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip writing this time</button></p>`);
  const pad = makeCanvas(phase === "trace" ? p.no : "", { expected: p.no });
  document.getElementById("canvasSlot").appendChild(pad.el);
  document.getElementById("listenBtn").addEventListener("click", () => speak(p.no, p.pron));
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
      <h1>✎ S Pen Writing School</h1>
      <p class="meaning">Write a little every day. Slow is good.</p>
      <p class="muted">Take out your S Pen. On PC, use the mouse. Honest check: you mark yourself.</p>
      <div class="btnrow" style="justify-content:center">
        <button class="btn primary" id="todayBtn" type="button">Today's Basic Writing</button>
        <button class="btn" id="step0Btn" type="button">Step 0 letters</button>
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
  document.getElementById("todayBtn").addEventListener("click", () => go("todaywriting"));
  document.getElementById("step0Btn").addEventListener("click", () => go("step0"));
  $app.querySelectorAll("[data-sheet]").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.sheet === "handflash") go("handflash");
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
  return [];
}
let sheetState = null;
function renderWorksheet(kind) {
  const B = basicData();
  const meta = B.worksheets.find(w => w.id === kind) || { title: "Writing", sub: "" };
  sheetState = { kind, title: meta.title, queue: worksheetQueue(kind), index: 0, score: 0,
    xpToday: state.writing.done[kind] !== today() };
  renderWorksheetItem();
}
function renderWorksheetItem() {
  const { kind, title, queue, index } = sheetState;
  if (index >= queue.length) { renderWorksheetFinish(); return; }
  const item = queue[index];
  const isTrace = item.mode === "trace";
  const isCopy = item.mode === "copy";
  const needsCheck = ["memory", "dictation", "missing"].includes(item.mode);
  let prompt = "";
  if (isTrace) prompt = `<p>Trace over the faint letters. Say it: <strong>${esc(item.pron)}</strong> · ${esc(item.en)}</p>`;
  else if (isCopy) prompt = `<p>Look. Then write the sentence under it.</p>
    <div class="bigword" lang="nb" style="font-size:clamp(1.6rem,6vw,2.4rem)">${esc(item.no)}</div>
    <p class="pron">Say: ${esc(item.pron)} · ${esc(item.en)}</p>`;
  else if (item.mode === "memory") prompt = `${artIcon(item, "bigicon")}
    <p class="meaning">English: ${esc(item.en)}</p><p>Write the Norwegian word from memory.</p>`;
  else if (item.mode === "dictation") prompt = `<p>Listen. Write the word you hear with your S Pen.</p>
    <p class="muted">No Norwegian voice? The pronunciation will show when you tap Listen.</p>`;
  else if (item.mode === "missing") prompt = `${artIcon(item, "bigicon")}
    <div class="bigword" style="letter-spacing:.08em">${esc(item.masked)}</div>
    <p class="meaning">${esc(item.en)}</p><p>Write the missing letter — or the whole word.</p>`;
  $app.innerHTML = `
    <button class="btn" id="backBtn" type="button">← Writing School</button>
    <section class="card">
      <h1>✎ ${esc(title)}</h1>
      <p class="muted">${index + 1} of ${queue.length} · Write with your S Pen. Slow is good.</p>
      ${prompt}
      <div id="canvasSlot"></div>
      <div id="answerSlot"></div>
      ${needsCheck ? `<label class="muted" for="typeInput" style="display:block;margin-top:1rem">Or type your answer to check:</label>
        <input class="typeinput" id="typeInput" type="text" autocomplete="off" autocapitalize="none" lang="nb" aria-label="Type your answer">
        <div class="btnrow">${["æ", "ø", "å"].map(ch => `<button type="button" class="btn" data-letter="${ch}" aria-label="Insert ${ch}">${ch}</button>`).join("")}</div>
        <p class="feedback" id="typeFb" aria-live="polite"></p>` : ""}
      <div class="btnrow" id="sheetBtns">
        <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
        ${needsCheck
          ? `<button class="btn" id="typeCheckBtn" type="button">Check typed</button>
             <button class="btn primary" id="showBtn" type="button">Show answer</button>`
          : `<button class="btn primary" id="nextBtn" type="button">${index + 1 < queue.length ? "Next →" : "Finish →"}</button>`}
      </div>
      <p class="muted"><button type="button" class="linkbtn" id="skipBtn">Skip writing this time</button></p>
    </section>`;
  const pad = makeCanvas(item.guide || "", { expected: item.no });
  document.getElementById("canvasSlot").appendChild(pad.el);
  document.getElementById("backBtn").addEventListener("click", () => go("writing"));
  document.getElementById("listenBtn").addEventListener("click", () => speak(item.speakText || item.no, item.pron));
  if (item.mode === "dictation") speak(item.no, item.pron);
  const advance = (gotIt) => {
    state.writing.counts[kind] = (state.writing.counts[kind] || 0) + 1;
    if (gotIt) sheetState.score += 1;
    saveState();
    sheetState.index += 1;
    renderWorksheetItem();
  };
  document.getElementById("skipBtn").addEventListener("click", () => advance(false));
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
    const ok = raw === item.no.toLowerCase() ||
      (item.missingLetter && raw === item.missingLetter.toLowerCase());
    if (!raw) { fb.textContent = "Type the word first — or show the answer and mark your writing."; fb.className = "feedback bad"; return; }
    if (ok) {
      fb.textContent = "✓ Correct! " + item.no + " = " + item.en;
      fb.className = "feedback ok";
      markWord(item.no, "known");
      document.getElementById("sheetBtns").innerHTML =
        `<button class="btn primary" id="nextBtn2" type="button">${index + 1 < queue.length ? "Next →" : "Finish →"}</button>`;
      document.getElementById("nextBtn2").addEventListener("click", () => advance(true));
    } else {
      const folded = item.no.toLowerCase().replace(/æ/g, "a").replace(/ø/g, "o").replace(/å/g, "a");
      fb.textContent = raw === folded && /[æøå]/.test(item.no)
        ? "So close! Use æ / ø / å, not a / o."
        : "✗ Not quite. Listen again, or show the answer.";
      fb.className = "feedback bad";
    }
  });
  const showBtn = document.getElementById("showBtn");
  if (showBtn) showBtn.addEventListener("click", () => {
    pad.setGuide(item.no);
    document.getElementById("answerSlot").innerHTML =
      `<div class="example"><div class="no" lang="nb">${esc(item.no)}</div>
       <div class="muted">Say: ${esc(item.pron)} · ${esc(item.en)}</div></div>
       <p class="muted">Compare with your writing. Be honest — it helps your review list.</p>`;
    document.getElementById("sheetBtns").innerHTML = `
      <button class="btn good" id="gotBtn" type="button">✓ I got it</button>
      <button class="btn" id="againBtn" type="button">↻ Try again later</button>`;
    document.getElementById("gotBtn").addEventListener("click", () => { markWord(item.no, "known"); advance(true); });
    document.getElementById("againBtn").addEventListener("click", () => { markWord(item.no, "weak"); advance(false); });
  });
  window.scrollTo({ top: 0 });
}
function renderWorksheetFinish() {
  const { kind, title, queue, score, xpToday } = sheetState;
  const firstToday = state.writing.done[kind] !== today();
  state.writing.done[kind] = today();
  markStudyDay(); saveState();
  if (firstToday && xpToday) addXP(10, title + " done");
  $app.innerHTML = `
    <section class="card" style="text-align:center">
      ${artMascot("fox", "proud", "dashmascot")}
      <h1>${esc(title)} — done!</h1>
      <p class="meaning">You wrote ${queue.length} item(s). Score: ${score} / ${queue.length}.</p>
      <p class="muted">${firstToday ? "+10 XP for today's worksheet." : "Practice again — no extra XP today. Still good writing!"}</p>
      <div class="btnrow" style="justify-content:center">
        <button class="btn primary" id="againBtn" type="button">Write more</button>
        <button class="btn blue" id="schoolBtn" type="button">Writing School</button>
        <button class="btn" id="homeBtn" type="button">Home</button>
      </div>
    </section>`;
  document.getElementById("againBtn").addEventListener("click", () => renderWorksheet(kind));
  document.getElementById("schoolBtn").addEventListener("click", () => go("writing"));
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
        ? `Draw a circle around <strong lang="nb">${esc(item.no)}</strong> (${esc(item.en)}) with your S Pen.`
        : `Draw a line from the picture to <strong lang="nb">${esc(item.no)}</strong> with your S Pen.`}
        On PC, use the mouse. You can also tap.</p>
      <div class="playstage" id="playStage">
        ${mode === "connect" ? `<div class="playsource" data-source="1" aria-label="Picture: ${esc(item.en)}">${artIcon(item, "bigicon")}<span>${esc(item.en)}</span></div>` : ""}
        <div class="playoptions">
          ${options.map(it => `<button type="button" class="tile playopt" data-no="${esc(it.no)}" lang="nb">${esc(it.no)}</button>`).join("")}
        </div>
        <canvas id="playCanvas" aria-label="Draw here with your S Pen"></canvas>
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
  let drawing = false, points = [];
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
    if (done) return;
    // Play stage accepts pen, mouse and finger (circling/connecting is a game).
    e.preventDefault();
    drawing = true; points = [stagePoint(e)];
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  });
  canvas.addEventListener("pointermove", e => {
    if (!drawing) return;
    e.preventDefault();
    points.push(stagePoint(e));
    drawStroke();
  });
  function endPlay(e) {
    if (!drawing) return;
    drawing = false;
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
function renderTodayWriting() {
  const B = basicData();
  const dateStr = today();
  const letter = seededPick(B.alphabet, "letter-" + dateStr, 1)[0];
  const words = seededPick(basicPoolItems().filter(it => it.no.split(/\s+/).length <= 2), "words-" + dateStr, 3);
  const playMode = (Math.floor(Date.now() / 86400000) % 2 === 0) ? "circle" : "connect";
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
          <button class="btn blue" id="schoolBtn" type="button">Writing School</button>
          <button class="btn" id="galaxyBtn" type="button">Galaxy AI mission</button>
        </div>
      </section>`;
    document.getElementById("homeBtn").addEventListener("click", () => go("home"));
    document.getElementById("schoolBtn").addEventListener("click", () => go("writing"));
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
      <p class="muted">Step ${step + 1} of ${totalSteps} · ${alreadyDone ? "Practice again — " : ""}Write with your S Pen. Slow is good.</p>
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
    btns.innerHTML = `<button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
      <button class="btn primary" id="nextBtn" type="button">Next: write 3 words →</button>`;
    document.getElementById("listenBtn").addEventListener("click", () => speak(letter.example, letter.pron));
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
    btns.innerHTML = `<button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
      <button class="btn primary" id="showBtn" type="button">Show answer</button>`;
    document.getElementById("listenBtn").addEventListener("click", () => speak(item.no, item.pron));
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
      <p class="muted">Step 5 of 5 · Last one. Write with your S Pen.</p>`;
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
      <p>Small, fun missions. Use a real Galaxy AI feature on your phone, then <strong>write with your S Pen here</strong>.</p>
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
  return `<h2>Now write with your S Pen</h2>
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
      <p>Draw it big and simple with your S Pen. Then download and use Sketch to Image / Drawing Assist.</p>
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
        <p class="muted" id="photoHint">Your photo will show here. Then write over it with your S Pen.</p>
        <canvas id="photoCanvas" aria-label="Write over your photo with your S Pen"></canvas>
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
          "Now write the Norwegian word over your photo with your S Pen.";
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
      if (e.pointerType === "touch" && !fingerWrite) return;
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
      const a = document.createElement("a");
      a.href = canvas.toDataURL("image/png");
      a.download = "photo-word-" + writeWord + ".png";
      document.body.appendChild(a); a.click(); a.remove();
      toast("Picture saved. Try Photo Assist in Gallery if you like.");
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
updateNavMode();
go("home");
