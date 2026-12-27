"use strict";
/* S Pen Norwegian v2 — games.js
   Loaded after data.js, illustrations.js, content.js and before app.js.
   Only function declarations and constants at top level: no DOM access at
   load time, so this file can be loaded standalone (e.g. node --check /
   a stub harness) without crashing. All app.js globals ($app, state, esc,
   toast, shuffle, speak, makeCanvas, markWord, markStudyDay, saveState,
   go, addXP, gamePool, allItems, LESSONS, PHRASES, today, completeDaily)
   and window.ART / window.CONTENT are used at call time only, and every
   use is guarded so a missing helper degrades gracefully instead of
   breaking the game. No fake handwriting recognition anywhere: writing
   pads are for practice, answers are typed, tapped, drawn-around or
   self-marked honestly. */

/* ============================== helpers ============================== */

function g_esc(s) {
  var t = s === null || s === undefined ? "" : String(s);
  if (typeof esc === "function") return esc(t);
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function g_top() { if (typeof window !== "undefined" && window.scrollTo) window.scrollTo({ top: 0 }); }
function g_today() {
  if (typeof today === "function") { try { return today(); } catch (e) { /* fall through */ } }
  return new Date().toISOString().slice(0, 10);
}
function g_xp(n, why) { if (typeof addXP === "function") { try { addXP(n, why); } catch (e) {} } }
function g_mark(no, result) { if (typeof markWord === "function") { try { markWord(no, result); } catch (e) {} } }
function g_study() { if (typeof markStudyDay === "function") { try { markStudyDay(); } catch (e) {} } }
function g_toast(msg) { if (typeof toast === "function") { try { toast(msg); } catch (e) {} } }
var GAMES_VOICE_OK = null; /* null=unknown, false=no Norwegian voice (speak() toasts) */
function g_speak(item, explicit) {
  if (typeof speak !== "function" || !item) return false;
  if (GAMES_VOICE_OK === false && !explicit) return false;
  try {
    var ok = speak(item.no, item.pron) !== false;
    GAMES_VOICE_OK = ok;
    return ok;
  } catch (e) { return false; }
}
function g_art() { return (typeof window !== "undefined" && window.ART) ? window.ART : null; }
function g_content() { return (typeof window !== "undefined" && window.CONTENT) ? window.CONTENT : null; }

/* Seeded RNG: string hash (FNV-1a style) + mulberry32. */
function g_rng(seedStr) {
  var h = 2166136261 >>> 0, s = String(seedStr), i;
  for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  var a = h >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function g_shuffle(arr, rng) {
  var a = arr.slice(), r = rng || Math.random, i, j, tmp;
  for (i = a.length - 1; i > 0; i--) {
    j = Math.floor(r() * (i + 1)); tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}
function g_pick(pool, n, rng) { return g_shuffle(pool, rng).slice(0, Math.min(n, pool.length)); }
function g_distractors(target, pool, n, rng) {
  var rest = pool.filter(function (it) {
    return it && target && it.no.toLowerCase() !== target.no.toLowerCase() &&
           it.en.toLowerCase() !== target.en.toLowerCase();
  });
  return g_pick(rest, n, rng);
}

var GAMES_FALLBACK_POOL = [
  { no: "hei", pron: "hay", en: "hello", example: "Hei! Hvordan går det?", exampleEn: "Hello! How are you?" },
  { no: "takk", pron: "tahk", en: "thank you", example: "Takk for hjelpen.", exampleEn: "Thanks for the help." },
  { no: "vann", pron: "vahn", en: "water", example: "Jeg drikker vann.", exampleEn: "I drink water." },
  { no: "kaffe", pron: "KAH-feh", en: "coffee", example: "Jeg vil ha kaffe.", exampleEn: "I want coffee." },
  { no: "brød", pron: "brur", en: "bread", example: "Brødet er ferskt.", exampleEn: "The bread is fresh." },
  { no: "hus", pron: "hoos", en: "house", example: "Huset er stort.", exampleEn: "The house is big." },
  { no: "bok", pron: "book", en: "book", example: "Boken er ny.", exampleEn: "The book is new." },
  { no: "hund", pron: "hoon", en: "dog", example: "Hunden er snill.", exampleEn: "The dog is kind." },
  { no: "katt", pron: "kaht", en: "cat", example: "Katten sover.", exampleEn: "The cat sleeps." },
  { no: "sol", pron: "sool", en: "sun", example: "Solen skinner.", exampleEn: "The sun is shining." },
  { no: "måne", pron: "MAW-neh", en: "moon", example: "Månen er rund.", exampleEn: "The moon is round." },
  { no: "eple", pron: "EP-leh", en: "apple", example: "Eplet er rødt.", exampleEn: "The apple is red." },
  { no: "fisk", pron: "fisk", en: "fish", example: "Fisken svømmer.", exampleEn: "The fish swims." },
  { no: "bil", pron: "beel", en: "car", example: "Bilen er blå.", exampleEn: "The car is blue." }
];

function g_pool() {
  var raw = null;
  try { if (typeof gamePool === "function") raw = gamePool(); } catch (e) { raw = null; }
  if (!raw || !raw.length) { try { if (typeof allItems === "function") raw = allItems(); } catch (e) { raw = null; } }
  if ((!raw || !raw.length) && typeof LESSONS !== "undefined" && LESSONS) {
    raw = [];
    LESSONS.forEach(function (l) { (l.items || []).forEach(function (it) { raw.push(it); }); });
  }
  if (!raw || !raw.length) raw = GAMES_FALLBACK_POOL;
  var seen = {}, out = [];
  raw.forEach(function (it) {
    if (!it || !it.no || !it.en) return;
    var k = String(it.no).toLowerCase();
    if (seen[k]) return;
    seen[k] = true;
    out.push({ no: String(it.no), pron: it.pron || "", en: String(it.en),
               example: it.example || "", exampleEn: it.exampleEn || "" });
  });
  return out.length >= 6 ? out : GAMES_FALLBACK_POOL.slice();
}

/* Picture for an item: ART.iconFor when available, else a letter tile.
   hideLetters=true avoids leaking the Norwegian spelling (listen game). */
function g_icon(item, hideLetters) {
  var art = g_art(), svg = null;
  if (art && typeof art.iconFor === "function") {
    try { svg = art.iconFor(item); } catch (e) { svg = null; }
  }
  if (svg) return '<span class="iconbox" aria-hidden="true">' + svg + "</span>";
  var letters = hideLetters ? "?" :
    String(item.no).split(/\s+/).map(function (w) { return w.charAt(0); }).join("").slice(0, 2).toUpperCase();
  return '<span class="lettertile" aria-hidden="true">' + g_esc(letters) + "</span>";
}
function g_mascot() {
  var art = g_art(), svg = null;
  if (art && typeof art.mascot === "function") {
    try { svg = art.mascot("fox", "happy"); } catch (e) { svg = null; }
  }
  return svg ? '<div class="artwrap" aria-hidden="true">' + svg + "</div>" : "";
}

function g_wireNav() {
  if (typeof $app === "undefined" || !$app) return;
  var btns = $app.querySelectorAll("[data-gnav]");
  Array.prototype.forEach.call(btns, function (b) {
    if (b.dataset.gwired) return;
    b.dataset.gwired = "1";
    b.addEventListener("click", function () {
      if (typeof go === "function") go(b.getAttribute("data-gnav"));
    });
  });
}
function g_set(html) { $app.innerHTML = html; g_wireNav(); g_top(); }
function g_byId(id) { return document.getElementById(id); }
function g_on(id, ev, fn) { var el = g_byId(id); if (el) el.addEventListener(ev, fn); return el; }
function g_back(to, label) {
  return '<div class="btnrow"><button type="button" class="btn" data-gnav="' + to + '">← ' +
         g_esc(label || (to === "home" ? "Home" : "Games")) + "</button></div>";
}
function g_head(title, sub, scoreText) {
  return '<section class="card"><h1 style="margin:.2rem 0">' + g_esc(title) + "</h1>" +
    (sub ? '<p class="muted" style="margin:.2rem 0">' + g_esc(sub) + "</p>" : "") +
    '<div class="scorebar" style="margin-top:.6rem"><span class="pill" id="gScore">' +
    g_esc(scoreText || "") + "</span></div></section>";
}
function g_setScore(text) { var el = g_byId("gScore"); if (el) el.textContent = text; }
function g_shake(el) {
  if (el && el.animate) {
    try {
      el.animate([
        { transform: "translateX(0)" }, { transform: "translateX(-7px)" },
        { transform: "translateX(7px)" }, { transform: "translateX(-4px)" },
        { transform: "translateX(0)" }
      ], { duration: 320, easing: "ease-in-out" });
    } catch (e) {}
  }
}
function g_exampleHtml(item) {
  if (!item || !item.example) return "";
  return '<div class="example"><div class="no">' + g_esc(item.example) + "</div>" +
    (item.exampleEn ? '<div class="muted">' + g_esc(item.exampleEn) + "</div>" : "") + "</div>";
}
/* Shared finish screen. opts: {title, score, total, detail, again} */
function g_finish(opts) {
  g_study();
  var pct = opts.total ? Math.round((opts.score / opts.total) * 100) : 0;
  var msg = pct >= 90 ? "Excellent work!" : pct >= 60 ? "Good work — keep going!" :
            pct >= 30 ? "Nice try. Practice makes it stick." : "Good start. Try again and it will get easier.";
  g_set(
    '<section class="card" style="text-align:center">' + g_mascot() +
    "<h1>" + g_esc(opts.title || "Finished!") + "</h1>" +
    '<p class="bigword">' + opts.score + " / " + opts.total + "</p>" +
    '<p class="meaning">' + g_esc(msg) + "</p>" +
    (opts.detail ? '<p class="muted">' + g_esc(opts.detail) + "</p>" : "") +
    '<div class="btnrow" style="justify-content:center">' +
    '<button type="button" class="btn primary" id="gAgain">▶ Play again</button>' +
    '<button type="button" class="btn blue" data-gnav="games">Games hub</button>' +
    '<button type="button" class="btn" data-gnav="home">Home</button>' +
    "</div></section>"
  );
  g_on("gAgain", "click", function () { if (opts.again) opts.again(); });
}

/* ============================== games hub ============================== */

function renderGames() {
  var doneToday = false;
  try { doneToday = typeof state !== "undefined" && state && state.dailyDone === g_today(); } catch (e) {}
  var cards = [
    ["match", "Picture Match", "Tap a picture, then tap its Norwegian word. 6 pairs."],
    ["listen", "Listen & Pick", "Hear the word, pick the right picture. 6 rounds."],
    ["sentence", "Build the Sentence", "Tap the word cards in the right order. 5 rounds."],
    ["circle", "Circle the Word", "Draw a loop around the right word. 5 rounds."],
    ["connect", "Connect the Pairs", "Draw a line from each picture to its word. 4 pairs."],
    ["missing", "Missing Letter", "Write the missing letter. 6 rounds."]
  ];
  var basic = g_isBasic();
  var basicDoneToday = false;
  try { basicDoneToday = typeof state !== "undefined" && state && state.basicDailyDone === g_today(); } catch (e) {}
  var html = '<section class="card">' + g_mascot() +
    '<h1 style="margin:.2rem 0">' + (basic ? "Basic Games" : "Games") + '</h1>' +
    '<p class="muted">' + (basic
      ? "Only very basic A1 words. Circle and connect by writing. Slow is good."
      : "Short games with S Pen, finger or mouse. Words come from your lessons. Earn XP as you play.") + "</p>" +
    '<div class="btnrow">' +
    '<button type="button" class="btn primary" id="gDailyBtn">' +
    (basic ? "✎ Today's Basic Writing" + (basicDoneToday ? " ✓ done today" : "")
           : "★ Daily Challenge" + (doneToday ? " ✓ done today" : "")) + "</button>" +
    (basic ? '<button type="button" class="btn blue" data-gnav="writing">✎ Writing School</button>' : "") +
    '<button type="button" class="btn blue" id="gFreeBtn">✎ Free Draw</button>' +
    '<button type="button" class="btn good" id="gFlashBtn">Handwritten Flashcards</button>' +
    "</div></section>" +
    '<div class="gamegrid" style="margin-top:1rem">';
  cards.forEach(function (c) {
    html += '<div class="gamecard card" style="margin-top:0"><h2 style="margin:.2rem 0">' + g_esc(c[1]) +
      '</h2><p class="muted">' + g_esc(c[2]) + '</p>' +
      '<button type="button" class="btn primary" data-ggame="' + c[0] + '">Play</button></div>';
  });
  html += "</div>" + g_back("home", "Home");
  g_set(html);
  g_on("gDailyBtn", "click", function () {
    if (g_isBasic() && typeof go === "function") go("todaywriting");
    else renderDailyChallenge();
  });
  g_on("gFreeBtn", "click", renderFreeDraw);
  g_on("gFlashBtn", "click", renderHandFlash);
  Array.prototype.forEach.call($app.querySelectorAll("[data-ggame]"), function (b) {
    b.addEventListener("click", function () { startGame(b.getAttribute("data-ggame")); });
  });
}

function startGame(kind) {
  if (kind === "match") return g_gameMatch();
  if (kind === "listen") return g_gameListen();
  if (kind === "sentence") return g_gameSentence();
  if (kind === "circle") return g_gameCircle();
  if (kind === "connect") return g_gameConnect();
  if (kind === "missing") return g_gameMissing();
  return renderGames();
}

/* ============================== a. match ============================== */

function g_gameMatch() {
  var items = g_pick(g_pool(), 6);
  var wordOrder = g_shuffle(items.map(function (_, i) { return i; }));
  var matched = {}, matchedCount = 0, mistakes = 0;
  var selPic = null, selWord = null, lock = false;

  var pics = items.map(function (it, i) {
    return '<button type="button" class="tile" data-pic="' + i + '" style="min-height:118px" ' +
      'aria-label="Picture: ' + g_esc(it.en) + '">' + g_icon(it) +
      '<span style="display:block;font-weight:700;margin-top:.35rem">' + g_esc(it.en) + "</span></button>";
  }).join("");
  var words = wordOrder.map(function (i) {
    return '<button type="button" class="tile" data-word="' + i + '" style="min-height:64px;width:100%" ' +
      'aria-label="Word: ' + g_esc(items[i].no) + '"><span style="font-size:1.35rem;font-weight:800">' +
      g_esc(items[i].no) + "</span></button>";
  }).join("");

  g_set(g_head("Picture Match", "Tap a picture, then tap the matching Norwegian word.", "Pairs: 0 / 6") +
    '<section class="card"><div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;align-items:start">' +
    '<div class="grid" style="grid-template-columns:1fr 1fr">' + pics + "</div>" +
    '<div class="grid">' + words + "</div></div>" +
    '<p class="feedback" id="gFb" aria-live="polite"></p></section>' + g_back("games"));

  function fb(msg, ok) {
    var el = g_byId("gFb"); if (!el) return;
    el.textContent = msg; el.className = "feedback " + (ok ? "ok" : "bad");
  }
  function btn(kind, i) { return $app.querySelector("[data-" + kind + '="' + i + '"]'); }
  function clearSel() {
    [selPic !== null && btn("pic", selPic), selWord !== null && btn("word", selWord)]
      .forEach(function (b) { if (b) b.classList.remove("selected"); });
    selPic = null; selWord = null;
  }
  function tryPair() {
    if (selPic === null || selWord === null) return;
    var p = btn("pic", selPic), w = btn("word", selWord), it = items[selPic];
    if (selPic === selWord) {
      matched[selPic] = true; matchedCount++;
      [p, w].forEach(function (b) {
        if (b) { b.classList.remove("selected"); b.classList.add("matched"); b.disabled = true; }
      });
      selPic = null; selWord = null;
      g_xp(2, "Picture Match pair");
      g_mark(it.no, "known");
      g_speak(it);
      fb("✓ " + it.no + " = " + it.en, true);
      g_setScore("Pairs: " + matchedCount + " / 6 · Mistakes: " + mistakes);
      if (matchedCount === items.length) {
        setTimeout(function () {
          g_finish({ title: "Picture Match — done!", score: items.length, total: items.length,
            detail: mistakes === 0 ? "Perfect — no mistakes!" : "Mistakes: " + mistakes + ".",
            again: function () { startGame("match"); } });
        }, 700);
      }
    } else {
      mistakes++; lock = true;
      [p, w].forEach(function (b) { if (b) { b.classList.add("wrong"); g_shake(b); } });
      g_mark(items[selWord].no, "weak");
      fb("✗ Not that pair. Try again.", false);
      g_setScore("Pairs: " + matchedCount + " / 6 · Mistakes: " + mistakes);
      setTimeout(function () {
        [p, w].forEach(function (b) { if (b) b.classList.remove("wrong"); });
        clearSel(); lock = false;
      }, 650);
    }
  }
  Array.prototype.forEach.call($app.querySelectorAll("[data-pic]"), function (b) {
    b.addEventListener("click", function () {
      if (lock) return;
      var i = Number(b.getAttribute("data-pic"));
      if (matched[i]) return;
      if (selPic !== null && btn("pic", selPic)) btn("pic", selPic).classList.remove("selected");
      selPic = i; b.classList.add("selected"); tryPair();
    });
  });
  Array.prototype.forEach.call($app.querySelectorAll("[data-word]"), function (b) {
    b.addEventListener("click", function () {
      if (lock) return;
      var i = Number(b.getAttribute("data-word"));
      if (matched[i]) return;
      if (selWord !== null && btn("word", selWord)) btn("word", selWord).classList.remove("selected");
      selWord = i; b.classList.add("selected"); tryPair();
    });
  });
}

/* ============================== b. listen ============================== */

function g_gameListen() {
  var pool = g_pool();
  var targets = g_pick(pool, 6);
  var round = 0, score = 0;

  function renderRound() {
    var target = targets[round];
    var options = g_shuffle([target].concat(g_distractors(target, pool, 3)));
    var attempts = 0, done = false;
    var opts = options.map(function (it) {
      return '<button type="button" class="tile" data-opt="' + g_esc(it.no) + '" style="min-height:132px" ' +
        'aria-label="Picture: ' + g_esc(it.en) + '">' + g_icon(it, true) +
        '<span style="display:block;font-weight:700;margin-top:.35rem">' + g_esc(it.en) + "</span></button>";
    }).join("");
    g_set(g_head("Listen & Pick", "Listen to the Norwegian word, then pick the right picture.",
        "Round " + (round + 1) + " / " + targets.length + " · Score: " + score) +
      '<section class="card" style="text-align:center">' +
      '<div class="btnrow" style="justify-content:center;margin-top:0">' +
      '<button type="button" class="btn primary" id="gHear">🔊 Hear the word</button>' +
      '<button type="button" class="btn" id="gHint">Show pronunciation hint</button></div>' +
      '<p class="pron" id="gPron" hidden></p>' +
      '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:1rem;text-align:center">' + opts + "</div>" +
      '<p class="feedback" id="gFb" aria-live="polite"></p><div id="gAfter"></div></section>' +
      g_back("games"));

    function showPron() {
      var el = g_byId("gPron");
      if (el && target.pron) { el.textContent = "Sounds like: " + target.pron; el.hidden = false; }
    }
    g_on("gHear", "click", function () { if (!g_speak(target, true)) showPron(); });
    g_on("gHint", "click", showPron);
    if (!g_speak(target)) showPron();

    Array.prototype.forEach.call($app.querySelectorAll("[data-opt]"), function (b) {
      b.addEventListener("click", function () {
        if (done || b.disabled) return;
        attempts++;
        var fb = g_byId("gFb");
        if (b.getAttribute("data-opt") === target.no) {
          done = true; b.classList.add("matched");
          if (attempts === 1) { score++; g_xp(2, "Listen & Pick"); g_mark(target.no, "known"); }
          else { g_xp(1, "Listen & Pick retry"); }
          fb.textContent = "✓ Yes! " + target.no + " = " + target.en;
          fb.className = "feedback ok";
          g_setScore("Round " + (round + 1) + " / " + targets.length + " · Score: " + score);
          var after = g_byId("gAfter");
          after.innerHTML = g_exampleHtml(target) +
            '<div class="btnrow" style="justify-content:center">' +
            '<button type="button" class="btn primary" id="gNext">' +
            (round + 1 < targets.length ? "Next →" : "See result") + "</button></div>";
          g_on("gNext", "click", function () {
            round++;
            if (round < targets.length) renderRound();
            else g_finish({ title: "Listen & Pick — done!", score: score, total: targets.length,
              detail: "Score counts first-try answers.", again: function () { startGame("listen"); } });
          });
        } else {
          b.classList.add("wrong"); b.disabled = true; g_shake(b);
          g_mark(target.no, "weak");
          fb.textContent = "✗ Not that one. Listen again and try another picture.";
          fb.className = "feedback bad";
        }
      });
    });
  }
  renderRound();
}

/* ============================== c. sentence ============================== */

var GAMES_FALLBACK_SENTENCES = [
  { words: ["Jeg", "heter", "Sunil"], en: "My name is Sunil.", hint: "Jeg = I, heter = is called." },
  { words: ["Jeg", "bor", "i", "Jessheim"], en: "I live in Jessheim.", hint: "bor = live, i = in." },
  { words: ["Jeg", "vil", "ha", "kaffe"], en: "I want coffee.", hint: "vil ha = want (to have)." },
  { words: ["Takk", "for", "hjelpen"], en: "Thanks for the help.", hint: "for = for, hjelpen = the help." },
  { words: ["Hvor", "er", "toget", "?"], en: "Where is the train?", hint: "Hvor = where, er = is." },
  { words: ["Jeg", "jobber", "på", "flyplassen"], en: "I work at the airport.", hint: "på = at/on, flyplassen = the airport." }
];
function g_isBasic() {
  try { return typeof isBasic === "function" ? isBasic() : false; } catch (e) { return false; }
}
function g_sentences() {
  if (g_isBasic() && typeof window !== "undefined" && window.BASIC &&
      Array.isArray(window.BASIC.basicSentences) && window.BASIC.basicSentences.length) {
    return window.BASIC.basicSentences.filter(function (s) {
      return s && Array.isArray(s.words) && s.words.length >= 3 && s.words.length <= 4;
    });
  }
  var c = g_content();
  if (c && Array.isArray(c.sentences) && c.sentences.length) {
    var ok = c.sentences.filter(function (s) { return s && Array.isArray(s.words) && s.words.length >= 2; });
    if (ok.length) return ok;
  }
  return GAMES_FALLBACK_SENTENCES;
}

function g_gameSentence() {
  var rounds = g_pick(g_sentences(), 5);
  var round = 0, score = 0;

  function renderRound() {
    var s = rounds[round];
    var bank = g_shuffle(s.words.map(function (_, i) { return i; }));
    if (bank.every(function (v, i) { return v === i; }) && bank.length > 1) bank.reverse();
    var built = [], attempts = 0, done = false;

    g_set(g_head("Build the Sentence", "Tap the word cards in the right order. Tap a placed word to take it back.",
        "Round " + (round + 1) + " / " + rounds.length + " · Score: " + score) +
      '<section class="card"><p class="meaning">' + g_esc(s.en || "") + "</p>" +
      (s.hint ? '<p class="muted">Hint: ' + g_esc(s.hint) + "</p>" : "") +
      '<p class="muted" style="margin-bottom:.3rem">Your sentence:</p>' +
      '<div id="gBuilt" style="min-height:64px;border:2px dashed var(--border,#ccc);border-radius:12px;' +
      'padding:.5rem;display:flex;flex-wrap:wrap;gap:.5rem;align-items:center" aria-live="polite"></div>' +
      '<p class="muted" style="margin-bottom:.3rem">Word cards:</p>' +
      '<div id="gBank" style="display:flex;flex-wrap:wrap;gap:.5rem"></div>' +
      '<p class="feedback" id="gFb" aria-live="polite"></p>' +
      '<div class="btnrow"><button type="button" class="btn primary" id="gCheck">Check</button>' +
      '<button type="button" class="btn" id="gClearSent">Clear</button>' +
      '<button type="button" class="btn" id="gShowSent">Show answer</button>' +
      '<span id="gNextWrap"></span></div></section>' + g_back("games"));

    function wordBtn(idx, placed) {
      return '<button type="button" class="tile' + (placed ? " selected" : "") + '" data-' +
        (placed ? "built" : "bank") + '="' + idx + '" style="min-height:56px;padding:.6rem 1rem;' +
        'font-size:1.2rem;font-weight:800" aria-label="' + (placed ? "Remove word " : "Add word ") +
        g_esc(s.words[idx]) + '">' + g_esc(s.words[idx]) + "</button>";
    }
    function paint() {
      var bEl = g_byId("gBuilt"), kEl = g_byId("gBank");
      if (!bEl || !kEl) return;
      bEl.innerHTML = built.length ? built.map(function (i) { return wordBtn(i, true); }).join("")
                                   : '<span class="muted">Tap word cards below…</span>';
      kEl.innerHTML = bank.length ? bank.map(function (i) { return wordBtn(i, false); }).join("")
                                  : '<span class="muted">All cards placed.</span>';
      Array.prototype.forEach.call(kEl.querySelectorAll("[data-bank]"), function (b) {
        b.addEventListener("click", function () {
          if (done) return;
          var i = Number(b.getAttribute("data-bank"));
          bank = bank.filter(function (x) { return x !== i; });
          built.push(i); paint();
        });
      });
      Array.prototype.forEach.call(bEl.querySelectorAll("[data-built]"), function (b) {
        b.addEventListener("click", function () {
          if (done) return;
          var i = Number(b.getAttribute("data-built"));
          built = built.filter(function (x) { return x !== i; });
          bank.push(i); paint();
        });
      });
    }
    function fb(msg, ok) {
      var el = g_byId("gFb"); if (!el) return;
      el.textContent = msg; el.className = "feedback " + (ok ? "ok" : "bad");
    }
    function finishRound() {
      done = true;
      var wrap = g_byId("gNextWrap");
      if (wrap) wrap.innerHTML = '<button type="button" class="btn good" id="gNext">' +
        (round + 1 < rounds.length ? "Next →" : "See result") + "</button>";
      g_on("gNext", "click", function () {
        round++;
        if (round < rounds.length) renderRound();
        else g_finish({ title: "Build the Sentence — done!", score: score, total: rounds.length,
          detail: "Score counts sentences right on the first check.",
          again: function () { startGame("sentence"); } });
      });
    }
    g_on("gCheck", "click", function () {
      if (done) return;
      if (built.length < s.words.length) { fb("Place all the word cards first.", false); return; }
      attempts++;
      var ok = built.every(function (v, i) { return s.words[v] === s.words[i]; });
      if (ok) {
        if (attempts === 1) { score++; g_xp(3, "Build the Sentence"); }
        else g_xp(1, "Build the Sentence retry");
        fb("✓ Correct! " + s.words.join(" "), true);
        if (typeof speak === "function") { try { speak(s.words.join(" ").replace(/\s+\?/g, "?"), ""); } catch (e) {} }
        g_setScore("Round " + (round + 1) + " / " + rounds.length + " · Score: " + score);
        paint(); finishRound();
      } else {
        fb("✗ Not quite. Tap a placed word to take it back and try a different order.", false);
        g_shake(g_byId("gBuilt"));
      }
    });
    g_on("gClearSent", "click", function () {
      if (done) return;
      bank = bank.concat(built); built = []; paint();
    });
    g_on("gShowSent", "click", function () {
      if (done) return;
      built = s.words.map(function (_, i) { return i; }); bank = [];
      fb("Answer: " + s.words.join(" ") + " — read it, then go next.", true);
      paint(); finishRound();
    });
    paint();
  }
  renderRound();
}

/* ============================== d. circle ============================== */

function g_gameCircle() {
  var pool = g_pool();
  var targets = g_pick(pool, 5);
  var round = 0, score = 0, tapMode = false;

  function renderRound() {
    var target = targets[round];
    var options = g_shuffle([target].concat(g_distractors(target, pool, 3)));
    var attempts = 0, done = false;
    var points = [], drawing = false, activePointer = null;

    var cards = options.map(function (it) {
      return '<button type="button" class="tile" data-card="' + g_esc(it.no) + '" ' +
        'style="min-height:104px;font-size:1.5rem;font-weight:800" aria-label="Word: ' +
        g_esc(it.no) + '">' + g_esc(it.no) + "</button>";
    }).join("");

    g_set(g_head("Circle the Word", "Draw a loop around the right Norwegian word with S Pen, finger or mouse.",
        "Round " + (round + 1) + " / " + targets.length + " · Score: " + score) +
      '<section class="card"><p class="meaning">Circle the Norwegian word for: ' +
      '<strong>' + g_esc(target.en) + "</strong></p>" +
      '<div class="btnrow" style="margin-top:.4rem">' +
      '<button type="button" class="btn" id="gTapMode" aria-pressed="' + tapMode + '">' +
      (tapMode ? "✎ Draw mode" : "Tap mode (accessibility)") + "</button>" +
      '<button type="button" class="btn" id="gClearDraw">Clear drawing</button>' +
      '<button type="button" class="btn blue" id="gHear">🔊 Hear it</button></div>' +
      '<div id="gStage" style="position:relative;margin-top:1rem">' +
      '<div class="grid" style="grid-template-columns:1fr 1fr;padding:1.2rem">' + cards + "</div>" +
      '<canvas id="gCircleCanvas" aria-label="Drawing area: draw a loop around the correct word" ' +
      'style="position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair;' +
      (tapMode ? "pointer-events:none;" : "") + '"></canvas></div>' +
      '<p class="feedback" id="gFb" aria-live="polite">' +
      (tapMode ? "Tap mode: tap the correct word card." : "") + "</p>" +
      '<div id="gAfter"></div></section>' + g_back("games"));

    var stage = g_byId("gStage"), canvas = g_byId("gCircleCanvas");
    var ctx = canvas.getContext ? canvas.getContext("2d") : null;

    function sizeCanvas() {
      if (!stage.isConnected) { window.removeEventListener("resize", sizeCanvas); return; }
      var r = stage.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      redraw();
    }
    function redraw() {
      if (!ctx) return;
      var r = stage.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, r.width, r.height);
      if (points.length < 2) return;
      ctx.beginPath();
      ctx.strokeStyle = "#ba0c2f"; ctx.lineWidth = 4;
      ctx.lineJoin = "round"; ctx.lineCap = "round";
      points.forEach(function (p, i) {
        var x = p.x * r.width, y = p.y * r.height;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }
    window.addEventListener("resize", sizeCanvas);
    sizeCanvas();

    function fb(msg, ok) {
      var el = g_byId("gFb"); if (!el) return;
      el.textContent = msg; el.className = "feedback " + (ok ? "ok" : "bad");
    }
    function answer(correct, chosenNo) {
      if (done) return;
      attempts++;
      if (correct) {
        done = true;
        if (attempts === 1) { score++; g_xp(2, "Circle the Word"); g_mark(target.no, "known"); }
        else g_xp(1, "Circle the Word retry");
        var card = $app.querySelector('[data-card="' + CSS.escape(target.no) + '"]');
        if (card) card.classList.add("matched");
        canvas.style.pointerEvents = "none";
        fb("✓ Yes! " + target.no + " = " + target.en, true);
        g_speak(target);
        g_setScore("Round " + (round + 1) + " / " + targets.length + " · Score: " + score);
        var after = g_byId("gAfter");
        after.innerHTML = g_exampleHtml(target) +
          '<div class="btnrow"><button type="button" class="btn primary" id="gNext">' +
          (round + 1 < targets.length ? "Next →" : "See result") + "</button></div>";
        g_on("gNext", "click", function () {
          round++;
          if (round < targets.length) renderRound();
          else g_finish({ title: "Circle the Word — done!", score: score, total: targets.length,
            detail: "Score counts first-try circles.", again: function () { startGame("circle"); } });
        });
      } else {
        g_mark(target.no, "weak");
        if (chosenNo) {
          var wrong = $app.querySelector('[data-card="' + CSS.escape(chosenNo) + '"]');
          if (wrong) { wrong.classList.add("wrong"); g_shake(wrong); }
        }
        fb("✗ Not that one. Clear the drawing and try again.", false);
      }
    }
    function evaluateLoop() {
      var r = stage.getBoundingClientRect();
      if (points.length < 8) { fb("Draw a full loop around one word card.", false); return; }
      var xs = points.map(function (p) { return p.x * r.width; });
      var ys = points.map(function (p) { return p.y * r.height; });
      var box = { x1: Math.min.apply(null, xs), x2: Math.max.apply(null, xs),
                  y1: Math.min.apply(null, ys), y2: Math.max.apply(null, ys) };
      if (box.x2 - box.x1 < 40 || box.y2 - box.y1 < 40) {
        fb("That loop is too small — draw a bigger loop around the whole card.", false); return;
      }
      if ((box.x2 - box.x1) * (box.y2 - box.y1) > 0.85 * r.width * r.height) {
        fb("That loop covers almost everything. Circle just one word card.", false); return;
      }
      var inside = [];
      options.forEach(function (it) {
        var card = $app.querySelector('[data-card="' + CSS.escape(it.no) + '"]');
        if (!card) return;
        var cr = card.getBoundingClientRect();
        var cx = cr.left + cr.width / 2 - r.left, cy = cr.top + cr.height / 2 - r.top;
        if (cx >= box.x1 && cx <= box.x2 && cy >= box.y1 && cy <= box.y2) inside.push(it.no);
      });
      if (!inside.length) { fb("Your loop did not go around any word. Try again.", false); return; }
      if (inside.length > 1) {
        attempts++; g_mark(target.no, "weak");
        fb("✗ Your loop covers more than one word. Circle just one card.", false); return;
      }
      answer(inside[0] === target.no, inside[0] === target.no ? null : inside[0]);
    }
    function normPoint(e) {
      var r = stage.getBoundingClientRect();
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    }
    canvas.addEventListener("pointerdown", function (e) {
      if (done || tapMode || drawing) return;
      if (typeof pointerAllowed === "function" && typeof state !== "undefined" &&
          !pointerAllowed(e.pointerType, state.inputMode)) {
        g_toast("No S Pen? Turn on Finger touch on the home screen or a writing toolbar.");
        return;
      }
      e.preventDefault();
      if (typeof recordInputTried === "function") recordInputTried(e.pointerType);
      drawing = true; activePointer = e.pointerId; points = [normPoint(e)];
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      redraw();
    });
    canvas.addEventListener("pointermove", function (e) {
      if (!drawing || e.pointerId !== activePointer) return;
      e.preventDefault();
      points.push(normPoint(e)); redraw();
    });
    function endDraw(e) {
      if (!drawing || (e && e.pointerId !== undefined && e.pointerId !== activePointer)) return;
      drawing = false; activePointer = null;
      if (e && e.clientX !== undefined) points.push(normPoint(e));
      redraw(); evaluateLoop();
    }
    canvas.addEventListener("pointerup", endDraw);
    canvas.addEventListener("pointercancel", function () { drawing = false; activePointer = null; });

    Array.prototype.forEach.call($app.querySelectorAll("[data-card]"), function (b) {
      b.addEventListener("click", function (e) {
        /* Mouse/touch clicks land on the canvas in draw mode; keyboard
           activation (detail 0) and tap mode reach the card directly. */
        if (!tapMode && e.detail !== 0) return;
        var no = b.getAttribute("data-card");
        if (b.classList.contains("wrong")) return;
        answer(no === target.no, no === target.no ? null : no);
      });
    });
    g_on("gTapMode", "click", function () { tapMode = !tapMode; renderRound(); });
    g_on("gClearDraw", "click", function () { points = []; redraw(); fb(tapMode ? "Tap mode: tap the correct word card." : "", true); });
    g_on("gHear", "click", function () { g_speak(target, true); });
  }
  renderRound();
}

/* ============================== e. connect ============================== */

function g_gameConnect() {
  var items = g_pick(g_pool(), 4);
  var wordOrder = g_shuffle(items.map(function (_, i) { return i; }));
  var connected = {}, xpGiven = {}, mistakes = 0, selectedLeft = null, drag = null, finished = false;

  var pics = items.map(function (it, i) {
    return '<button type="button" class="tile" data-side="left" data-idx="' + i + '" ' +
      'style="min-height:104px;width:100%" aria-label="Picture: ' + g_esc(it.en) + '">' + g_icon(it) +
      '<span style="display:block;font-weight:700;margin-top:.3rem">' + g_esc(it.en) + "</span></button>";
  }).join("");
  var words = wordOrder.map(function (i) {
    return '<button type="button" class="tile" data-side="right" data-idx="' + i + '" ' +
      'style="min-height:104px;width:100%;font-size:1.4rem;font-weight:800" aria-label="Word: ' +
      g_esc(items[i].no) + '">' + g_esc(items[i].no) + "</button>";
  }).join("");

  g_set(g_head("Connect the Pairs",
      "Drag a line from each picture to its Norwegian word — or tap a picture, then tap a word.",
      "Connected: 0 / 4") +
    '<section class="card"><div id="gStage" style="position:relative">' +
    '<svg id="gLines" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;' +
    'pointer-events:none;z-index:2"></svg>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:3.2rem;position:relative;z-index:1">' +
    '<div class="grid">' + pics + '</div><div class="grid">' + words + "</div></div></div>" +
    '<p class="feedback" id="gFb" aria-live="polite"></p>' +
    '<div class="btnrow"><button type="button" class="btn" id="gReset">Reset lines</button></div>' +
    "</section>" + g_back("games"));

  var stage = g_byId("gStage"), svg = g_byId("gLines");
  function btn(side, i) { return $app.querySelector('[data-side="' + side + '"][data-idx="' + i + '"]'); }
  function anchor(side, i) {
    var b = btn(side, i), sr = stage.getBoundingClientRect(), r = b.getBoundingClientRect();
    return { x: (side === "left" ? r.right : r.left) - sr.left, y: r.top + r.height / 2 - sr.top };
  }
  function pathD(a, b) {
    var mx = Math.max(28, Math.abs(b.x - a.x) / 2);
    return "M " + a.x + " " + a.y + " C " + (a.x + mx) + " " + a.y + ", " +
           (b.x - mx) + " " + b.y + ", " + b.x + " " + b.y;
  }
  function redraw(temp) {
    if (!stage.isConnected) { window.removeEventListener("resize", redraw); return; }
    var sr = stage.getBoundingClientRect();
    svg.setAttribute("viewBox", "0 0 " + sr.width + " " + sr.height);
    var out = "";
    Object.keys(connected).forEach(function (l) {
      var a = anchor("left", Number(l)), b = anchor("right", connected[l]);
      out += '<path d="' + pathD(a, b) + '" fill="none" stroke="#1a9850" stroke-width="5" stroke-linecap="round"/>' +
             '<circle cx="' + a.x + '" cy="' + a.y + '" r="6" fill="#1a9850"/>' +
             '<circle cx="' + b.x + '" cy="' + b.y + '" r="6" fill="#1a9850"/>';
    });
    if (temp) {
      out += '<path d="' + pathD(temp.from, temp.to) + '" fill="none" stroke="' +
             (temp.color || "#2563eb") + '" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 0" opacity="0.85"/>';
    }
    svg.innerHTML = out;
  }
  window.addEventListener("resize", redraw);
  if (window.requestAnimationFrame) requestAnimationFrame(function () { redraw(); }); else redraw();

  function fb(msg, ok) {
    var el = g_byId("gFb"); if (!el) return;
    el.textContent = msg; el.className = "feedback " + (ok ? "ok" : "bad");
  }
  function selectLeft(i) {
    if (selectedLeft !== null && btn("left", selectedLeft)) btn("left", selectedLeft).classList.remove("selected");
    selectedLeft = i;
    if (i !== null && btn("left", i)) btn("left", i).classList.add("selected");
  }
  function attempt(l, r) {
    if (finished || connected[l] !== undefined) return;
    if (l === r) {
      connected[l] = r;
      [btn("left", l), btn("right", r)].forEach(function (b) {
        if (b) { b.classList.remove("selected"); b.classList.add("matched"); }
      });
      selectLeft(null);
      if (!xpGiven[l]) { xpGiven[l] = true; g_xp(3, "Connect the Pairs"); }
      g_mark(items[l].no, "known");
      g_speak(items[l]);
      var n = Object.keys(connected).length;
      fb("✓ " + items[l].no + " = " + items[l].en, true);
      g_setScore("Connected: " + n + " / 4 · Mistakes: " + mistakes);
      redraw();
      if (n === items.length) {
        finished = true;
        setTimeout(function () {
          g_finish({ title: "Connect the Pairs — done!", score: items.length, total: items.length,
            detail: mistakes === 0 ? "Perfect — no mistakes!" : "Mistakes: " + mistakes + ".",
            again: function () { startGame("connect"); } });
        }, 800);
      }
    } else {
      mistakes++;
      g_mark(items[l].no, "weak");
      var w = btn("right", r);
      if (w) { w.classList.add("wrong"); g_shake(w); }
      fb("✗ " + items[r].no + " is not " + items[l].en + ". Try another word.", false);
      g_setScore("Connected: " + Object.keys(connected).length + " / 4 · Mistakes: " + mistakes);
      redraw({ from: anchor("left", l), to: anchor("right", r), color: "#ba0c2f" });
      setTimeout(function () {
        if (w) w.classList.remove("wrong");
        if (!drag) redraw();
      }, 550);
    }
  }
  function targetAt(x, y, side) {
    var found = null;
    items.forEach(function (_, i) {
      var b = btn(side, i); if (!b) return;
      var r = b.getBoundingClientRect(), pad = 26;
      if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) found = i;
    });
    return found;
  }
  function stagePoint(e) {
    var sr = stage.getBoundingClientRect();
    return { x: e.clientX - sr.left, y: e.clientY - sr.top };
  }

  stage.addEventListener("pointerdown", function (e) {
    if (finished) return;
    var b = e.target.closest ? e.target.closest("[data-side]") : null;
    if (!b) return;
    var side = b.getAttribute("data-side"), idx = Number(b.getAttribute("data-idx"));
    if (side === "left") {
      if (connected[idx] !== undefined) return;
      e.preventDefault();
      selectLeft(idx);
      drag = { fromSide: "left", fromIdx: idx, startX: e.clientX, startY: e.clientY, moved: false,
        tapOnly: typeof pointerAllowed === "function" && !pointerAllowed(e.pointerType, state.inputMode) };
      if (typeof recordInputTried === "function") recordInputTried(e.pointerType);
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    } else {
      if (Object.keys(connected).some(function (l) { return connected[l] === idx; })) return;
      if (selectedLeft !== null) {
        /* Click-picture-then-click-word fallback. */
        e.preventDefault();
        var l = selectedLeft; selectLeft(null); attempt(l, idx);
      } else {
        e.preventDefault();
        drag = { fromSide: "right", fromIdx: idx, startX: e.clientX, startY: e.clientY, moved: false,
          tapOnly: typeof pointerAllowed === "function" && !pointerAllowed(e.pointerType, state.inputMode) };
        if (typeof recordInputTried === "function") recordInputTried(e.pointerType);
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      }
    }
  });
  stage.addEventListener("pointermove", function (e) {
    if (!drag) return;
    if (Math.abs(e.clientX - drag.startX) + Math.abs(e.clientY - drag.startY) > 10) drag.moved = true;
    if (!drag.moved || drag.tapOnly) return; // pen mode: touch taps select, palm drags draw nothing
    e.preventDefault();
    var from = anchor(drag.fromSide, drag.fromIdx), to = stagePoint(e);
    /* pathD curves left-to-right; swap endpoints when dragging from a word. */
    if (drag.fromSide === "left") redraw({ from: from, to: to });
    else redraw({ from: to, to: from });
  });
  function endDrag(e) {
    if (!drag) return;
    var d = drag; drag = null;
    if (!d.moved) { redraw(); return; } /* plain tap: selection stays for click-click */
    if (d.tapOnly) {
      fb("S Pen mode: tap a picture, then tap its word — or turn on Finger touch to drag lines.", false);
      redraw(); return;
    }
    var other = d.fromSide === "left" ? "right" : "left";
    var hit = targetAt(e.clientX, e.clientY, other);
    if (hit === null) {
      fb("Drag the line all the way to a " + (other === "right" ? "word" : "picture") + ", then let go.", false);
      redraw(); return;
    }
    if (d.fromSide === "left") attempt(d.fromIdx, hit);
    else attempt(hit, d.fromIdx);
  }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", function () { drag = null; redraw(); });

  /* Keyboard: Enter/Space on a focused tile fires click with detail 0. */
  Array.prototype.forEach.call($app.querySelectorAll("[data-side]"), function (b) {
    b.addEventListener("click", function (e) {
      if (e.detail !== 0 || finished) return;
      var side = b.getAttribute("data-side"), idx = Number(b.getAttribute("data-idx"));
      if (side === "left") { if (connected[idx] === undefined) selectLeft(idx); }
      else if (selectedLeft !== null) { var l = selectedLeft; selectLeft(null); attempt(l, idx); }
    });
  });

  g_on("gReset", "click", function () {
    connected = {}; mistakes = 0; finished = false; selectLeft(null);
    Array.prototype.forEach.call($app.querySelectorAll("[data-side]"), function (b) {
      b.classList.remove("matched", "wrong", "selected");
    });
    fb("Lines cleared. Connect them again.", true);
    g_setScore("Connected: 0 / 4");
    redraw();
  });
}

/* ============================== f. missing letter ============================== */

function g_blankIndex(word) {
  var chars = word.split(""), i, c;
  var special = [], vowels = [], rest = [];
  for (i = 0; i < chars.length; i++) {
    c = chars[i].toLowerCase();
    if (!/[a-zæøå]/.test(c)) continue;
    if ("æøå".indexOf(c) >= 0) special.push(i);
    else if ("aeiouy".indexOf(c) >= 0 && i > 0) vowels.push(i);
    else if (i > 0) rest.push(i);
  }
  var poolIdx = special.length ? special : vowels.length ? vowels : rest;
  if (!poolIdx.length) poolIdx = chars.map(function (_, j) { return j; });
  return poolIdx[Math.floor(Math.random() * poolIdx.length)];
}
function g_masked(word, idx) {
  return word.split("").map(function (c, i) { return i === idx ? "_" : c; }).join("");
}

function g_gameMissing() {
  var pool = g_pool().filter(function (it) { return it.no.replace(/\s/g, "").length >= 3; });
  if (pool.length < 6) pool = g_pool();
  var targets = g_pick(pool, 6);
  var round = 0, score = 0;

  function renderRound() {
    var target = targets[round];
    /* Blank a letter in the longest word of the phrase. */
    var words = target.no.split(/\s+/);
    var wi = 0;
    words.forEach(function (w, i) { if (w.length > words[wi].length) wi = i; });
    var bi = g_blankIndex(words[wi]);
    var missingLetter = words[wi].charAt(bi);
    var masked = words.map(function (w, i) { return i === wi ? g_masked(w, bi) : w; }).join(" ");
    var attempts = 0, done = false;

    g_set(g_head("Missing Letter", "Write the missing letter — or the whole word. You can also type it.",
        "Round " + (round + 1) + " / " + targets.length + " · Score: " + score) +
      '<section class="card" style="text-align:center">' + g_icon(target) +
      '<p class="bigword" style="letter-spacing:.08em">' + g_esc(masked) + "</p>" +
      '<p class="meaning">' + g_esc(target.en) + "</p>" +
      '<div class="btnrow" style="justify-content:center">' +
      '<button type="button" class="btn blue" id="gHear">🔊 Hear the word</button>' +
      '<button type="button" class="btn" id="gPronBtn">Pronunciation hint</button></div>' +
      '<p class="pron" id="gPron" hidden></p>' +
      '<div id="gPad" style="text-align:left"></div>' +
      '<label class="muted" for="gType" style="display:block;margin-top:1rem;text-align:left">' +
      "Or type the missing letter (æ ø å are on the buttons) or the whole word:</label>" +
      '<input class="typeinput" id="gType" type="text" autocomplete="off" autocapitalize="none" ' +
      'spellcheck="false" aria-label="Type the missing letter or the whole word">' +
      '<div class="btnrow" style="justify-content:center">' +
      ["æ", "ø", "å"].map(function (ch) {
        return '<button type="button" class="btn" data-letter="' + ch + '" aria-label="Insert letter ' + ch + '">' + ch + "</button>";
      }).join("") + "</div>" +
      '<p class="feedback" id="gFb" aria-live="polite"></p><div id="gAfter"></div>' +
      '<div class="btnrow" style="justify-content:center">' +
      '<button type="button" class="btn primary" id="gCheck">Check</button>' +
      '<button type="button" class="btn" id="gShow">Show answer</button></div>' +
      "</section>" + g_back("games"));

    var pad = null;
    if (typeof makeCanvas === "function") {
      try {
        pad = makeCanvas("", { expected: target.no });
        if (pad && pad.el) g_byId("gPad").appendChild(pad.el);
      } catch (e) { pad = null; }
    }
    if (!pad) g_byId("gPad").innerHTML = '<p class="muted">Writing pad unavailable — type your answer below.</p>';

    function fb(msg, ok) {
      var el = g_byId("gFb"); if (!el) return;
      el.textContent = msg; el.className = "feedback " + (ok ? "ok" : "bad");
    }
    function nextBtn() {
      var after = g_byId("gAfter");
      after.innerHTML = g_exampleHtml(target) +
        '<div class="btnrow" style="justify-content:center"><button type="button" class="btn primary" id="gNext">' +
        (round + 1 < targets.length ? "Next →" : "See result") + "</button></div>";
      g_on("gNext", "click", function () {
        round++;
        if (round < targets.length) renderRound();
        else g_finish({ title: "Missing Letter — done!", score: score, total: targets.length,
          detail: "Score counts first-try and honest self-marked answers.",
          again: function () { startGame("missing"); } });
      });
    }
    function resolve(correct, firstTry) {
      done = true;
      if (correct) {
        if (firstTry) score++;
        g_xp(firstTry ? 2 : 1, "Missing Letter");
        g_mark(target.no, "known");
        fb("✓ Yes! " + target.no + " = " + target.en + " (missing letter: " + missingLetter + ")", true);
      } else {
        g_xp(1, "Missing Letter practice");
        g_mark(target.no, "weak");
        fb("The word is " + target.no + " = " + target.en + " (missing letter: " + missingLetter + "). " +
           "It will come back in review.", false);
      }
      g_setScore("Round " + (round + 1) + " / " + targets.length + " · Score: " + score);
      nextBtn();
    }
    g_on("gHear", "click", function () { g_speak(target, true); });
    g_on("gPronBtn", "click", function () {
      var el = g_byId("gPron");
      if (el && target.pron) { el.textContent = "Sounds like: " + target.pron; el.hidden = false; }
    });
    Array.prototype.forEach.call($app.querySelectorAll("[data-letter]"), function (b) {
      b.addEventListener("click", function () {
        var input = g_byId("gType");
        input.value += b.getAttribute("data-letter");
        input.focus();
      });
    });
    function check() {
      if (done) return;
      var raw = (g_byId("gType").value || "").trim().toLowerCase();
      if (!raw) { fb("Type the missing letter or the whole word — or use Show answer and mark your writing.", false); return; }
      attempts++;
      var ok = raw === missingLetter.toLowerCase() ||
               raw === target.no.toLowerCase() ||
               raw === words[wi].toLowerCase();
      if (ok) resolve(true, attempts === 1);
      else { fb("✗ Not that letter. Look at the picture and try again.", false); g_shake(g_byId("gType")); }
    }
    g_on("gCheck", "click", check);
    g_on("gType", "keydown", function (e) { if (e.key === "Enter") check(); });
    g_on("gShow", "click", function () {
      if (done) return;
      var after = g_byId("gAfter");
      after.innerHTML = '<p class="meaning">Answer: <strong>' + g_esc(target.no) + "</strong>" +
        (target.pron ? ' <span class="pron">(' + g_esc(target.pron) + ")</span>" : "") + "</p>" +
        '<p class="muted">Compare with what you wrote. Be honest — it helps your review list.</p>' +
        '<div class="btnrow" style="justify-content:center">' +
        '<button type="button" class="btn good" id="gSelfRight">✓ I wrote it right</button>' +
        '<button type="button" class="btn" id="gSelfWrong">Not yet</button></div>';
      g_on("gSelfRight", "click", function () { if (!done) resolve(true, attempts === 0); });
      g_on("gSelfWrong", "click", function () { if (!done) resolve(false, false); });
    });
  }
  renderRound();
}

/* ============================== daily challenge ============================== */
/* Date-seeded: the same 6 rounds for everyone on the same day. All round
   data is precomputed from the seeded RNG, so re-renders never change it. */

function renderDailyChallenge() {
  if (g_isBasic() && typeof go === "function") { go("todaywriting"); return; }
  var dateStr = g_today();
  var alreadyDone = false;
  try { alreadyDone = typeof state !== "undefined" && state && state.dailyDone === dateStr; } catch (e) {}

  if (alreadyDone) {
    g_set('<section class="card" style="text-align:center">' + g_mascot() +
      "<h1>★ Daily Challenge</h1>" +
      '<p class="meaning">✓ Done today (' + g_esc(dateStr) + "). Come back tomorrow for a new one.</p>" +
      '<p class="muted">You can play today\'s rounds again for practice — no extra bonus XP.</p>' +
      '<div class="btnrow" style="justify-content:center">' +
      '<button type="button" class="btn primary" id="gPractice">Play for practice</button>' +
      '<button type="button" class="btn blue" data-gnav="games">Games hub</button></div></section>');
    g_on("gPractice", "click", function () { g_dailyRun(dateStr, true); });
    return;
  }
  g_dailyRun(dateStr, false);
}

function g_dailyRun(dateStr, practice) {
  var rng = g_rng("daily-" + dateStr);
  var pool = g_pool();
  var types = g_shuffle(["listen", "meaning", "missing", "sentence", "circle", "match"], rng);
  var targets = g_shuffle(pool, rng).slice(0, types.length);
  var sentences = g_sentences();
  var rounds = types.map(function (type, i) {
    var target = targets[i % targets.length];
    var r = { type: type, target: target };
    if (type === "sentence") {
      r.sentence = sentences[Math.floor(rng() * sentences.length)];
    } else if (type === "missing") {
      var words = target.no.split(/\s+/), wi = 0;
      words.forEach(function (w, j) { if (w.length > words[wi].length) wi = j; });
      /* Seeded blank: prefer æøå/vowel positions, chosen with the RNG. */
      var cands = [];
      words[wi].split("").forEach(function (c, j) {
        if (/[æøåaeiouy]/i.test(c) && j > 0) cands.push(j);
      });
      if (!cands.length) cands = words[wi].split("").map(function (_, j) { return j; }).slice(1);
      if (!cands.length) cands = [0];
      r.wordIndex = wi;
      r.blankIndex = cands[Math.floor(rng() * cands.length)];
      r.missingLetter = words[wi].charAt(r.blankIndex);
      r.masked = words.map(function (w, j) { return j === wi ? g_masked(w, r.blankIndex) : w; }).join(" ");
    } else {
      r.options = g_shuffle([target].concat(g_distractors(target, pool, 3, rng)), rng);
    }
    return r;
  });

  var idx = 0, score = 0;
  var labels = { listen: "Listen & Pick", meaning: "What does it mean?", missing: "Missing Letter",
                 sentence: "Build the Sentence", circle: "Pick the Word", match: "Picture Match" };

  function renderRound() {
    var r = rounds[idx], target = r.target, attempts = 0, done = false;
    var body = "";
    if (r.type === "listen") {
      body = '<div class="btnrow" style="justify-content:center;margin-top:0">' +
        '<button type="button" class="btn primary" id="gHear">🔊 Hear the word</button></div>' +
        '<p class="pron" id="gPron" hidden></p>' +
        '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:1rem">' +
        r.options.map(function (it) {
          return '<button type="button" class="tile" data-opt="' + g_esc(it.no) + '" style="min-height:120px" ' +
            'aria-label="Picture: ' + g_esc(it.en) + '">' + g_icon(it, true) +
            '<span style="display:block;font-weight:700;margin-top:.3rem">' + g_esc(it.en) + "</span></button>";
        }).join("") + "</div>";
    } else if (r.type === "meaning") {
      body = '<p class="bigword">' + g_esc(target.no) + "</p>" +
        (target.pron ? '<p class="pron">' + g_esc(target.pron) + "</p>" : "") +
        '<div class="options">' + r.options.map(function (it) {
          return '<button type="button" class="option btn" data-opt="' + g_esc(it.en) +
            '" style="min-height:60px">' + g_esc(it.en) + "</button>";
        }).join("") + "</div>";
    } else if (r.type === "circle") {
      body = '<p class="meaning">Tap the Norwegian word for: <strong>' + g_esc(target.en) + "</strong></p>" +
        '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:1rem">' +
        r.options.map(function (it) {
          return '<button type="button" class="tile" data-opt="' + g_esc(it.no) +
            '" style="min-height:96px;font-size:1.4rem;font-weight:800">' + g_esc(it.no) + "</button>";
        }).join("") + "</div>";
    } else if (r.type === "match") {
      body = '<div style="text-align:center">' + g_icon(target) +
        '<p class="meaning">' + g_esc(target.en) + "</p></div>" +
        '<div class="options">' + r.options.map(function (it) {
          return '<button type="button" class="option btn" data-opt="' + g_esc(it.no) +
            '" style="min-height:60px;font-size:1.2rem;font-weight:800">' + g_esc(it.no) + "</button>";
        }).join("") + "</div>";
    } else if (r.type === "missing") {
      body = '<div style="text-align:center">' + g_icon(target) +
        '<p class="bigword" style="letter-spacing:.08em">' + g_esc(r.masked) + "</p>" +
        '<p class="meaning">' + g_esc(target.en) + "</p></div>" +
        '<label class="muted" for="gType">Type the missing letter or the whole word:</label>' +
        '<input class="typeinput" id="gType" type="text" autocomplete="off" autocapitalize="none" spellcheck="false">' +
        '<div class="btnrow">' + ["æ", "ø", "å"].map(function (ch) {
          return '<button type="button" class="btn" data-letter="' + ch + '">' + ch + "</button>";
        }).join("") + '<button type="button" class="btn primary" id="gCheck">Check</button>' +
        '<button type="button" class="btn" id="gShow">Show answer</button></div>';
    } else if (r.type === "sentence") {
      body = '<p class="meaning">' + g_esc(r.sentence.en || "") + "</p>" +
        (r.sentence.hint ? '<p class="muted">Hint: ' + g_esc(r.sentence.hint) + "</p>" : "") +
        '<div id="gBuilt" style="min-height:64px;border:2px dashed var(--border,#ccc);border-radius:12px;' +
        'padding:.5rem;display:flex;flex-wrap:wrap;gap:.5rem;align-items:center"></div>' +
        '<div id="gBank" style="display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.7rem"></div>' +
        '<div class="btnrow"><button type="button" class="btn primary" id="gCheck">Check</button>' +
        '<button type="button" class="btn" id="gShow">Show answer</button></div>';
    }

    g_set(g_head("★ Daily Challenge — " + dateStr,
        labels[r.type] + (practice ? " · practice (no bonus)" : " · finish all 6 for bonus XP"),
        "Round " + (idx + 1) + " / " + rounds.length + " · Score: " + score) +
      '<section class="card">' + body +
      '<p class="feedback" id="gFb" aria-live="polite"></p><div id="gAfter"></div></section>' +
      g_back("games"));

    function fb(msg, ok) {
      var el = g_byId("gFb"); if (!el) return;
      el.textContent = msg; el.className = "feedback " + (ok ? "ok" : "bad");
    }
    function resolve(correct, firstTry, detail) {
      if (done) return;
      done = true;
      if (correct && firstTry) score++;
      g_xp(correct ? 2 : 1, "Daily Challenge");
      if (r.type !== "sentence") g_mark(target.no, correct ? "known" : "weak");
      fb((correct ? "✓ " : "") + detail, correct);
      g_setScore("Round " + (idx + 1) + " / " + rounds.length + " · Score: " + score);
      var after = g_byId("gAfter");
      after.innerHTML = '<div class="btnrow"><button type="button" class="btn primary" id="gNext">' +
        (idx + 1 < rounds.length ? "Next →" : "Finish challenge") + "</button></div>";
      g_on("gNext", "click", function () {
        idx++;
        if (idx < rounds.length) renderRound(); else finishDaily();
      });
    }
    function finishDaily() {
      var bonusNote = "";
      if (!practice) {
        if (typeof completeDaily === "function") {
          /* completeDaily() sets dailyDone, marks the study day and
             awards its own finish bonus — do not double-award. */
          bonusNote = " Bonus XP awarded for finishing today's challenge!";
          try { completeDaily(score); } catch (e) {}
        } else if (typeof state !== "undefined" && state) {
          g_xp(10, "Daily Challenge bonus");
          bonusNote = " +10 bonus XP for finishing today's challenge!";
          state.dailyDone = dateStr;
          if (typeof saveState === "function") { try { saveState(); } catch (e) {} }
        }
      }
      g_finish({ title: "★ Daily Challenge — done!", score: score, total: rounds.length,
        detail: "Score counts first-try answers." + bonusNote,
        again: function () { renderDailyChallenge(); } });
    }

    if (r.type === "listen") {
      var showPron = function () {
        var el = g_byId("gPron");
        if (el && target.pron) { el.textContent = "Sounds like: " + target.pron; el.hidden = false; }
      };
      g_on("gHear", "click", function () { if (!g_speak(target, true)) showPron(); });
      if (!g_speak(target)) showPron();
    }
    if (r.options) {
      var correctVal = r.type === "meaning" ? target.en : target.no;
      Array.prototype.forEach.call($app.querySelectorAll("[data-opt]"), function (b) {
        b.addEventListener("click", function () {
          if (done || b.disabled) return;
          attempts++;
          if (b.getAttribute("data-opt") === correctVal) {
            b.classList.add(r.type === "meaning" || r.type === "match" ? "correct" : "matched");
            resolve(true, attempts === 1, target.no + " = " + target.en);
          } else {
            b.classList.add("wrong"); b.disabled = true; g_shake(b);
            g_mark(target.no, "weak");
            fb("✗ Not that one — try again.", false);
          }
        });
      });
    }
    if (r.type === "missing") {
      Array.prototype.forEach.call($app.querySelectorAll("[data-letter]"), function (b) {
        b.addEventListener("click", function () {
          var input = g_byId("gType");
          input.value += b.getAttribute("data-letter"); input.focus();
        });
      });
      var checkMissing = function () {
        if (done) return;
        var raw = (g_byId("gType").value || "").trim().toLowerCase();
        if (!raw) { fb("Type the missing letter or the whole word.", false); return; }
        attempts++;
        var words = target.no.split(/\s+/);
        if (raw === r.missingLetter.toLowerCase() || raw === target.no.toLowerCase() ||
            raw === words[r.wordIndex].toLowerCase()) {
          resolve(true, attempts === 1, target.no + " = " + target.en);
        } else { fb("✗ Not that letter — try again.", false); g_shake(g_byId("gType")); }
      };
      g_on("gCheck", "click", checkMissing);
      g_on("gType", "keydown", function (e) { if (e.key === "Enter") checkMissing(); });
      g_on("gShow", "click", function () {
        resolve(false, false, "The word is " + target.no + " = " + target.en + ".");
      });
    }
    if (r.type === "sentence") {
      var s = r.sentence;
      var bank = g_shuffle(s.words.map(function (_, i) { return i; }), rng);
      if (bank.every(function (v, i) { return v === i; }) && bank.length > 1) bank.reverse();
      var built = [];
      var paint = function () {
        var bEl = g_byId("gBuilt"), kEl = g_byId("gBank");
        if (!bEl || !kEl) return;
        var btn = function (i, placed) {
          return '<button type="button" class="tile' + (placed ? " selected" : "") + '" data-' +
            (placed ? "built" : "bank") + '="' + i + '" style="min-height:56px;padding:.6rem 1rem;' +
            'font-size:1.2rem;font-weight:800">' + g_esc(s.words[i]) + "</button>";
        };
        bEl.innerHTML = built.length ? built.map(function (i) { return btn(i, true); }).join("")
                                     : '<span class="muted">Tap word cards below…</span>';
        kEl.innerHTML = bank.map(function (i) { return btn(i, false); }).join("");
        Array.prototype.forEach.call(kEl.querySelectorAll("[data-bank]"), function (b) {
          b.addEventListener("click", function () {
            if (done) return;
            var i = Number(b.getAttribute("data-bank"));
            bank = bank.filter(function (x) { return x !== i; }); built.push(i); paint();
          });
        });
        Array.prototype.forEach.call(bEl.querySelectorAll("[data-built]"), function (b) {
          b.addEventListener("click", function () {
            if (done) return;
            var i = Number(b.getAttribute("data-built"));
            built = built.filter(function (x) { return x !== i; }); bank.push(i); paint();
          });
        });
      };
      paint();
      g_on("gCheck", "click", function () {
        if (done) return;
        if (built.length < s.words.length) { fb("Place all the word cards first.", false); return; }
        attempts++;
        if (built.every(function (v, i) { return s.words[v] === s.words[i]; })) {
          resolve(true, attempts === 1, s.words.join(" "));
        } else { fb("✗ Not quite — tap a placed word to take it back.", false); g_shake(g_byId("gBuilt")); }
      });
      g_on("gShow", "click", function () {
        built = s.words.map(function (_, i) { return i; }); bank = []; paint();
        resolve(false, false, "Answer: " + s.words.join(" "));
      });
    }
  }
  renderRound();
}

/* ============================== free draw ============================== */

var GAMES_FALLBACK_PROMPTS = [
  { no: "en katt", en: "a cat", icon: "cat" },
  { no: "et hus", en: "a house", icon: "house" },
  { no: "en sol", en: "a sun", icon: "sun" },
  { no: "et eple", en: "an apple", icon: "apple" },
  { no: "en fisk", en: "a fish", icon: "fish" },
  { no: "en bil", en: "a car", icon: "car" },
  { no: "et tre", en: "a tree", icon: "tree" },
  { no: "en hund", en: "a dog", icon: "dog" }
];

function renderFreeDraw() {
  var c = g_content();
  var prompts = (c && Array.isArray(c.drawPrompts) && c.drawPrompts.length)
    ? c.drawPrompts.filter(function (p) { return p && p.no; }) : GAMES_FALLBACK_PROMPTS;
  if (!prompts.length) prompts = GAMES_FALLBACK_PROMPTS;
  var order = g_shuffle(prompts), pos = 0, awarded = {};

  g_set(g_head("✎ Free Draw", "Draw the prompt with S Pen or finger. Use the pad toolbar for colours, eraser, undo and redo.", "") +
    '<section class="card"><div id="gPrompt" style="text-align:center"></div>' +
    '<div id="gPad"></div>' +
    '<p class="feedback" id="gFb" aria-live="polite"></p>' +
    '<div class="btnrow" style="justify-content:center">' +
    '<button type="button" class="btn primary" id="gDrew">✓ I drew it (+2 XP)</button>' +
    '<button type="button" class="btn blue" id="gDownload">Download PNG</button>' +
    '<button type="button" class="btn" id="gNextPrompt">Next prompt →</button>' +
    '<button type="button" class="btn" id="gHearPrompt">🔊 Hear the word</button>' +
    "</div>" +
    '<p class="muted">Next prompt keeps your drawing — clear it with the pad toolbar when you are ready. ' +
    "Download saves your picture as a PNG file.</p></section>" + g_back("games"));

  var pad = null;
  if (typeof makeCanvas === "function") {
    try {
      pad = makeCanvas("", { free: true, height: 420 });
      if (pad && pad.el) g_byId("gPad").appendChild(pad.el);
    } catch (e) { pad = null; }
  }
  if (!pad) g_byId("gPad").innerHTML = '<p class="muted">Drawing pad unavailable in this browser.</p>';

  function promptIcon(p) {
    var art = g_art(), svg = null;
    if (art && p.icon && typeof art.icon === "function") {
      try { svg = art.icon(p.icon); } catch (e) { svg = null; }
    }
    if (!svg && art && typeof art.iconFor === "function") {
      try { svg = art.iconFor({ no: p.no, en: p.en || "" }); } catch (e) { svg = null; }
    }
    return svg ? '<span class="iconbox" aria-hidden="true">' + svg + "</span>" : "";
  }
  function paintPrompt() {
    var p = order[pos];
    g_byId("gPrompt").innerHTML = promptIcon(p) +
      '<p class="meaning" style="margin:.3rem 0">Draw: <strong>' + g_esc(p.no) + "</strong>" +
      (p.en ? ' <span class="muted">(' + g_esc(p.en) + ")</span>" : "") + "</p>";
    g_setScore("Prompt " + (pos + 1) + " of " + order.length);
    var drew = g_byId("gDrew");
    if (drew) {
      drew.disabled = !!awarded[p.no];
      drew.textContent = awarded[p.no] ? "✓ XP earned for this prompt" : "✓ I drew it (+2 XP)";
    }
  }
  paintPrompt();

  g_on("gNextPrompt", "click", function () {
    pos++;
    if (pos >= order.length) { order = g_shuffle(prompts); pos = 0; }
    paintPrompt();
    var fb = g_byId("gFb"); if (fb) fb.textContent = "";
  });
  g_on("gHearPrompt", "click", function () {
    var p = order[pos];
    if (typeof speak === "function") { try { speak(p.no, p.pron || ""); } catch (e) {} }
  });
  g_on("gDrew", "click", function () {
    var p = order[pos];
    if (awarded[p.no]) return;
    if (pad && typeof pad.hasInk === "function" && !pad.hasInk()) {
      g_toast("Draw something first, then tap I drew it.");
      var fb = g_byId("gFb");
      if (fb) { fb.textContent = "Draw something on the pad first."; fb.className = "feedback bad"; }
      return;
    }
    awarded[p.no] = true;
    g_xp(2, "Free Draw: " + p.no);
    g_study();
    var fb2 = g_byId("gFb");
    if (fb2) { fb2.textContent = "✓ Nice drawing of " + p.no + "! +2 XP"; fb2.className = "feedback ok"; }
    paintPrompt();
  });
  g_on("gDownload", "click", function () {
    if (pad && typeof pad.downloadPNG === "function") {
      try { pad.downloadPNG("s-pen-drawing.png"); g_toast("Downloading your drawing…"); return; }
      catch (e) { /* fall through */ }
    }
    g_toast("Download is not available for this pad.");
  });
}

/* ============================== handwritten flashcards ============================== */

function renderHandFlash() {
  var cards = g_pick(g_pool(), 10);
  var idx = 0, known = 0;

  function renderCard() {
    var item = cards[idx], revealed = false, marked = false;
    g_set(g_head("Handwritten Flashcards",
        "Write the Norwegian word, then flip the card and mark yourself honestly.",
        "Card " + (idx + 1) + " / " + cards.length + " · Known: " + known) +
      '<section class="card" style="text-align:center">' + g_icon(item) +
      '<p class="bigword" style="font-size:clamp(1.8rem,6vw,2.6rem)">' + g_esc(item.en) + "</p>" +
      '<p class="muted">Write it in Norwegian:</p>' +
      '<div id="gPad" style="text-align:left"></div>' +
      '<label class="muted" for="gType" style="display:block;margin-top:1rem;text-align:left">' +
      "Or type it (optional check):</label>" +
      '<input class="typeinput" id="gType" type="text" autocomplete="off" autocapitalize="none" spellcheck="false">' +
      '<p class="feedback" id="gFb" aria-live="polite"></p>' +
      '<div id="gAnswer"></div>' +
      '<div class="btnrow" style="justify-content:center">' +
      '<button type="button" class="btn" id="gCheckType">Check typed</button>' +
      '<button type="button" class="btn primary" id="gFlip">Flip / Show answer</button>' +
      "</div></section>" + g_back("games"));

    var pad = null;
    if (typeof makeCanvas === "function") {
      try {
        pad = makeCanvas("", { expected: item.no });
        if (pad && pad.el) g_byId("gPad").appendChild(pad.el);
      } catch (e) { pad = null; }
    }
    if (!pad) g_byId("gPad").innerHTML = '<p class="muted">Writing pad unavailable — type the word instead.</p>';

    function fb(msg, ok) {
      var el = g_byId("gFb"); if (!el) return;
      el.textContent = msg; el.className = "feedback " + (ok ? "ok" : "bad");
    }
    g_on("gCheckType", "click", function () {
      var raw = (g_byId("gType").value || "").trim().toLowerCase();
      if (!raw) { fb("Type the Norwegian word first.", false); return; }
      if (raw === item.no.toLowerCase()) fb("✓ Typed correctly! Flip the card to see the example.", true);
      else fb("✗ Not quite — check the spelling, or flip the card.", false);
    });
    g_on("gType", "keydown", function (e) { if (e.key === "Enter") g_byId("gCheckType").click(); });
    g_on("gFlip", "click", function () {
      if (revealed) return;
      revealed = true;
      g_speak(item);
      var ans = g_byId("gAnswer");
      ans.innerHTML = '<p class="bigword">' + g_esc(item.no) + "</p>" +
        (item.pron ? '<p class="pron">' + g_esc(item.pron) + "</p>" : "") +
        '<p class="meaning">' + g_esc(item.en) + "</p>" + g_exampleHtml(item) +
        '<p class="muted">Compare with your writing. How did you do?</p>' +
        '<div class="btnrow" style="justify-content:center">' +
        '<button type="button" class="btn good" id="gKnow">✓ I know it</button>' +
        '<button type="button" class="btn" id="gLearning">Still learning</button>' +
        '<button type="button" class="btn blue" id="gHear">🔊 Hear it</button></div>';
      g_on("gHear", "click", function () { g_speak(item, true); });
      function mark(result) {
        if (marked) return;
        marked = true;
        if (result === "known") { known++; g_xp(2, "Handwritten Flashcards"); }
        else g_xp(1, "Handwritten Flashcards practice");
        g_mark(item.no, result);
        idx++;
        if (idx < cards.length) renderCard();
        else g_finish({ title: "Handwritten Flashcards — done!", score: known, total: cards.length,
          detail: "Words marked “still learning” will come back in review.",
          again: function () { renderHandFlash(); } });
      }
      g_on("gKnow", "click", function () { mark("known"); });
      g_on("gLearning", "click", function () { mark("weak"); });
    });
  }
  renderCard();
}
