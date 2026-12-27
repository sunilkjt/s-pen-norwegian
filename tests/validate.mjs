// S Pen Norwegian — data/content validation. Node, no dependencies.
// Run: node tests/validate.mjs   (or npm test)
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok, detail) {
  console.log((ok ? "PASS" : "FAIL") + "  " + name + (detail ? " — " + detail : ""));
  if (!ok) failures++;
}
function loadGlobal(file, sandbox) {
  const code = readFileSync(join(root, file), "utf8");
  vm.runInNewContext(code, sandbox, { filename: file });
}
const sandbox = { window: {}, console };
sandbox.window = sandbox; // data files assign window.COURSE etc.
for (const f of ["data.js", "illustrations.js", "content.js", "basic.js"]) {
  check("exists " + f, existsSync(join(root, f)));
  loadGlobal(f, sandbox);
}
const { COURSE, ART, CONTENT, BASIC } = sandbox;

// Lessons
const lessons = COURSE.lessons;
check("36 lessons", lessons.length === 36, lessons.length + " lessons");
check("lesson ids 1..36 in order", lessons.every((l, i) => l.id === i + 1));
let itemCount = 0;
let itemsOk = true;
for (const l of lessons) {
  if (!l.title || !l.goal || !Array.isArray(l.items) || l.items.length < 5 || l.items.length > 8) itemsOk = false;
  for (const it of l.items || []) {
    itemCount++;
    for (const k of ["no", "pron", "en", "example", "exampleEn"]) if (!it[k]) itemsOk = false;
  }
}
check("every lesson 5-8 items, all fields present", itemsOk, itemCount + " items");
check("7 phrases", Array.isArray(COURSE.phrases) && COURSE.phrases.length === 7);

// Illustrations
check("ART mascots", ["fox", "bear", "cat", "bird", "viking"].every(m => ART.mascot(m, "happy").includes("<svg")));
check("ART emotions differ", ART.mascot("fox", "happy") !== ART.mascot("fox", "sleepy"));
check("ART scenes", ["fjord", "supermarket", "cafe", "house", "city", "workplace", "school"].every(s => ART.scene(s).includes("<svg")));
check("ART weather", ["sun", "rain", "snow", "cloud", "wind"].every(w => ART.weather(w).includes("<svg")));
const iconKeys = ART.ICON_KEYS || [];
check("icon count >= 60", iconKeys.length >= 60, iconKeys.length + " icons");
check("every ICON_KEY renders", iconKeys.every(k => (ART.icon(k) || "").includes("<svg")));
check("unknown icon is null", ART.icon("definitely-not-an-icon") === null);
let iconCovered = 0;
for (const l of lessons) for (const it of l.items) if (ART.iconFor(it)) iconCovered++;
console.log("INFO  vocabulary icon coverage: " + iconCovered + "/" + itemCount + " items have a picture icon (rest use letter tile)");
check("icon coverage at least 60 items", iconCovered >= 60, iconCovered + " covered");
check("eple-style mapping works", Boolean(ART.iconFor({ no: "eple", en: "apple" })));
check("banners", ["start", "everyday", "travel", "home", "work", "health", "official", "talking", "a2"].every(g => ART.banner(g).includes("<svg")));

// Content
check("3 stories", CONTENT.stories.length === 3);
check("story lines/questions", CONTENT.stories.every(st =>
  st.lines.length >= 8 && st.questions.length === 3 &&
  st.questions.every(q => q.options.includes(q.answer))));
check("4 grammar modules", CONTENT.grammar.length === 4);
check("grammar quiz answers valid", CONTENT.grammar.every(m =>
  m.quiz.length === 3 && m.quiz.every(q => q.options.includes(q.answer) && q.why)));
for (const place of ["city", "house"]) {
  const hs = CONTENT.explore[place].hotspots;
  check("explore " + place + " 10 hotspots", hs.length === 10 &&
    hs.every(h => h.no && h.pron && h.en && h.x >= 5 && h.x <= 95 && h.y >= 5 && h.y <= 95));
}
check("12 sentences", CONTENT.sentences.length === 12 &&
  CONTENT.sentences.every(s => s.words.length >= 3 && s.words.length <= 6 && s.en));
check("12 draw prompts", CONTENT.drawPrompts.length === 12 &&
  CONTENT.drawPrompts.every(d => d.no && d.en && iconKeys.includes(d.icon)));

// v3 Basic A1 data
check("BASIC config default basic", BASIC && BASIC.config && BASIC.config.defaultMode === "basic");
check("alphabet 29 letters A-Z + ÆØÅ",
  BASIC.alphabet.length === 29 &&
  BASIC.alphabet.map(a => a.upper).join("") === "ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ" &&
  BASIC.alphabet.every(a => a.lower === a.upper.toLowerCase() && a.pron && a.example && a.exampleEn));
check("numbers 0-10", BASIC.numbers.length === 11 &&
  BASIC.numbers.every((n, i) => n.n === i && n.no && n.pron && n.en));
check("step0 phrases", BASIC.step0Phrases.length === 4 &&
  BASIC.step0Phrases.every(p => p.no && p.pron && p.en) &&
  BASIC.step0Phrases[0].no === "hei" && BASIC.step0Phrases[1].no === "takk");
check("basic pool lessons are A1 only",
  BASIC.config.poolLessonIds.every(id => id >= 1 && id <= 19) &&
  !BASIC.config.poolLessonIds.some(id => id >= 31));
const basicPool = [];
{
  const seen = new Set();
  for (const l of lessons) {
    if (!BASIC.config.poolLessonIds.includes(l.id)) continue;
    for (const it of l.items) {
      if (it.no.length <= BASIC.config.poolMaxWordLength && it.no.split(/\s+/).length <= 3 && !seen.has(it.no.toLowerCase())) {
        seen.add(it.no.toLowerCase()); basicPool.push(it);
      }
    }
  }
  for (const it of BASIC.extraWords) {
    if (!seen.has(it.no.toLowerCase())) { seen.add(it.no.toLowerCase()); basicPool.push(it); }
  }
}
check("basic pool non-empty and all A1", basicPool.length >= 40, basicPool.length + " basic words");
check("extra basic words fields", BASIC.extraWords.length >= 20 &&
  BASIC.extraWords.every(w => w.no && w.pron && w.en && w.example && w.exampleEn));
check("copy sentences basic", BASIC.copySentences.length >= 6 &&
  BASIC.copySentences.every(x => x.no && x.pron && x.en && x.no.split(/\s+/).length <= 5));
check("basic sentences 3-4 words", BASIC.basicSentences.length >= 6 &&
  BASIC.basicSentences.every(x => x.words.length >= 3 && x.words.length <= 4 && x.en && x.hint));
check("7 writing worksheets", BASIC.worksheets.length === 7 &&
  ["letters","words","copy","memory","dictation","missing","handflash"]
    .every(id => BASIC.worksheets.some(w => w.id === id && w.title && w.sub)));
check("galaxy missions 8", Array.isArray(BASIC.galaxyMissions) && BASIC.galaxyMissions.length === 8 &&
  ["circle-search","interpreter","note-assist","sketch-image","writing-assist","speak-transcript","photo-hunt","now-brief"]
    .every(id => BASIC.galaxyMissions.some(m => m.id === id)));
check("galaxy missions complete + honest",
  BASIC.galaxyMissions.every(m => m.title && m.feature && m.sub &&
    Array.isArray(m.steps) && m.steps.length >= 4 && Array.isArray(m.words) && m.words.length >= 1));
check("interpreter phrases", BASIC.interpreterPhrases.length >= 5 &&
  BASIC.interpreterPhrases.every(p => p.en && p.no && p.pron));

// Files referenced by index.html exist
const index = readFileSync(join(root, "index.html"), "utf8");
const refs = [...index.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(r => !r.startsWith("http"));
check("index.html references exist", refs.every(r => existsSync(join(root, r))), refs.join(", "));
check("no external resources in index.html", !/(src|href)="https?:/.test(index));

// No private details in shipped text files
const shipped = ["index.html", "styles.css", "app.js", "data.js", "illustrations.js", "content.js", "basic.js", "games.js", "README.md", "DEVELOPMENT_LOG.md", "BACKLOG.md"];
const privatePatterns = [/Lerkelunden/i, /2067/, /@gmail/i, /D-nummer\s*\d/i, /\b\d{11}\b/, /\+47\s?\d{8}/];
let clean = true;
for (const f of shipped) {
  if (!existsSync(join(root, f))) continue;
  const text = readFileSync(join(root, f), "utf8");
  for (const re of privatePatterns) if (re.test(text)) { clean = false; console.log("  private pattern " + re + " in " + f); }
}
check("no private-detail strings", clean);

console.log(failures === 0 ? "\nALL CHECKS PASSED" : "\n" + failures + " CHECK(S) FAILED");
process.exit(failures === 0 ? 0 : 1);
