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
    xp: 0, badges: [], dailyDone: "", gameWins: 0, storyDone: {}, grammarDone: {}, exploreSeen: {} };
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
        grammarDone: s.grammarDone || {}, exploreSeen: s.exploreSeen || {}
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
function gamePool() {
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

/* ---------- Home ---------- */
function renderHome() {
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
      state = freshState(state.theme);
      saveState();
      toast("Progress reset. Start again at Lesson 1.");
      renderHome();
    }
  });
}

/* ---------- Lesson flow ---------- */
let session = null;
function startLesson(id) {
  const lesson = LESSONS.find(l => l.id === id);
  if (!lesson) return;
  currentView = "lesson";
  setActiveNav();
  session = { lesson, itemIndex: 0, phase: "learn", quiz: null, quizIndex: 0, score: 0 };
  markStudyDay();
  renderItem();
}
function stepsHtml(active) {
  const steps = [["learn", "1 Learn"], ["trace", "2 Trace ✎"], ["write", "3 Write ✎"], ["quiz", "4 Quiz"]];
  return `<div class="steps">${steps.map(([k, label]) => `<span class="${k === active ? "on" : ""}">${label}</span>`).join("")}</div>`;
}
function renderItem() {
  const { lesson, itemIndex, phase } = session;
  const item = lesson.items[itemIndex];
  const head = `
    <button class="btn" id="backBtn" type="button">← Home</button>
    <h1>Lesson ${lesson.id}: ${esc(lesson.title)}</h1>
    <p class="muted">Word ${itemIndex + 1} of ${lesson.items.length} · ${esc(lesson.goal)}</p>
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
          <button class="btn primary" id="nextBtn" type="button">Write from memory →</button>
        </div>
      </section>`;
    document.getElementById("canvasSlot").appendChild(makeCanvas(item.no).el);
    document.getElementById("listenBtn").addEventListener("click", () => speak(item.no, item.pron));
    document.getElementById("nextBtn").addEventListener("click", () => { session.phase = "write"; renderItem(); });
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
      </section>`;
    const pad = makeCanvas("", { expected: item.no });
    document.getElementById("canvasSlot").appendChild(pad.el);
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
      document.getElementById("gotBtn").addEventListener("click", () => { markWord(item.no, "known"); advanceItem(); });
      document.getElementById("againBtn").addEventListener("click", () => { markWord(item.no, "weak"); advanceItem(); });
    });
  }
  document.getElementById("backBtn").addEventListener("click", () => go("home"));
  window.scrollTo({ top: 0 });
}
function advanceItem() {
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
  for (const l of LESSONS) for (const it of l.items) {
    if (it[field] !== item[field] && !pool.includes(it[field])) pool.push(it[field]);
  }
  return shuffle(pool).slice(0, count);
}
function startQuiz() {
  const types = ["meaning", "listen", "type"];
  session.quiz = session.lesson.items.map((item, i) => ({ item, type: types[i % types.length] }));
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
  const nextId = nextLessonId();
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
go("home");
