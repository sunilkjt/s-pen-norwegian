// S Pen Norwegian v3 — Basic A1 data. Very basic first, S Pen writing first.
// Bokmål, absolute beginner, simple European English. No dependencies.
window.BASIC = {
  config: {
    defaultMode: "basic",
    basicLessonMax: 30,          // A1 lessons shown as the main path in Basic mode
    firstLessonsShown: 12,       // lessons 1-12 open on the Basic home screen
    laterLessonMin: 31,          // 31-36 are A2: "Later — after A1 basics"
    // Game / worksheet word pool in Basic mode: only very basic A1 lessons
    // (letters, greetings, introducing, numbers, days, people, food,
    // shopping, bus/train, home, work basics) plus extraWords below.
    poolLessonIds: [1, 2, 3, 4, 6, 8, 9, 10, 12, 15, 17, 18, 19],
    poolMaxWordLength: 14,
    lessonChunkSize: 4,          // Part 1 = first 4 words, then a rest break
    basicQuizQuestions: 3
  },

  // The Norwegian alphabet: 29 letters (A-Z + Æ Ø Å).
  alphabet: [
    { upper: "A", lower: "a", pron: "ah", example: "ape", exampleEn: "monkey" },
    { upper: "B", lower: "b", pron: "beh", example: "bok", exampleEn: "book" },
    { upper: "C", lower: "c", pron: "seh", example: "camping", exampleEn: "camping" },
    { upper: "D", lower: "d", pron: "deh", example: "dag", exampleEn: "day" },
    { upper: "E", lower: "e", pron: "eh", example: "eple", exampleEn: "apple" },
    { upper: "F", lower: "f", pron: "ef", example: "fisk", exampleEn: "fish" },
    { upper: "G", lower: "g", pron: "geh", example: "gutt", exampleEn: "boy" },
    { upper: "H", lower: "h", pron: "hah", example: "hus", exampleEn: "house" },
    { upper: "I", lower: "i", pron: "ee", example: "is", exampleEn: "ice cream" },
    { upper: "J", lower: "j", pron: "yeh", example: "ja", exampleEn: "yes" },
    { upper: "K", lower: "k", pron: "kah", example: "katt", exampleEn: "cat" },
    { upper: "L", lower: "l", pron: "el", example: "lampe", exampleEn: "lamp" },
    { upper: "M", lower: "m", pron: "em", example: "melk", exampleEn: "milk" },
    { upper: "N", lower: "n", pron: "en", example: "nese", exampleEn: "nose" },
    { upper: "O", lower: "o", pron: "oo", example: "ost", exampleEn: "cheese" },
    { upper: "P", lower: "p", pron: "peh", example: "pære", exampleEn: "pear" },
    { upper: "Q", lower: "q", pron: "koo", example: "quiz", exampleEn: "quiz" },
    { upper: "R", lower: "r", pron: "ehr — roll the r a little", example: "rød", exampleEn: "red" },
    { upper: "S", lower: "s", pron: "es", example: "sol", exampleEn: "sun" },
    { upper: "T", lower: "t", pron: "teh", example: "takk", exampleEn: "thank you" },
    { upper: "U", lower: "u", pron: "oo — lips small and round", example: "uke", exampleEn: "week" },
    { upper: "V", lower: "v", pron: "veh", example: "vann", exampleEn: "water" },
    { upper: "W", lower: "w", pron: "dobbelt-veh (double v)", example: "wifi", exampleEn: "wifi" },
    { upper: "X", lower: "x", pron: "eks", example: "xylofon", exampleEn: "xylophone" },
    { upper: "Y", lower: "y", pron: "ee — lips round", example: "yoghurt", exampleEn: "yoghurt" },
    { upper: "Z", lower: "z", pron: "sett", example: "zebra", exampleEn: "zebra" },
    { upper: "Æ", lower: "æ", pron: "eh — like a in cat, longer", example: "vær", exampleEn: "weather" },
    { upper: "Ø", lower: "ø", pron: "uh — lips round, like i in bird", example: "brød", exampleEn: "bread" },
    { upper: "Å", lower: "å", pron: "aw — like o in or", example: "blå", exampleEn: "blue" }
  ],

  numbers: [
    { n: 0, no: "null", pron: "nul", en: "zero" },
    { n: 1, no: "en", pron: "ehn", en: "one" },
    { n: 2, no: "to", pron: "too", en: "two" },
    { n: 3, no: "tre", pron: "treh", en: "three" },
    { n: 4, no: "fire", pron: "FEE-reh", en: "four" },
    { n: 5, no: "fem", pron: "fem", en: "five" },
    { n: 6, no: "seks", pron: "seks", en: "six" },
    { n: 7, no: "sju", pron: "shoo", en: "seven" },
    { n: 8, no: "åtte", pron: "OT-teh", en: "eight" },
    { n: 9, no: "ni", pron: "nee", en: "nine" },
    { n: 10, no: "ti", pron: "tee", en: "ten" }
  ],

  step0Phrases: [
    { no: "hei", pron: "hay", en: "hi / hello", example: "Hei!", exampleEn: "Hi!" },
    { no: "takk", pron: "tahk", en: "thank you", example: "Takk!", exampleEn: "Thank you!" },
    { no: "jeg heter Sunil", pron: "yay HEH-ter Sunil", en: "my name is Sunil", example: "Hei, jeg heter Sunil.", exampleEn: "Hi, my name is Sunil." },
    { no: "jeg bor i Jessheim", pron: "yay boor ee YESS-haym", en: "I live in Jessheim", example: "Jeg bor i Jessheim.", exampleEn: "I live in Jessheim." }
  ],

  // Extra very-basic words for games/worksheets (food, home, work, nature).
  extraWords: [
    { no: "eple", pron: "EP-leh", en: "apple", example: "Jeg liker eple.", exampleEn: "I like apple." },
    { no: "vann", pron: "vahn", en: "water", example: "Jeg drikker vann.", exampleEn: "I drink water." },
    { no: "kaffe", pron: "KAH-feh", en: "coffee", example: "Jeg liker kaffe.", exampleEn: "I like coffee." },
    { no: "melk", pron: "melk", en: "milk", example: "Melken er kald.", exampleEn: "The milk is cold." },
    { no: "ost", pron: "oost", en: "cheese", example: "Jeg liker ost.", exampleEn: "I like cheese." },
    { no: "hus", pron: "hoos", en: "house", example: "Huset er stort.", exampleEn: "The house is big." },
    { no: "bok", pron: "book", en: "book", example: "Boken er ny.", exampleEn: "The book is new." },
    { no: "katt", pron: "kaht", en: "cat", example: "Katten sover.", exampleEn: "The cat sleeps." },
    { no: "hund", pron: "hoon", en: "dog", example: "Hunden er snill.", exampleEn: "The dog is kind." },
    { no: "sol", pron: "sool", en: "sun", example: "Solen skinner.", exampleEn: "The sun is shining." },
    { no: "bil", pron: "beel", en: "car", example: "Bilen er blå.", exampleEn: "The car is blue." },
    { no: "buss", pron: "bus", en: "bus", example: "Bussen er her.", exampleEn: "The bus is here." },
    { no: "kopp", pron: "kop", en: "cup", example: "Koppen er ren.", exampleEn: "The cup is clean." },
    { no: "glass", pron: "glahs", en: "glass", example: "Glasset er rent.", exampleEn: "The glass is clean." },
    { no: "tallerken", pron: "tah-LER-ken", en: "plate", example: "Tallerkenen er ren.", exampleEn: "The plate is clean." },
    { no: "ren", pron: "rehn", en: "clean", example: "Det er rent.", exampleEn: "It is clean." },
    { no: "skitten", pron: "SHEET-ten", en: "dirty", example: "Det er skittent.", exampleEn: "It is dirty." },
    { no: "jobb", pron: "yob", en: "work / job", example: "Jeg er på jobb.", exampleEn: "I am at work." },
    { no: "vakt", pron: "vahkt", en: "shift", example: "Jeg har vakt i dag.", exampleEn: "I have a shift today." },
    { no: "pause", pron: "POW-seh", en: "break", example: "Pausen er nå.", exampleEn: "The break is now." },
    { no: "ja", pron: "yah", en: "yes", example: "Ja, takk.", exampleEn: "Yes, please." },
    { no: "nei", pron: "nay", en: "no", example: "Nei, takk.", exampleEn: "No, thank you." },
    { no: "god", pron: "goo", en: "good", example: "God dag!", exampleEn: "Good day!" },
    { no: "stor", pron: "stoor", en: "big", example: "Huset er stort.", exampleEn: "The house is big." },
    { no: "liten", pron: "LEE-ten", en: "small", example: "Katten er liten.", exampleEn: "The cat is small." }
  ],

  copySentences: [
    { no: "Hei, jeg heter Sunil.", pron: "hay, yay HEH-ter Sunil", en: "Hi, my name is Sunil." },
    { no: "Jeg bor i Jessheim.", pron: "yay boor ee YESS-haym", en: "I live in Jessheim." },
    { no: "Jeg liker kaffe.", pron: "yay LEE-ker KAH-feh", en: "I like coffee." },
    { no: "Jeg jobber i dag.", pron: "yay YOB-ber ee dahg", en: "I work today." },
    { no: "Takk for hjelpen.", pron: "tahk for YEL-pen", en: "Thank you for the help." },
    { no: "Ha en fin dag!", pron: "hah ehn feen dahg", en: "Have a nice day!" },
    { no: "Jeg lærer norsk.", pron: "yay LEH-rer norsk", en: "I am learning Norwegian." },
    { no: "Det er kaldt i dag.", pron: "deh ehr kahlt ee dahg", en: "It is cold today." }
  ],

  // Sentence builder in Basic mode: only short 3-4 word sentences.
  basicSentences: [
    { words: ["Hei", "jeg", "heter", "Sunil"], en: "Hi, my name is Sunil.", hint: "Hei = hi, jeg = I, heter = is called." },
    { words: ["Jeg", "bor", "i", "Jessheim"], en: "I live in Jessheim.", hint: "bor = live, i = in." },
    { words: ["Jeg", "liker", "kaffe"], en: "I like coffee.", hint: "liker = like." },
    { words: ["Jeg", "liker", "brød"], en: "I like bread.", hint: "brød = bread." },
    { words: ["Jeg", "jobber", "i", "dag"], en: "I work today.", hint: "jobber = work, i dag = today." },
    { words: ["Takk", "for", "hjelpen"], en: "Thank you for the help.", hint: "takk = thank you." },
    { words: ["Jeg", "er", "på", "jobb"], en: "I am at work.", hint: "er = am, på jobb = at work." },
    { words: ["Det", "er", "kaldt"], en: "It is cold.", hint: "det = it, kaldt = cold." }
  ],

  worksheets: [
    { id: "letters", title: "Letter tracing A–Å", sub: "Trace big and small letters. Slow is good.", icon: "✎" },
    { id: "words", title: "Word tracing", sub: "Trace basic words over the faint letters.", icon: "✎" },
    { id: "copy", title: "Copy the sentence", sub: "Look at the sentence. Write it under.", icon: "✎" },
    { id: "memory", title: "Write from memory", sub: "See the picture. Write the Norwegian word.", icon: "✎" },
    { id: "dictation", title: "Listen & write", sub: "Hear a word. Write it with your S Pen.", icon: "🔊" },
    { id: "missing", title: "Missing letter", sub: "One letter is missing. Write it.", icon: "✎" },
    { id: "handflash", title: "Handwritten flashcards", sub: "Write the word, flip the card, check.", icon: "✎" }
  ]
};

// Galaxy AI Companion missions (v3 addition). Honest design: this web app
// cannot call Galaxy AI / Samsung SDK APIs. Each mission uses the phone's
// real Galaxy AI feature next to the app, then Sunil writes with his S Pen
// back in the app and marks it done himself (the app cannot detect Galaxy
// AI use). Language availability varies: Norwegian may need downloading in
// Settings > Galaxy AI. Some features use cloud processing; "process data
// only on device" is a privacy option in Galaxy AI settings where offered.
window.BASIC.galaxyMissions = [
  { id: "circle-search", title: "Circle to Search Hunt", feature: "Circle to Search",
    sub: "Circle a picture. Learn its name. Write it in Norwegian.",
    words: ["eple", "hus", "katt", "bil", "buss", "sol"],
    steps: [
      "Look at the big picture card below.",
      "Long-press the home button or navigation bar on your S26 Ultra.",
      "Draw a circle around the picture with your S Pen or finger.",
      "Read what Circle to Search shows. You can circle more than one thing.",
      "Come back here and write the Norwegian word with your S Pen."
    ] },
  { id: "interpreter", title: "Interpreter Practice", feature: "Interpreter + Live Translate",
    sub: "Say a small phrase. Hear it in Norwegian. Write it.",
    words: ["hei", "takk", "ja", "nei"],
    steps: [
      "Pick a phrase card below and copy it.",
      "Open Interpreter on your phone (quick panel or Galaxy AI in Settings).",
      "Check Norwegian is downloaded: Settings > Galaxy AI > Interpreter / Live Translate.",
      "Say the English phrase. Listen to the Norwegian.",
      "Come back here and write the Norwegian with your S Pen.",
      "Live Translate can also translate phone calls, if Norwegian is available."
    ] },
  { id: "note-assist", title: "Note Assist Export", feature: "Note Assist (Samsung Notes)",
    sub: "Send today's basic words to Samsung Notes. Make them beautiful.",
    words: ["hei", "takk", "kaffe", "vann"],
    steps: [
      "Tap Copy today's basic words, or Download notes.",
      "Open Samsung Notes and paste, or open the downloaded file.",
      "Use Note Assist to format, translate or summarise your notes.",
      "Write one word from your notes with your S Pen here."
    ] },
  { id: "sketch-image", title: "Sketch to Image Reward", feature: "Drawing Assist / Sketch to Image",
    sub: "Draw a word. Turn your drawing into art. Write the word.",
    words: ["eple", "hus", "katt", "bil"],
    steps: [
      "Draw the word on the canvas below with your S Pen.",
      "Tap Download my drawing (PNG).",
      "Open the picture in Gallery, or use Creative Studio / Drawing Assist.",
      "Use Sketch to Image to turn your sketch into polished art or a sticker.",
      "Come back here and write the Norwegian word."
    ] },
  { id: "writing-assist", title: "Writing Assist Check", feature: "Chat / Writing Assist",
    sub: "Check a small sentence. Write the good sentence.",
    words: ["jeg", "liker", "kaffe"],
    steps: [
      "Copy a basic sentence below.",
      "Paste it where you type (Messages or Samsung Notes).",
      "Use Samsung Keyboard Writing Assist / Chat Assist to check grammar and tone.",
      "Compare. What changed?",
      "Write the good sentence with your S Pen here."
    ] },
  { id: "speak-transcript", title: "Speak & Transcript", feature: "Transcript Assist + Audio Eraser",
    sub: "Record your voice. Listen. Write what you said.",
    words: ["hei", "takk", "jeg heter Sunil"],
    steps: [
      "Record yourself saying the phrase here. Listen to your voice.",
      "No score — just listen and try again. Slow is good.",
      "Optional: record in Samsung Voice Recorder and use Transcript Assist to turn speech into text.",
      "Noisy recording? Try Audio Eraser in Gallery to clean the sound.",
      "Write the phrase with your S Pen here."
    ] },
  { id: "photo-hunt", title: "Photo Word Hunt", feature: "Photo Assist / Generative Edit",
    sub: "Take a photo of a real thing. Write its Norwegian name on it.",
    words: ["kopp", "glass", "tallerken", "bok", "hus"],
    steps: [
      "Take a photo of a real basic thing at home or work, or pick a photo.",
      "Write the Norwegian word over your photo with your S Pen.",
      "Save your picture (PNG).",
      "Fun extra: open it in Gallery and try Photo Assist / Generative Edit.",
      "Write the word one more time here, from memory."
    ] },
  { id: "now-brief", title: "Morning Now Brief Routine", feature: "Now Brief + Now Nudge",
    sub: "One small writing card every morning. Five minutes.",
    words: ["god morgen", "hei", "takk"],
    steps: [
      "In the morning, look at your Now Brief on your S26 Ultra.",
      "Then open this app and do Today's Basic Writing: 1 letter, 3 words, 1 game.",
      "Now Nudge can remind you about things on your phone during the day.",
      "Honest note: this web app cannot plug into Now Brief or Now Nudge directly. That needs a native Android app — it is in the backlog for the APK phase.",
      "Write god morgen with your S Pen here."
    ] }
];
window.BASIC.interpreterPhrases = [
  { en: "Hello, my name is Sunil.", no: "Hei, jeg heter Sunil.", pron: "hay, yay HEH-ter Sunil" },
  { en: "Thank you very much.", no: "Tusen takk.", pron: "TOO-sen tahk" },
  { en: "I live in Jessheim.", no: "Jeg bor i Jessheim.", pron: "yay boor ee YESS-haym" },
  { en: "Can you help me?", no: "Kan du hjelpe meg?", pron: "kahn doo YEL-peh may" },
  { en: "I do not understand.", no: "Jeg forstår ikke.", pron: "yay for-SHTAWR IK-keh" },
  { en: "Where is the bus?", no: "Hvor er bussen?", pron: "voor ehr BUS-sen" }
];
