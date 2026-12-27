"use strict";
/* S Pen Norwegian — plain JS, no dependencies. Progress in localStorage. */
const $app = document.getElementById("app");
const $toast = document.getElementById("toast");
const LS_KEY = "spen-norwegian-v1";
const LESSONS = window.COURSE.lessons;
const PHRASES = window.COURSE.phrases;

let state = loadState();
let fingerWrite = false;

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      return { completed: s.completed || {}, words: s.words || {}, studyDays: s.studyDays || [], theme: s.theme || "" };
    }
  } catch (e) { /* fresh start */ }
  return { completed: {}, words: {}, studyDays: [], theme: "" };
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

/* ---------- Writing canvas: S Pen / mouse / optional finger ---------- */
function makeCanvas(guideText) {
  const wrap = document.createElement("div");
  const box = document.createElement("div");
  box.className = "canvaswrap";
  const guide = document.createElement("div");
  guide.className = "guide";
  guide.textContent = guideText || "";
  guide.style.fontSize = guideText && guideText.length > 24 ? "2rem" : guideText && guideText.length > 12 ? "2.8rem" : "3.6rem";
  const hint = document.createElement("div");
  hint.className = "canvashint";
  hint.textContent = "✎ Take out your S Pen and write on the lines";
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-label", "Writing area. Use S Pen or mouse to write.");
  box.append(guide, hint, canvas);

  const toolbar = document.createElement("div");
  toolbar.className = "btnrow";
  const undoBtn = document.createElement("button");
  undoBtn.type = "button"; undoBtn.className = "btn"; undoBtn.textContent = "↩ Undo";
  const clearBtn = document.createElement("button");
  clearBtn.type = "button"; clearBtn.className = "btn"; clearBtn.textContent = "Clear";
  const toggle = document.createElement("label");
  toggle.className = "toggle";
  const toggleInput = document.createElement("input");
  toggleInput.type = "checkbox";
  toggleInput.checked = fingerWrite;
  toggleInput.addEventListener("change", () => { fingerWrite = toggleInput.checked; });
  toggle.append(toggleInput, document.createTextNode("Finger write"));
  toolbar.append(undoBtn, clearBtn, toggle);
  wrap.append(box, toolbar);

  const ctx = canvas.getContext("2d");
  const strokes = [];
  let current = null;
  let activePointer = null;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(rect.width * dpr));
    canvas.height = Math.max(1, Math.round(rect.height * dpr));
    redraw();
  }
  function redraw() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--text").trim() || "#16213a";
    for (const stroke of strokes) drawStroke(stroke, rect);
    if (current) drawStroke(current, rect);
  }
  function drawStroke(stroke, rect) {
    const pts = stroke.points;
    if (!pts.length) return;
    if (pts.length === 1) {
      ctx.beginPath();
      ctx.arc(pts[0].x * rect.width, pts[0].y * rect.height, lineWidth(pts[0].p, rect) / 2, 0, Math.PI * 2);
      ctx.fillStyle = ctx.strokeStyle; ctx.fill();
      return;
    }
    for (let i = 1; i < pts.length; i++) {
      ctx.beginPath();
      ctx.lineWidth = lineWidth((pts[i - 1].p + pts[i].p) / 2, rect);
      ctx.moveTo(pts[i - 1].x * rect.width, pts[i - 1].y * rect.height);
      ctx.lineTo(pts[i].x * rect.width, pts[i].y * rect.height);
      ctx.stroke();
    }
  }
  function lineWidth(pressure, rect) {
    const base = Math.max(2.2, rect.width / 220);
    const p = pressure > 0 ? pressure : 0.5;
    return base * (0.55 + p * 1.5);
  }
  function pointFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
      p: e.pointerType === "pen" ? (e.pressure || 0.5) : 0.5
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
    canvas.setPointerCapture(e.pointerId);
    current = { points: [pointFromEvent(e)] };
    redraw();
  });
  canvas.addEventListener("pointermove", e => {
    if (!current || e.pointerId !== activePointer) return;
    e.preventDefault();
    const events = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of events) current.points.push(pointFromEvent(ev));
    redraw();
  });
  function endStroke(e) {
    if (!current || e.pointerId !== activePointer) return;
    strokes.push(current);
    current = null;
    activePointer = null;
    redraw();
  }
  canvas.addEventListener("pointerup", endStroke);
  canvas.addEventListener("pointercancel", endStroke);
  undoBtn.addEventListener("click", () => { strokes.pop(); redraw(); });
  clearBtn.addEventListener("click", () => { strokes.length = 0; redraw(); });

  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  window.addEventListener("orientationchange", () => setTimeout(resize, 60));
  requestAnimationFrame(resize);

  return {
    el: wrap,
    hasInk: () => strokes.length > 0 || Boolean(current),
    setGuide: t => { guide.textContent = t || ""; },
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
  const plan = next
    ? `Lesson ${next.id}: ${next.title} — learn ${next.items.length} words, trace and write each one, then a small quiz.`
    : "All 30 lessons done. Review weak words and use your phrasebook.";
  $app.innerHTML = `
    <section class="hero">
      <h1>Hei, Sunil! Learn Norwegian from zero 🇳🇴</h1>
      <p>One small lesson at a time. Learn a word, <strong>trace it with your S Pen</strong>, write it from memory, then a small quiz. On PC, use mouse and keyboard.</p>
      <div class="btnrow">
        ${next ? `<button class="btn primary" id="startBtn" type="button">${done === 0 ? "▶ Start Lesson 1" : `▶ Continue: Lesson ${next.id}`}</button>` : ""}
        <button class="btn" id="phraseBtn" type="button">My phrases</button>
      </div>
    </section>
    <section class="card">
      <h2>Today's 5-minute plan</h2>
      <p>${esc(plan)}${weak ? ` Then review ${weak} weak word${weak === 1 ? "" : "s"}.` : ""}</p>
      <div class="progressbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><div style="width:${pct}%"></div></div>
      <p class="muted">${pct}% of the course done</p>
    </section>
    <section class="grid cols4">
      <div class="card stat"><div class="num">${pct}%</div><div class="label">Progress</div></div>
      <div class="card stat"><div class="num">${done}/30</div><div class="label">Lessons done</div></div>
      <div class="card stat"><div class="num">${state.studyDays.length}</div><div class="label">Study days</div></div>
      <div class="card stat"><div class="num">${weak}</div><div class="label">Weak words</div></div>
    </section>
    <section class="card">
      <h2>Lesson map</h2>
      <p class="muted">Lessons unlock in order. Do not hurry — finish one lesson well, then the next.</p>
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
      <div class="btnrow"><button class="btn" id="resetBtn" type="button">Reset progress</button></div>
    </section>`;
  if (next) document.getElementById("startBtn").addEventListener("click", () => startLesson(next.id));
  document.getElementById("phraseBtn").addEventListener("click", () => go("phrasebook"));
  $app.querySelectorAll("[data-lesson]").forEach(b => b.addEventListener("click", () => startLesson(Number(b.dataset.lesson))));
  document.getElementById("resetBtn").addEventListener("click", () => {
    if (confirm("Reset all progress? Lessons, weak words and study days will be cleared. This cannot be undone.")) {
      const theme = state.theme;
      state = { completed: {}, words: {}, studyDays: [], theme };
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
      <section class="card">
        <div class="bigword" lang="nb">${esc(item.no)}</div>
        <div class="pron">Say: ${esc(item.pron)}</div>
        <div class="meaning">${esc(item.en)}</div>
        <div class="example"><div class="no" lang="nb">${esc(item.example)}</div><div class="muted">${esc(item.exampleEn)}</div></div>
        <div class="btnrow">
          <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
          <button class="btn primary" id="nextBtn" type="button">Trace it with S Pen →</button>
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
        <p class="muted">Honest check: the app cannot read your handwriting. Compare yourself, then choose.</p>
      </section>`;
    const pad = makeCanvas("");
    document.getElementById("canvasSlot").appendChild(pad.el);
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
  state.completed[lesson.id] = {
    score: Math.max(score, prev ? prev.score : 0),
    total: quiz.length,
    date: today()
  };
  markStudyDay();
  saveState();
  const nextId = nextLessonId();
  $app.innerHTML = `
    <section class="hero">
      <h1>🎉 Lesson ${lesson.id} done!</h1>
      <p>Quiz score: <strong>${score} / ${quiz.length}</strong>. ${score === quiz.length ? "Perfect — veldig bra!" : "Good work. Weak words will come back in Review."}</p>
      <p>Progress saved in this browser.</p>
      <div class="btnrow">
        ${nextId ? `<button class="btn primary" id="nextLessonBtn" type="button">Next: Lesson ${nextId} →</button>` : ""}
        <button class="btn" id="homeBtn" type="button">Home</button>
        <button class="btn" id="reviewBtn" type="button">Review weak words (${weakWords().length})</button>
      </div>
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
        : `<div><div class="bigword" lang="nb">${esc(item.no)}</div><p class="muted">What does it mean? Tap to see.</p></div>`}
    </section>
    <div class="btnrow">
      <button class="btn blue" id="listenBtn" type="button">🔊 Listen</button>
      <button class="btn good" id="knowBtn" type="button">✓ I know it</button>
      <button class="btn" id="stillBtn" type="button">↻ Still learning</button>
    </div>`;
  const flip = () => { flash.flipped = !flash.flipped; renderFlashcards(); };
  document.getElementById("flashCard").addEventListener("click", flip);
  document.getElementById("flashCard").addEventListener("keydown", e => {
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
  });
  document.getElementById("listenBtn").addEventListener("click", () => speak(item.no, item.pron));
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
