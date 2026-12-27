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
check("icon count >= 153", iconKeys.length >= 153, iconKeys.length + " icons");
check("every ICON_KEY renders", iconKeys.every(k => (ART.icon(k) || "").includes("<svg")));
check("unknown icon is null", ART.icon("definitely-not-an-icon") === null);
let iconCovered = 0;
for (const l of lessons) for (const it of l.items) if (ART.iconFor(it)) iconCovered++;
console.log("INFO  vocabulary icon coverage: " + iconCovered + "/" + itemCount + " items have a picture icon (rest use letter tile)");
check("icon coverage at least 200 items", iconCovered >= 200, iconCovered + " covered");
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
check("25 writing worksheets", BASIC.worksheets.length === 25 &&
  ["letters","words","copy","memory","dictation","missing","handflash","personal","daysnumbers","foodhome","missingword","special","workwords","diary","weakreview","shopping","travel","colours","weatherclothes","dayparts","bodywell","family","animals","homerooms","historywords"]
    .every(id => BASIC.worksheets.some(w => w.id === id && w.title && w.sub)));
check("æøå special letters + words", Array.isArray(BASIC.specialLetters) &&
  BASIC.specialLetters.map(L => L.upper).join("") === "ÆØÅ" &&
  BASIC.specialLetters.every(L => L.lower === L.upper.toLowerCase() && L.pron && L.tip &&
    L.words.length >= 4 && L.words.every(w => w.no && w.pron && w.en && w.pair &&
      w.no.toLowerCase().includes(L.lower) && ART.iconFor(w))));
check("work words + phrase", BASIC.workWords.length >= 12 &&
  ["tallerken","glass","kopp","kniv","gaffel","skje","vask","ren","skitten","hjelp","pause","sjef"]
    .every(no => BASIC.workWords.some(w => w.no === no)) &&
  BASIC.workWords.every(w => w.pron && w.en && w.example && w.exampleEn && ART.iconFor(w)) &&
  BASIC.workPhrase.no === "Kan du hjelpe meg?" && BASIC.workPhrase.pron && BASIC.workPhrase.en);
check("diary choices basic", BASIC.diary && BASIC.diary.months.length === 12 &&
  BASIC.diary.weather.length === 5 && BASIC.diary.work.length === 2 &&
  BASIC.diary.feelings.length === 3 &&
  BASIC.diary.weather.every(w => w.no && w.pron && w.en && w.sentence && w.sentenceEn && ART.iconFor(w)) &&
  BASIC.diary.work.map(w => w.sentence).join("|") === "I dag jobber jeg.|I dag har jeg fri." &&
  BASIC.diary.feelings.every(f => f.no && f.pron && f.en && f.sentence && f.sentenceEn && ART.iconFor(f)));
const basicCovered = basicPool.filter(it => ART.iconFor(it)).length;
console.log("INFO  basic pool icon coverage: " + basicCovered + "/" + basicPool.length);
check("basic pool icon coverage 100%", basicCovered === basicPool.length, basicCovered + "/" + basicPool.length);
check("personal phrases basic", BASIC.personalPhrases.length >= 6 &&
  BASIC.personalPhrases.every(x => x.no && x.pron && x.en && ART.iconFor(x)));
check("days mandag-søndag", BASIC.days.length === 7 &&
  BASIC.days.map(d => d.no).join(",") === "mandag,tirsdag,onsdag,torsdag,fredag,lørdag,søndag" &&
  BASIC.days.every(d => d.pron && d.en && ART.iconFor(d)));
check("numbers 11-20", BASIC.numbersMore.length === 10 &&
  BASIC.numbersMore.every((n, i) => n.n === i + 11 && n.no && n.pron && n.en && ART.iconFor(n)));
check("food & home words have pictures", BASIC.foodHomeWords.length >= 16 &&
  BASIC.foodHomeWords.every(w => ART.iconFor({ no: w, en: "" })));
check("missing-word sentences valid", BASIC.missingWordSentences.length >= 6 &&
  BASIC.missingWordSentences.every(x => x.no.includes("___") && x.answer && x.full &&
    x.full.toLowerCase().includes(x.answer.toLowerCase()) &&
    x.full.split(/\s+/).length <= 5 && x.pron && x.en));
check("alphabet examples have pictures",
  BASIC.alphabet.every(a => ART.iconFor({ no: a.example, en: a.exampleEn })));
check("galaxy missions 8", Array.isArray(BASIC.galaxyMissions) && BASIC.galaxyMissions.length === 8 &&
  ["circle-search","interpreter","note-assist","sketch-image","writing-assist","speak-transcript","photo-hunt","now-brief"]
    .every(id => BASIC.galaxyMissions.some(m => m.id === id)));
check("galaxy missions complete + honest",
  BASIC.galaxyMissions.every(m => m.title && m.feature && m.sub &&
    Array.isArray(m.steps) && m.steps.length >= 4 && Array.isArray(m.words) && m.words.length >= 1));
check("interpreter phrases", BASIC.interpreterPhrases.length >= 5 &&
  BASIC.interpreterPhrases.every(p => p.en && p.no && p.pron));

// v6 local: listen rates, input mode, speak phrases, weak review, printable
check("listen rates slow 0.7 / normal faster",
  BASIC.config.listenRates.slow === 0.7 &&
  BASIC.config.listenRates.normal > BASIC.config.listenRates.slow &&
  BASIC.config.listenRates.normal <= 1);
check("input modes pen default + finger brush thicker",
  JSON.stringify(BASIC.config.inputModes) === JSON.stringify(["pen", "finger"]) &&
  BASIC.config.defaultInputMode === "pen" &&
  BASIC.config.fingerBrushScale > 1);
check("speak phrases 8 basic exact set",
  Array.isArray(BASIC.speakPhrases) && BASIC.speakPhrases.length === 8 &&
  BASIC.speakPhrases.map(p => p.no).join("|") ===
    "hei|takk|jeg heter Sunil|jeg bor i Jessheim|kan du hjelpe meg|jeg forstår ikke|hvor er bussen|ha det bra" &&
  BASIC.speakPhrases.every(p => p.pron && p.en));
const appCode = readFileSync(join(root, "app.js"), "utf8");
const gamesCode = readFileSync(join(root, "games.js"), "utf8");
check("slow/normal listen pair wired",
  appCode.includes("listenPairHtml") && appCode.includes("data-listen-rate") &&
  appCode.includes("listenRates().slow"));
check("weak-word writing review flow present",
  ["renderWeakReview", "weakReviewQueue", "Trace", "Write from memory", "Type to check",
   "No weak words right now"].every(s => appCode.includes(s)));
check("speak record-compare honest present",
  ["renderSpeakPhrases", "renderSpeakPhrase", "MediaRecorder", "getUserMedia",
   "Microphone permission was not given", "nb-NO", "no pronunciation score"]
    .every(s => appCode.includes(s)));
check("printable worksheet offline present",
  ["printableWorksheetHtml", "renderPrintSheet", "basic-norwegian-worksheet-",
   "Trace:", "Write from memory:"].every(s => appCode.includes(s)) &&
  !/https?:\/\//.test(appCode.slice(appCode.indexOf("function printableWorksheetHtml"),
    appCode.indexOf("function renderPrintSheet"))));
// v7 local: shopping/travel/colours, export/import validation, writing badges
check("shopping words & prices basic + pictured",
  BASIC.shoppingWords.length >= 7 &&
  ["butikk","melk","brød","ost","eple","kaffe","krone"].every(no => BASIC.shoppingWords.some(w => w.no === no)) &&
  BASIC.shoppingWords.every(w => w.pron && w.en && w.example && w.exampleEn && ART.iconFor(w)) &&
  BASIC.shoppingPhrases.some(s => s.no === "Hvor mye koster det?") &&
  BASIC.shoppingPhrases.every(s => s.pron && s.en));
check("travel basics + pictured",
  BASIC.travelWords.length >= 6 &&
  ["buss","tog","flyplass","billett","Jessheim","Oslo"].every(no => BASIC.travelWords.some(w => w.no === no)) &&
  BASIC.travelWords.every(w => w.pron && w.en && w.example && w.exampleEn && ART.iconFor(w)) &&
  BASIC.travelPhrase.no === "Hvor er bussen?" && BASIC.travelPhrase.pron && BASIC.travelPhrase.en);
check("colours & describing + pictured",
  BASIC.colourWords.length >= 8 &&
  ["rød","blå","grønn","gul","svart","hvit","stor","liten"].every(no => BASIC.colourWords.some(w => w.no === no)) &&
  BASIC.colourWords.every(w => w.pron && w.en && w.example && w.exampleEn && ART.iconFor(w)));
check("progress import validation honest",
  typeof BASIC.validateProgressImport === "function" &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", version: 7, state: { xp: 10, completed: { 1: "2026-12-27" }, diary: { entries: { "2026-12-27": {} } } } }).ok === true &&
  BASIC.validateProgressImport(null).ok === false &&
  BASIC.validateProgressImport({ app: "other", state: {} }).ok === false &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian" }).ok === false &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", state: { xp: -5 } }).ok === false &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", state: { studyDays: "nope" } }).ok === false &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", state: { mode: "hard" } }).ok === false);
check("writing badges 5, real-activity tests",
  Array.isArray(BASIC.writingBadges) && BASIC.writingBadges.length === 5 &&
  ["first-letter","diary-7","words-50","first-galaxy","pen-and-finger"].every(id =>
    BASIC.writingBadges.some(b => b.id === id && b.label && b.sub && typeof b.test === "function")) &&
  BASIC.writingBadges.every(b => b.test({}) === false) &&
  BASIC.writingBadges.find(b => b.id === "words-50").test({ writingStats: { wordsWritten: 50 } }) === true &&
  BASIC.writingBadges.find(b => b.id === "pen-and-finger").test({ writingStats: { modesTried: { pen: true } } }) === false &&
  BASIC.writingBadges.find(b => b.id === "pen-and-finger").test({ writingStats: { modesTried: { pen: true, finger: true } } }) === true);
check("export/import + badges wired in app",
  ["progressExportObject", "exportProgress", "importProgressFile", "validateProgressImport",
   "REPLACE the progress on this device", "Nothing was changed", "My writing badges",
   "Move my progress", "countWritten", "recordInputTried", "writingStats"]
    .every(s => appCode.includes(s)));
// v8 local: weather/clothes, day parts, body/well, study calendar, larger text
check("weather & clothes basic + pictured",
  BASIC.weatherClothesWords.length >= 7 &&
  ["sol","regn","snø","kaldt","varmt","jakke","lue"].every(no => BASIC.weatherClothesWords.some(w => w.no === no)) &&
  BASIC.weatherClothesWords.every(w => w.pron && w.en && w.example && w.exampleEn && ART.iconFor(w)) &&
  BASIC.weatherClothesPhrases.some(s => s.no === "Det er kaldt i dag.") &&
  BASIC.weatherClothesPhrases.every(s => s.pron && s.en));
check("time & day parts basic + pictured",
  BASIC.dayPartWords.length >= 6 &&
  ["morgen","dag","kveld","natt","klokka"].every(no => BASIC.dayPartWords.some(w => w.no === no)) &&
  BASIC.dayPartWords.every(w => w.pron && w.en && w.example && w.exampleEn && ART.iconFor(w)) &&
  ["God morgen","God natt"].every(no => BASIC.dayPartPhrases.some(s => s.no === no && s.pron && s.en)));
check("body & feeling well basic + pictured",
  BASIC.bodyWords.length >= 6 &&
  ["hode","hånd","mage","syk","frisk"].every(no => BASIC.bodyWords.some(w => w.no === no)) &&
  BASIC.bodyWords.every(w => w.pron && w.en && w.example && w.exampleEn && ART.iconFor(w)) &&
  ["Jeg er syk.","Jeg er frisk."].every(no => BASIC.bodyPhrases.some(s => s.no === no && s.pron && s.en)));
check("study calendar honest dots",
  typeof BASIC.studyCalendar === "function" &&
  (() => { const c = BASIC.studyCalendar(2026, 11, ["2026-12-26","2026-12-27"], ["2026-12-27"], "2026-12-27");
    return c.monthName === "desember" && c.days.length === 31 && c.leadingBlanks === 1 &&
      c.weekdays.join(",") === "man,tir,ons,tor,fre,lør,søn" &&
      c.studyCount === 2 && c.diaryCount === 1 &&
      c.days[26].today === true && c.days[26].study === true && c.days[26].diary === true &&
      c.days[25].study === true && c.days[25].diary === false && c.days[0].study === false; })() &&
  BASIC.studyCalendar(2027, 1, [], [], "2027-02-01").days.length === 28);
check("current streak honest from saved dates",
  typeof BASIC.currentStreak === "function" &&
  BASIC.currentStreak([], "2026-12-27") === 0 &&
  BASIC.currentStreak(["2026-12-27"], "2026-12-27") === 1 &&
  BASIC.currentStreak(["2026-12-25","2026-12-26"], "2026-12-27") === 2 &&
  BASIC.currentStreak(["2026-12-20","2026-12-26","2026-12-27"], "2026-12-27") === 2 &&
  BASIC.currentStreak(["2026-12-20"], "2026-12-27") === 0);
check("larger text + calendar + a11y wired in app",
  ["applyLargerText", "setLargerText", "largerTextToggleHtml", "data-larger-text",
   "Aa Larger text", "studyCalendarHtml", "wireStudyCalendar", "My study calendar",
   "data-cal-day", "No diary entry this day", "weatherclothes", "dayparts", "bodywell",
   "Undo last writing stroke", "Write with finger touch, no S Pen needed",
   "Listen slow in Norwegian"].every(s => appCode.includes(s)) &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", state: { largerText: "yes" } }).ok === false &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", state: { largerText: true } }).ok === true);
const stylesCode = readFileSync(join(root, "styles.css"), "utf8");
check("larger-text + focus + calendar styles present",
  ["html.larger-text", ":focus-visible", ".calgrid", ".calday.today", ".dot.study", ".dot.diary",
   ".exploregrid", ".newbadge", ".historyitem", ".historythumb"]
    .every(s => stylesCode.includes(s)));
check("explore categories + pictured pool sets",
  BASIC.exploreCategories.map(c => c.id).join(",") === "all,food,home,city,work,weather,animals" &&
  ["food","home","city","work","weather","animals"].every(cat =>
    BASIC.exploreCategoryItems[cat].length >= 6 &&
    BASIC.exploreCategoryItems[cat].every(w => w.no && w.pron && w.en && ART.iconFor(w))) &&
  BASIC.exploreCategoryFor({ no: "katt", en: "cat" }) === "animals" &&
  BASIC.exploreCategoryFor({ no: "jakke", en: "jacket" }) === "weather");
check("explore dynamic pick seeded + shuffle avoids repeats",
  (() => { const pool = BASIC.exploreCategoryItems.food.concat(BASIC.exploreCategoryItems.home);
    const a = BASIC.explorePick(pool, "2026-12-27-all-basic-0", 6, []);
    const a2 = BASIC.explorePick(pool, "2026-12-27-all-basic-0", 6, []);
    const b = BASIC.explorePick(pool, "2026-12-27-all-basic-1", 6, a.map(i => i.no));
    const c = BASIC.explorePick(pool, "2026-12-28-all-basic-0", 6, []);
    return a.length === 6 && a.map(i => i.no).join() === a2.map(i => i.no).join() &&
      b.every(i => !a.some(x => x.no === i.no)) &&
      c.map(i => i.no).join() !== a.map(i => i.no).join(); })());
check("picture history add/update/count/sort/xp-once",
  (() => { const item = { no: "eple", en: "apple", pron: "EP-leh", category: "food" };
    let r = BASIC.recordPictureHistory({}, item, "view", "2026-12-27T10:00:00Z", "2026-12-27");
    if (!r.xpEligible || r.history.eple.seenCount !== 1) return false;
    r = BASIC.recordPictureHistory(r.history, item, "view", "2026-12-27T11:00:00Z", "2026-12-27");
    if (r.xpEligible || r.history.eple.seenCount !== 2) return false; // no XP farming same day
    r = BASIC.recordPictureHistory(r.history, item, "listen", "2026-12-27T11:05:00Z", "2026-12-27");
    r = BASIC.recordPictureHistory(r.history, item, "write", "2026-12-27T11:10:00Z", "2026-12-27");
    if (r.history.eple.listenCount !== 1 || r.history.eple.writtenCount !== 1) return false;
    r = BASIC.recordPictureHistory(r.history, item, "view", "2026-12-28T09:00:00Z", "2026-12-28");
    if (!r.xpEligible) return false; // new day, XP again
    r = BASIC.recordPictureHistory(r.history,
      { no: "buss", en: "bus", pron: "bus", category: "city" }, "view", "2026-12-28T10:00:00Z", "2026-12-28");
    const list = BASIC.pictureHistoryList(r.history, "all", "");
    return list.length === 2 && list[0].no === "buss" && // recent first
      BASIC.pictureHistoryList(r.history, "food", "").length === 1 &&
      BASIC.pictureHistoryList(r.history, "all", "app").length === 1 &&
      BASIC.pictureHistoryList({}, "all", "").length === 0; })());
check("dynamic explore + history wired in app",
  ["renderExplore", "renderPictureHistory", "renderExploreScenes", "explorePoolItems",
   "exploreRefreshSet", "Show different items", "Picture History", "data-explore-cat",
   "data-history-item", "Clear picture history", "recordPicture", "pictureHistory",
   "Explore Pictures", "New</span>"].every(s => appCode.includes(s)) &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", state: { pictureHistory: [] } }).ok === false &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", state: { pictureHistory: {} } }).ok === true);
check("family + animals + home rooms basic + pictured",
  [["familyWords",["mor","far","barn","venn","mann","kvinne"]],
   ["animalWords",["katt","hund","fugl","fisk","bjørn","rev"]],
   ["roomWords",["kjøkken","bad","stue","soverom","dør","vindu"]]].every(([key,nos]) =>
    nos.every(no => BASIC[key].some(w => w.no === no)) &&
    BASIC[key].every(w => w.pron && w.en && w.example && w.exampleEn && ART.iconFor(w))) &&
  [BASIC.familyPhrases, BASIC.animalPhrases, BASIC.roomPhrases].every(ph =>
    ph.length >= 2 && ph.every(x => x.no && x.pron && x.en)));
check("dynamic explore scenes seeded + shuffle + positions",
  BASIC.exploreScenes.map(s => s.id).join(",") === "city,house,supermarket,workplace" &&
  BASIC.exploreScenes.every(s => s.title && s.scene && s.category && s.pool.length >= 12 &&
    s.pool.every(w => w.no && w.pron && w.en && ART.iconFor(w)) &&
    ART.scene(s.scene).includes("<svg")) &&
  (() => { for (const s of BASIC.exploreScenes) {
      const a = BASIC.sceneHotspots(s.id, "2026-12-27-" + s.id + "-basic-0", 8, []);
      const a2 = BASIC.sceneHotspots(s.id, "2026-12-27-" + s.id + "-basic-0", 8, []);
      const b = BASIC.sceneHotspots(s.id, "2026-12-27-" + s.id + "-basic-1", 8, a.map(i => i.no));
      const c = BASIC.sceneHotspots(s.id, "2026-12-28-" + s.id + "-basic-0", 8, []);
      if (a.length !== 8 || a.map(i => i.no + i.x + i.y).join() !== a2.map(i => i.no + i.x + i.y).join()) return false;
      const deduped = new Set(s.pool.map(w => w.no.toLowerCase())).size;
      const minOverlap = Math.max(0, 16 - deduped); // 8 shown + 8 shuffled from deduped pool
      if (b.filter(i => a.some(j => j.no === i.no)).length > Math.max(2, minOverlap)) return false; // shuffle mostly new
      if (c.map(i => i.no).join() === a.map(i => i.no).join()) return false; // daily rotation
      if (!a.every(h => h.x >= 5 && h.x <= 95 && h.y >= 5 && h.y <= 95 && h.category === s.category)) return false;
      if (new Set(a.map(h => h.x + "," + h.y)).size !== 8) return false; // distinct positions
    } return true; })());
check("picture history stats + history worksheet items honest",
  (() => { let h = {};
    let r = BASIC.recordPictureHistory(h, { no: "eple", en: "apple", pron: "EP-leh", category: "food" }, "view", "2026-12-27T10:00:00Z", "2026-12-27"); h = r.history;
    r = BASIC.recordPictureHistory(h, { no: "eple", en: "apple", pron: "EP-leh", category: "food" }, "listen", "2026-12-27T10:05:00Z", "2026-12-27"); h = r.history;
    r = BASIC.recordPictureHistory(h, { no: "katt", en: "cat", pron: "kaht", category: "animals" }, "write", "2026-12-27T11:00:00Z", "2026-12-27"); h = r.history;
    const st = BASIC.pictureHistoryStats(h);
    const empty = BASIC.pictureHistoryStats({});
    const items = BASIC.historyWorksheetItems(h, ["katt"], 6);
    return st.pictures === 2 && st.seen === 1 && st.listened === 1 && st.written === 1 &&
      st.favouriteCategory === "food" && st.favouriteCount === 2 &&
      empty.pictures === 0 && empty.favouriteCategory === null &&
      items.length === 2 && items[0].no === "katt" && items[0].weak === true &&
      items[1].no === "eple" && BASIC.historyWorksheetItems({}, [], 6).length === 0; })());
check("dynamic scenes + history loop wired in app",
  ["sceneHotspots", "exploreSceneShuffle", "sceneShuffleBtn", "Dynamic scenes",
   "pictureHistoryStats", "historyWorksheetItems", "historyWriteBtn",
   "Write my history words", "Your picture learning", "favourite:",
   "historyLimit", "historyMoreBtn", "Show more (", "family", "animals", "homerooms",
   "historywords", "No picture history yet"].every(s => appCode.includes(s)) &&
  [".historystats", ".hotspot"].every(s => stylesCode.includes(s)));
check("finger touch input mode present everywhere",
  ["inputModeFromSaved", "pointerAllowed", "setInputMode", "isFingerMode",
   "No S Pen? Write with finger", "No S Pen? Tap Finger touch", "data-input-mode",
   "inputHintSeen", "fingerBrushScale"].every(s => appCode.includes(s)) &&
  gamesCode.includes("pointerAllowed"));

// v10 local: onboarding, PWA shell, coverage honesty, import history
check("phrase icon overrides honest",
  (() => { const k = w => { const m = (ART.iconFor({ no: w, en: "" }) || "").match(/icon-([a-z-]+)/); return m && m[1]; };
    return k("liker") === "thumbs-up" && k("liker ikke") === "thumbs-down" &&
      k("to \u2013 tre") === "number" && k("fire \u2013 fem") === "number" &&
      k("til venstre") === "arrow-left" && k("til h\u00f8yre") === "arrow-right" &&
      k("hotell") === "hotel" && k("kanskje") === null; })());
check("onboarding welcome wired + persisted",
  ["renderWelcome", "finishWelcome", "onboardingSeen", "Skip welcome",
   "Start Step 0", "Basic A1. Slow is good.", "welcomedot"].every(x => appCode.includes(x)) &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", state: { onboardingSeen: "yes" } }).ok === false &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", state: { onboardingSeen: true, pictureHistory: { eple: { no: "eple" } } } }).summary.pictures === 1);
check("pwa manifest + service worker guard honest",
  (() => { try {
      const man = JSON.parse(readFileSync(join(root, "manifest.webmanifest"), "utf8"));
      const sw = readFileSync(join(root, "sw.js"), "utf8");
      const idx = readFileSync(join(root, "index.html"), "utf8");
      const shell = [...sw.matchAll(/"([a-z0-9._-]+)"/g)].map(m => m[1])
        .filter(x => /\.(html|css|js|webmanifest|svg)$/.test(x));
      return man.name && man.display === "standalone" && man.icons.length >= 1 &&
        man.icons.every(ic => existsSync(join(root, ic.src))) &&
        idx.includes('rel="manifest"') && idx.includes("theme-color") &&
        appCode.includes('"serviceWorker" in navigator') &&
        appCode.includes("/^https?:$/.test(window.location.protocol)") &&
        sw.includes("spen-norwegian-v11") && shell.length >= 9 &&
        shell.every(f => existsSync(join(root, f)));
    } catch (e) { return false; } })());
check("input-mode microcopy adaptive",
  appCode.includes("data-write-with") && !appCode.includes("With your S Pen.</p>") &&
  !gamesCode.includes("with your S Pen. 5 rounds"));

// v10 audit fixes: routes, dates, transient state, import depth, ink honesty
check("audit: local today + daily rotation",
  appCode.includes("getFullYear()") && appCode.includes("function dayIndex()") &&
  !appCode.includes("Date.now() / 86400000"));
check("audit: transient state cleared on mode/import/reset",
  appCode.includes("function resetTransientState()") &&
  (appCode.match(/resetTransientState\(\);/g) || []).length >= 3 &&
  appCode.includes("exploreShownKey"));
check("audit: back buttons + unknown route + basic review routing",
  appCode.includes("homeBackHtml") && appCode.includes("data-home-back") &&
  appCode.includes("KNOWN.includes(view)") &&
  appCode.includes('view === "review" && isBasic()'));
check("audit: import deep validation",
  BASIC.validateProgressImport({ app: "s-pen-norwegian", version: 99, state: {} }).ok === false &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", version: 10,
    state: { pictureHistory: { x: {} } } }).ok === false &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", version: 10,
    state: { words: { x: null } } }).ok === false &&
  BASIC.validateProgressImport({ app: "s-pen-norwegian", version: 11,
    state: { pictureHistory: { eple: { no: "eple" } }, words: {}, diary: { entries: {} } } }).ok === true);
check("audit: scene pools deduped",
  (() => { const hs = BASIC.sceneHotspots("house", "2026-12-27-house-0", 8, []);
    const nos = hs.map(h => h.no.toLowerCase());
    return new Set(nos).size === nos.length; })());
check("audit: write counts need ink, once per day; connect tap-only in pen mode",
  appCode.includes("pad.hasInk()") && appCode.includes("writeDay") &&
  gamesCode.includes("tapOnly") && basicCodeNoPen());
function basicCodeNoPen() {
  const basicCode = readFileSync(join(root, "basic.js"), "utf8");
  return !basicCode.includes("with your S Pen");
}


// v11 local: APK preparation (Capacitor config, build guide, WebView readiness)
check("capacitor config parses + placeholder appId marked",
  (() => { try {
      const cfg = JSON.parse(readFileSync(join(root, "capacitor.config.json"), "utf8"));
      const doc = readFileSync(join(root, "APK_BUILD.md"), "utf8");
      return cfg.appName === "S Pen Norwegian" && cfg.webDir === "." &&
        typeof cfg.appId === "string" && cfg.appId.includes("example") &&
        doc.includes("placeholder") && doc.includes(cfg.appId);
    } catch (e) { return false; } })());
check("apk build guide honest + complete sections",
  (() => { const doc = readFileSync(join(root, "APK_BUILD.md"), "utf8");
    return ["no APK has been built yet", "Android Studio", "npx cap add android",
      "npx cap sync android", "debug APK", "signing", "keystore",
      "RECORD_AUDIO", "Galaxy AI cannot be called", "S Pen SDK",
      "Pointer Events", "Google Play", "Direct APK",
      "icon-192.png", "icon-512.png", "Never share"].every(s => doc.includes(s)); })());
check("webview readiness: safe-area, share fallback, back history",
  (() => { const idx = readFileSync(join(root, "index.html"), "utf8");
    const css = readFileSync(join(root, "styles.css"), "utf8");
    return idx.includes("viewport-fit=cover") &&
      css.includes("env(safe-area-inset-top") && css.includes("env(safe-area-inset-bottom") &&
      ["isNativeWebView", "shareOrDownloadFile", "navigator.canShare",
       "AbortError", "popstate", "history.pushState", "history.replaceState"]
        .every(s => appCode.includes(s)); })());
check("icon + splash svg + manifest wiring",
  (() => { try {
      const man = JSON.parse(readFileSync(join(root, "manifest.webmanifest"), "utf8"));
      const icon = readFileSync(join(root, "icon.svg"), "utf8");
      const splash = readFileSync(join(root, "splash.svg"), "utf8");
      const sw = readFileSync(join(root, "sw.js"), "utf8");
      return man.icons.some(ic => ic.src === "icon.svg" && /maskable/.test(ic.purpose || "")) &&
        icon.includes("<svg") && icon.includes("512") &&
        splash.includes("<svg") && splash.includes("1080") && splash.includes("S Pen Norwegian") &&
        sw.includes("splash.svg") && sw.includes("spen-norwegian-v11");
    } catch (e) { return false; } })());
check("signing secrets gitignored, none shipped",
  (() => { const gi = readFileSync(join(root, ".gitignore"), "utf8");
    return ["*.keystore", "*.jks", "key.properties", "node_modules/", "android/"]
      .every(s => gi.includes(s)); })());

// Files referenced by index.html exist
const index = readFileSync(join(root, "index.html"), "utf8");
const refs = [...index.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(r => !r.startsWith("http"));
check("index.html references exist", refs.every(r => existsSync(join(root, r))), refs.join(", "));
check("no external resources in index.html", !/(src|href)="https?:/.test(index));

// No private details in shipped text files
const shipped = ["index.html", "styles.css", "app.js", "data.js", "illustrations.js", "content.js", "basic.js", "games.js", "sw.js", "manifest.webmanifest", "icon.svg", "splash.svg", "capacitor.config.json", "APK_BUILD.md", "README.md", "DEVELOPMENT_LOG.md", "BACKLOG.md"];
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
