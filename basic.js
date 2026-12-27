// S Pen Norwegian v3–v9-local — Basic A1 data. Very basic first, S Pen writing first.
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
    basicQuizQuestions: 3,
    listenRates: { slow: 0.7, normal: 0.95 }, // slow / normal listen buttons (v6 local)
    inputModes: ["pen", "finger"], defaultInputMode: "pen", fingerBrushScale: 1.6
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

  // v4 local: more very-basic writing sets.
  personalPhrases: [
    { no: "jeg heter Sunil", pron: "yay HEH-ter Sunil", en: "my name is Sunil" },
    { no: "jeg bor i Jessheim", pron: "yay boor ee YESS-haym", en: "I live in Jessheim" },
    { no: "jeg jobber på Oslo lufthavn", pron: "yay YOB-ber paw OSH-loh LOFT-hahvn", en: "I work at Oslo Airport" },
    { no: "jeg er oppvasker", pron: "yay ehr OP-vahs-ker", en: "I am a dishwasher" },
    { no: "jeg lærer norsk", pron: "yay LEH-rer norsk", en: "I am learning Norwegian" },
    { no: "tusen takk", pron: "TOO-sen tahk", en: "thank you very much" }
  ],
  days: [
    { no: "mandag", pron: "MAHN-dahg", en: "Monday" },
    { no: "tirsdag", pron: "TEERS-dahg", en: "Tuesday" },
    { no: "onsdag", pron: "OONS-dahg", en: "Wednesday" },
    { no: "torsdag", pron: "TOORS-dahg", en: "Thursday" },
    { no: "fredag", pron: "FREH-dahg", en: "Friday" },
    { no: "lørdag", pron: "LUR-dahg", en: "Saturday" },
    { no: "søndag", pron: "SUN-dahg", en: "Sunday" }
  ],
  numbersMore: [
    { n: 11, no: "elleve", pron: "EL-veh", en: "eleven" },
    { n: 12, no: "tolv", pron: "tolv", en: "twelve" },
    { n: 13, no: "tretten", pron: "TRET-ten", en: "thirteen" },
    { n: 14, no: "fjorten", pron: "FYOR-ten", en: "fourteen" },
    { n: 15, no: "femten", pron: "FEM-ten", en: "fifteen" },
    { n: 16, no: "seksten", pron: "SEKS-ten", en: "sixteen" },
    { n: 17, no: "sytten", pron: "SYT-ten", en: "seventeen" },
    { n: 18, no: "atten", pron: "AT-ten", en: "eighteen" },
    { n: 19, no: "nitten", pron: "NIT-ten", en: "nineteen" },
    { n: 20, no: "tjue", pron: "TYOO-eh", en: "twenty" }
  ],
  foodHomeWords: ["eple", "brød", "melk", "ost", "kaffe", "vann", "kopp", "glass",
    "tallerken", "hus", "bord", "stol", "seng", "dør", "vindu", "lampe", "bok", "katt"],
  missingWordSentences: [
    { no: "Jeg ___ kaffe.", answer: "liker", full: "Jeg liker kaffe.", pron: "yay LEE-ker KAH-feh", en: "I like coffee." },
    { no: "Jeg ___ i Jessheim.", answer: "bor", full: "Jeg bor i Jessheim.", pron: "yay boor ee YESS-haym", en: "I live in Jessheim." },
    { no: "Hei, jeg ___ Sunil.", answer: "heter", full: "Hei, jeg heter Sunil.", pron: "hay, yay HEH-ter Sunil", en: "Hi, my name is Sunil." },
    { no: "Jeg ___ i dag.", answer: "jobber", full: "Jeg jobber i dag.", pron: "yay YOB-ber ee dahg", en: "I work today." },
    { no: "Det er ___ i dag.", answer: "kaldt", full: "Det er kaldt i dag.", pron: "deh ehr kahlt ee dahg", en: "It is cold today." },
    { no: "___ for hjelpen.", answer: "Takk", full: "Takk for hjelpen.", pron: "tahk for YEL-pen", en: "Thank you for the help." },
    { no: "Jeg ___ norsk.", answer: "lærer", full: "Jeg lærer norsk.", pron: "yay LEH-rer norsk", en: "I am learning Norwegian." },
    { no: "Koppen er ___.", answer: "ren", full: "Koppen er ren.", pron: "KOP-pen ehr rehn", en: "The cup is clean." }
  ],

  // v5 local: Æ/Ø/Å special practice. Only correct basic Bokmål words.
  specialLetters: [
    { upper: "Æ", lower: "æ", pron: "eh — like a in cat, longer", tip: "Æ is not A. Open your mouth: æ.",
      words: [
        { no: "vær", pron: "vehr", en: "weather", pair: "vær = weather (with æ)" },
        { no: "pære", pron: "PEH-reh", en: "pear", pair: "pære = pear (with æ)" },
        { no: "lærer", pron: "LEH-rer", en: "teacher / learn (jeg lærer)", pair: "lærer has æ two times" },
        { no: "kjære", pron: "KYEH-reh", en: "dear", pair: "kjære = dear (with æ)" }
      ] },
    { upper: "Ø", lower: "ø", pron: "uh — lips round, like i in bird", tip: "Ø is not O. Lips round: ø.",
      words: [
        { no: "brød", pron: "brurh", en: "bread", pair: "brød = bread (with ø)" },
        { no: "rød", pron: "rurh", en: "red", pair: "rød = red (with ø)" },
        { no: "grønn", pron: "grun", en: "green", pair: "grønn = green (with ø)" },
        { no: "søndag", pron: "SUN-dahg", en: "Sunday", pair: "søndag = Sunday (with ø)" },
        { no: "øye", pron: "OY-eh", en: "eye", pair: "øye = eye (starts with ø)" }
      ] },
    { upper: "Å", lower: "å", pron: "aw — like o in or", tip: "Å is not A. Small ring on top: å.",
      words: [
        { no: "blå", pron: "blaw", en: "blue", pair: "blå = blue (with å)" },
        { no: "båt", pron: "bawt", en: "boat", pair: "båt = boat (with å)" },
        { no: "måne", pron: "MAW-neh", en: "moon", pair: "måne = moon (with å)" },
        { no: "hår", pron: "hawr", en: "hair", pair: "hår = hair (with å)" },
        { no: "åtte", pron: "OT-teh", en: "eight (8)", pair: "åtte = eight (starts with å)" }
      ] }
  ],

  // v5 local: dishwasher work words, very simple.
  workWords: [
    { no: "tallerken", pron: "tah-LER-ken", en: "plate", example: "Tallerkenen er ren.", exampleEn: "The plate is clean." },
    { no: "glass", pron: "glahs", en: "glass", example: "Glasset er rent.", exampleEn: "The glass is clean." },
    { no: "kopp", pron: "kop", en: "cup", example: "Koppen er ren.", exampleEn: "The cup is clean." },
    { no: "kniv", pron: "kneev", en: "knife", example: "Kniven er her.", exampleEn: "The knife is here." },
    { no: "gaffel", pron: "GAH-fel", en: "fork", example: "Gaffelen er ren.", exampleEn: "The fork is clean." },
    { no: "skje", pron: "sheh", en: "spoon", example: "Skjeen er ren.", exampleEn: "The spoon is clean." },
    { no: "vask", pron: "vahsk", en: "wash / sink", example: "Jeg vasker.", exampleEn: "I wash." },
    { no: "ren", pron: "rehn", en: "clean", example: "Det er rent.", exampleEn: "It is clean." },
    { no: "skitten", pron: "SHEET-ten", en: "dirty", example: "Det er skittent.", exampleEn: "It is dirty." },
    { no: "hjelp", pron: "yelp", en: "help", example: "Jeg trenger hjelp.", exampleEn: "I need help." },
    { no: "pause", pron: "POW-seh", en: "break", example: "Pausen er nå.", exampleEn: "The break is now." },
    { no: "sjef", pron: "shehf", en: "boss / team leader", example: "Sjefen er snill.", exampleEn: "The boss is kind." }
  ],
  workPhrase: { no: "Kan du hjelpe meg?", pron: "kahn doo YEL-peh may", en: "Can you help me?" },

  // v5 local: My Basic Diary choices. Sentences stay very basic A1.
  diary: {
    months: ["januar", "februar", "mars", "april", "mai", "juni", "juli",
      "august", "september", "oktober", "november", "desember"],
    weather: [
      { no: "sol", pron: "sool", en: "sun", sentence: "Det er sol i dag.", sentenceEn: "It is sunny today." },
      { no: "regn", pron: "rayn", en: "rain", sentence: "Det regner i dag.", sentenceEn: "It is raining today." },
      { no: "snø", pron: "snurh", en: "snow", sentence: "Det snør i dag.", sentenceEn: "It is snowing today." },
      { no: "kaldt", pron: "kahlt", en: "cold", sentence: "Det er kaldt i dag.", sentenceEn: "It is cold today." },
      { no: "varmt", pron: "vahrmt", en: "warm", sentence: "Det er varmt i dag.", sentenceEn: "It is warm today." }
    ],
    work: [
      { id: "work", no: "jobb", en: "I work today", sentence: "I dag jobber jeg.", sentenceEn: "Today I work." },
      { id: "free", no: "fri", en: "I have a day off today", sentence: "I dag har jeg fri.", sentenceEn: "Today I have a day off." }
    ],
    feelings: [
      { no: "glad", pron: "glah", en: "happy", sentence: "Jeg er glad.", sentenceEn: "I am happy." },
      { no: "trøtt", pron: "trut", en: "tired", sentence: "Jeg er trøtt.", sentenceEn: "I am tired." },
      { no: "bra", pron: "brah", en: "good / fine", sentence: "Jeg har det bra.", sentenceEn: "I am fine." }
    ]
  },

  // v6 local: Speak basic phrases — listen, record, compare, self-mark.
  // No fake pronunciation score; speech recognition only if the browser
  // really offers it (nb-NO), as an honest "browser heard" try.
  speakPhrases: [
    { no: "hei", pron: "hay", en: "hi / hello" },
    { no: "takk", pron: "tahk", en: "thank you" },
    { no: "jeg heter Sunil", pron: "yay HEH-ter Sunil", en: "my name is Sunil" },
    { no: "jeg bor i Jessheim", pron: "yay boor ee YESS-haym", en: "I live in Jessheim" },
    { no: "kan du hjelpe meg", pron: "kahn doo YEL-peh may", en: "can you help me" },
    { no: "jeg forstår ikke", pron: "yay for-SHTAWR IK-keh", en: "I do not understand" },
    { no: "hvor er bussen", pron: "voor ehr BUS-sen", en: "where is the bus" },
    { no: "ha det bra", pron: "hah deh brah", en: "goodbye / take care" }
  ],


  // v7 local: shopping, bus/travel and colours — very basic A1 writing sets.
  shoppingWords: [
    { no: "butikk", pron: "boo-TIK", en: "shop", example: "Butikken er åpen.", exampleEn: "The shop is open." },
    { no: "melk", pron: "melk", en: "milk", example: "Melken er kald.", exampleEn: "The milk is cold." },
    { no: "brød", pron: "brurh", en: "bread", example: "Jeg liker brød.", exampleEn: "I like bread." },
    { no: "ost", pron: "oost", en: "cheese", example: "Jeg liker ost.", exampleEn: "I like cheese." },
    { no: "eple", pron: "EP-leh", en: "apple", example: "Eplet er rødt.", exampleEn: "The apple is red." },
    { no: "kaffe", pron: "KAH-feh", en: "coffee", example: "Jeg liker kaffe.", exampleEn: "I like coffee." },
    { no: "krone", pron: "KROO-neh", en: "krone (Norwegian money)", example: "Ti kroner.", exampleEn: "Ten kroner." }
  ],
  shoppingPhrases: [
    { no: "Hvor mye koster det?", pron: "voor MY-eh KOS-ter deh", en: "How much does it cost?" },
    { no: "Det koster ti kroner.", pron: "deh KOS-ter tee KROO-ner", en: "It costs ten kroner." }
  ],
  travelWords: [
    { no: "buss", pron: "bus", en: "bus", example: "Bussen er her.", exampleEn: "The bus is here." },
    { no: "tog", pron: "tawg", en: "train", example: "Toget er her.", exampleEn: "The train is here." },
    { no: "flyplass", pron: "FLY-plahs", en: "airport", example: "Flyplassen er stor.", exampleEn: "The airport is big." },
    { no: "billett", pron: "bil-LET", en: "ticket", example: "Jeg har billett.", exampleEn: "I have a ticket." },
    { no: "Jessheim", pron: "YESS-haym", en: "Jessheim (home town)", example: "Jeg bor i Jessheim.", exampleEn: "I live in Jessheim." },
    { no: "Oslo", pron: "OSH-loh", en: "Oslo (capital city)", example: "Oslo er stor.", exampleEn: "Oslo is big." }
  ],
  travelPhrase: { no: "Hvor er bussen?", pron: "voor ehr BUS-sen", en: "Where is the bus?" },
  colourWords: [
    { no: "rød", pron: "rurh", en: "red", example: "Eplet er rødt.", exampleEn: "The apple is red." },
    { no: "blå", pron: "blaw", en: "blue", example: "Bilen er blå.", exampleEn: "The car is blue." },
    { no: "grønn", pron: "grun", en: "green", example: "Treet er grønt.", exampleEn: "The tree is green." },
    { no: "gul", pron: "gool", en: "yellow", example: "Solen er gul.", exampleEn: "The sun is yellow." },
    { no: "svart", pron: "svahrt", en: "black", example: "Katten er svart.", exampleEn: "The cat is black." },
    { no: "hvit", pron: "veet", en: "white", example: "Snøen er hvit.", exampleEn: "The snow is white." },
    { no: "stor", pron: "stoor", en: "big", example: "Huset er stort.", exampleEn: "The house is big." },
    { no: "liten", pron: "LEE-ten", en: "small", example: "Katten er liten.", exampleEn: "The cat is small." }
  ],

  // v8 local: weather & clothes, time & day parts, body & feeling well.
  weatherClothesWords: [
    { no: "sol", pron: "sool", en: "sun", example: "Solen skinner.", exampleEn: "The sun is shining." },
    { no: "regn", pron: "rayn", en: "rain", example: "Det regner i dag.", exampleEn: "It is raining today." },
    { no: "snø", pron: "snurh", en: "snow", example: "Det snør i dag.", exampleEn: "It is snowing today." },
    { no: "kaldt", pron: "kahlt", en: "cold", example: "Det er kaldt i dag.", exampleEn: "It is cold today." },
    { no: "varmt", pron: "vahrmt", en: "warm", example: "Det er varmt i dag.", exampleEn: "It is warm today." },
    { no: "jakke", pron: "YAHK-keh", en: "jacket", example: "Jeg har jakke.", exampleEn: "I have a jacket." },
    { no: "lue", pron: "LOO-eh", en: "hat (warm cap)", example: "Jeg har lue.", exampleEn: "I have a warm hat." }
  ],
  weatherClothesPhrases: [
    { no: "Det er kaldt i dag.", pron: "deh ehr kahlt ee dahg", en: "It is cold today." },
    { no: "Jeg har jakke og lue.", pron: "yay hahr YAHK-keh aw LOO-eh", en: "I have a jacket and a warm hat." }
  ],
  dayPartWords: [
    { no: "morgen", pron: "MOR-gen", en: "morning", example: "God morgen!", exampleEn: "Good morning!" },
    { no: "dag", pron: "dahg", en: "day", example: "God dag!", exampleEn: "Good day!" },
    { no: "kveld", pron: "kvel", en: "evening", example: "God kveld!", exampleEn: "Good evening!" },
    { no: "natt", pron: "naht", en: "night", example: "God natt!", exampleEn: "Good night!" },
    { no: "klokka", pron: "KLOK-kah", en: "the clock / what time", example: "Hva er klokka?", exampleEn: "What time is it?" },
    { no: "tid", pron: "teed", en: "time", example: "Jeg har tid.", exampleEn: "I have time." }
  ],
  dayPartPhrases: [
    { no: "God morgen", pron: "goo MOR-gen", en: "Good morning" },
    { no: "God natt", pron: "goo naht", en: "Good night" },
    { no: "Hva er klokka?", pron: "vah ehr KLOK-kah", en: "What time is it?" }
  ],
  bodyWords: [
    { no: "hode", pron: "HOO-deh", en: "head", example: "Hodet mitt.", exampleEn: "My head." },
    { no: "hånd", pron: "hawn", en: "hand", example: "Hånden min.", exampleEn: "My hand." },
    { no: "mage", pron: "MAH-geh", en: "stomach / belly", example: "Magen min.", exampleEn: "My stomach." },
    { no: "syk", pron: "seek", en: "sick / ill", example: "Jeg er syk.", exampleEn: "I am sick." },
    { no: "frisk", pron: "frisk", en: "healthy / well", example: "Jeg er frisk.", exampleEn: "I am well." },
    { no: "vondt", pron: "voont", en: "pain / hurts", example: "Det gjør vondt.", exampleEn: "It hurts." }
  ],
  bodyPhrases: [
    { no: "Jeg er syk.", pron: "yay ehr seek", en: "I am sick." },
    { no: "Jeg er frisk.", pron: "yay ehr frisk", en: "I am well." },
    { no: "Jeg har vondt i hodet.", pron: "yay hahr voont ee HOO-deh", en: "My head hurts." }
  ],


  // v9 local: family & people, animals, home rooms — very basic A1.
  familyWords: [
    { no: "mor", pron: "moor", en: "mother / mum", example: "Mor er snill.", exampleEn: "Mum is kind." },
    { no: "far", pron: "fahr", en: "father / dad", example: "Far er snill.", exampleEn: "Dad is kind." },
    { no: "barn", pron: "bahrn", en: "child / children", example: "Barnet leker.", exampleEn: "The child plays." },
    { no: "venn", pron: "ven", en: "friend", example: "Vennen min er her.", exampleEn: "My friend is here." },
    { no: "mann", pron: "mahn", en: "man", example: "Mannen er stor.", exampleEn: "The man is big." },
    { no: "kvinne", pron: "KVIN-neh", en: "woman", example: "Kvinnen er snill.", exampleEn: "The woman is kind." }
  ],
  familyPhrases: [
    { no: "Jeg har en venn.", pron: "yay hahr ehn ven", en: "I have a friend." },
    { no: "Mor og far er snille.", pron: "moor aw fahr ehr SNIL-leh", en: "Mum and dad are kind." }
  ],
  animalWords: [
    { no: "katt", pron: "kaht", en: "cat", example: "Katten sover.", exampleEn: "The cat sleeps." },
    { no: "hund", pron: "hoon", en: "dog", example: "Hunden er snill.", exampleEn: "The dog is kind." },
    { no: "fugl", pron: "fool", en: "bird", example: "Fuglen flyr.", exampleEn: "The bird flies." },
    { no: "fisk", pron: "fisk", en: "fish", example: "Fisken svømmer.", exampleEn: "The fish swims." },
    { no: "bjørn", pron: "byurn", en: "bear", example: "Bjørnen sover.", exampleEn: "The bear sleeps." },
    { no: "rev", pron: "rehv", en: "fox", example: "Reven er rød.", exampleEn: "The fox is red." }
  ],
  animalPhrases: [
    { no: "Katten er liten.", pron: "KAHT-ten ehr LEE-ten", en: "The cat is small." },
    { no: "Jeg liker hunder.", pron: "yay LEE-ker HOON-er", en: "I like dogs." }
  ],
  roomWords: [
    { no: "kjøkken", pron: "SHUR-ken", en: "kitchen", example: "Kjøkkenet er rent.", exampleEn: "The kitchen is clean." },
    { no: "bad", pron: "bahd", en: "bathroom", example: "Badet er lite.", exampleEn: "The bathroom is small." },
    { no: "stue", pron: "STOO-eh", en: "living room", example: "Stuen er stor.", exampleEn: "The living room is big." },
    { no: "soverom", pron: "SAW-veh-rom", en: "bedroom", example: "Soverommet er stille.", exampleEn: "The bedroom is quiet." },
    { no: "dør", pron: "durh", en: "door", example: "Døren er åpen.", exampleEn: "The door is open." },
    { no: "vindu", pron: "VIN-doo", en: "window", example: "Vinduet er stort.", exampleEn: "The window is big." }
  ],
  roomPhrases: [
    { no: "Kjøkkenet er rent.", pron: "SHUR-keh-neh ehr rehnt", en: "The kitchen is clean." },
    { no: "Døren er åpen.", pron: "DUR-en ehr AW-pen", en: "The door is open." }
  ],

  worksheets: [
    { id: "letters", title: "Letter tracing A–Å", sub: "Trace big and small letters. Slow is good.", icon: "✎" },
    { id: "words", title: "Word tracing", sub: "Trace basic words over the faint letters.", icon: "✎" },
    { id: "copy", title: "Copy the sentence", sub: "Look at the sentence. Write it under.", icon: "✎" },
    { id: "memory", title: "Write from memory", sub: "See the picture. Write the Norwegian word.", icon: "✎" },
    { id: "dictation", title: "Listen & write", sub: "Hear a word. Write it here.", icon: "🔊" },
    { id: "missing", title: "Missing letter", sub: "One letter is missing. Write it.", icon: "✎" },
    { id: "handflash", title: "Handwritten flashcards", sub: "Write the word, flip the card, check.", icon: "✎" },
    { id: "personal", title: "Write about me", sub: "Trace and copy: my name, my home, my job.", icon: "✎" },
    { id: "daysnumbers", title: "Days & numbers writing", sub: "Mandag–søndag and numbers 0–20. Trace, hear, write.", icon: "✎" },
    { id: "foodhome", title: "Food & home words", sub: "See the picture. Trace it, then write from memory.", icon: "✎" },
    { id: "missingword", title: "Write the missing word", sub: "One word is missing in the small sentence. Write it.", icon: "✎" },
    { id: "special", title: "Æ Ø Å special practice", sub: "The 3 special Norwegian letters. Trace, hear, write.", icon: "Æ" },
    { id: "workwords", title: "Work words writing", sub: "Dishwasher words: tallerken, kopp, ren, skitten, hjelp.", icon: "✎" },
    { id: "diary", title: "My Basic Diary", sub: "Write your day in 3 small sentences. Saved by date.", icon: "✎" },
    { id: "weakreview", title: "Weak-word Writing Review", sub: "Your weak words first. Trace, write from memory, type to check.", icon: "↻" },
    { id: "shopping", title: "Shopping words & prices", sub: "Butikk, melk, brød, krone. Trace, hear, write. Hvor mye koster det?", icon: "✎" },
    { id: "travel", title: "Bus & travel basics", sub: "Buss, tog, flyplass, billett, Jessheim, Oslo. Hvor er bussen?", icon: "✎" },
    { id: "colours", title: "Colours & describing", sub: "Rød, blå, grønn, gul, svart, hvit, stor, liten.", icon: "✎" },
    { id: "weatherclothes", title: "Weather & clothes", sub: "Sol, regn, snø, kaldt, varmt, jakke, lue. Det er kaldt i dag.", icon: "✎" },
    { id: "dayparts", title: "Time & day parts", sub: "Morgen, dag, kveld, natt, klokka. God morgen, god natt.", icon: "✎" },
    { id: "bodywell", title: "Body & feeling well", sub: "Hode, hånd, mage, syk, frisk. Jeg er syk, jeg er frisk.", icon: "✎" },
    { id: "family", title: "Family & people", sub: "Mor, far, barn, venn, mann, kvinne. Trace, hear, write.", icon: "✎" },
    { id: "animals", title: "Animals", sub: "Katt, hund, fugl, fisk, bjørn, rev. See the picture, write it.", icon: "✎" },
    { id: "homerooms", title: "Home rooms", sub: "Kjøkken, bad, stue, soverom, dør, vindu.", icon: "✎" },
    { id: "historywords", title: "Write my history words", sub: "Words from your Picture History. Recent and weak first.", icon: "↻" }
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
      "Draw a circle around the picture here or finger.",
      "Read what Circle to Search shows. You can circle more than one thing.",
      "Come back here and write the Norwegian word here."
    ] },
  { id: "interpreter", title: "Interpreter Practice", feature: "Interpreter + Live Translate",
    sub: "Say a small phrase. Hear it in Norwegian. Write it.",
    words: ["hei", "takk", "ja", "nei"],
    steps: [
      "Pick a phrase card below and copy it.",
      "Open Interpreter on your phone (quick panel or Galaxy AI in Settings).",
      "Check Norwegian is downloaded: Settings > Galaxy AI > Interpreter / Live Translate.",
      "Say the English phrase. Listen to the Norwegian.",
      "Come back here and write the Norwegian here.",
      "Live Translate can also translate phone calls, if Norwegian is available."
    ] },
  { id: "note-assist", title: "Note Assist Export", feature: "Note Assist (Samsung Notes)",
    sub: "Send today's basic words to Samsung Notes. Make them beautiful.",
    words: ["hei", "takk", "kaffe", "vann"],
    steps: [
      "Tap Copy today's basic words, or Download notes.",
      "Open Samsung Notes and paste, or open the downloaded file.",
      "Use Note Assist to format, translate or summarise your notes.",
      "Write one word from your notes here here."
    ] },
  { id: "sketch-image", title: "Sketch to Image Reward", feature: "Drawing Assist / Sketch to Image",
    sub: "Draw a word. Turn your drawing into art. Write the word.",
    words: ["eple", "hus", "katt", "bil"],
    steps: [
      "Draw the word on the canvas below here.",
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
      "Write the good sentence here here."
    ] },
  { id: "speak-transcript", title: "Speak & Transcript", feature: "Transcript Assist + Audio Eraser",
    sub: "Record your voice. Listen. Write what you said.",
    words: ["hei", "takk", "jeg heter Sunil"],
    steps: [
      "Record yourself saying the phrase here. Listen to your voice.",
      "No score — just listen and try again. Slow is good.",
      "Optional: record in Samsung Voice Recorder and use Transcript Assist to turn speech into text.",
      "Noisy recording? Try Audio Eraser in Gallery to clean the sound.",
      "Write the phrase here here."
    ] },
  { id: "photo-hunt", title: "Photo Word Hunt", feature: "Photo Assist / Generative Edit",
    sub: "Take a photo of a real thing. Write its Norwegian name on it.",
    words: ["kopp", "glass", "tallerken", "bok", "hus"],
    steps: [
      "Take a photo of a real basic thing at home or work, or pick a photo.",
      "Write the Norwegian word over your photo here.",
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
      "Write god morgen here here."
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

// v7 local: simple writing achievements. Pure tests on saved state —
// no fake progress: every badge needs real saved activity.
window.BASIC.writingBadges = [
  { id: "first-letter", label: "First letter traced", sub: "Trace 1 Step 0 letter",
    test: s => Object.keys((s.step0 && s.step0.letters) || {}).length >= 1 },
  { id: "diary-7", label: "Diary writer: 7 entries", sub: "Write 7 diary entries",
    test: s => Object.keys((s.diary && s.diary.entries) || {}).length >= 7 },
  { id: "words-50", label: "50 words written", sub: "Write 50 worksheet words",
    test: s => ((s.writingStats && s.writingStats.wordsWritten) || 0) >= 50 },
  { id: "first-galaxy", label: "First Galaxy mission", sub: "Do 1 Galaxy AI mission",
    test: s => Object.keys(s.galaxyDone || {}).length >= 1 },
  { id: "pen-and-finger", label: "Pen + finger writer", sub: "Try S Pen and finger touch",
    test: s => Boolean(s.writingStats && s.writingStats.modesTried &&
      s.writingStats.modesTried.pen && s.writingStats.modesTried.finger) }
];

// v7 local: validate a progress export file before import. Pure function.
// Honest errors; nothing is changed here — the app asks before overwriting.
window.BASIC.validateProgressImport = function (obj) {
  const bad = error => ({ ok: false, error });
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return bad("This file is not a progress file.");
  if (obj.app !== "s-pen-norwegian") return bad("This file is not from S Pen Norwegian.");
  const s = obj.state;
  if (!s || typeof s !== "object" || Array.isArray(s)) return bad("No progress found in this file.");
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  for (const k of ["completed", "words", "storyDone", "grammarDone", "exploreSeen", "galaxyDone", "speakDone", "pictureHistory"]) {
    if (s[k] !== undefined && !isObj(s[k])) return bad("Progress file is broken (" + k + ").");
  }
  if (s.studyDays !== undefined && (!Array.isArray(s.studyDays) ||
      !s.studyDays.every(d => typeof d === "string"))) return bad("Progress file is broken (studyDays).");
  if (s.badges !== undefined && (!Array.isArray(s.badges) ||
      !s.badges.every(b => typeof b === "string"))) return bad("Progress file is broken (badges).");
  if (s.xp !== undefined && (typeof s.xp !== "number" || !isFinite(s.xp) || s.xp < 0)) {
    return bad("Progress file is broken (xp).");
  }
  if (s.mode !== undefined && s.mode !== "basic" && s.mode !== "full") return bad("Progress file is broken (mode).");
  if (s.inputMode !== undefined && s.inputMode !== "pen" && s.inputMode !== "finger") {
    return bad("Progress file is broken (inputMode).");
  }
  if (s.largerText !== undefined && typeof s.largerText !== "boolean") {
    return bad("Progress file is broken (largerText).");
  }
  if (s.onboardingSeen !== undefined && typeof s.onboardingSeen !== "boolean") {
    return bad("Progress file is broken (onboardingSeen).");
  }
  for (const k of ["step0", "writing", "diary", "writingStats"]) {
    if (s[k] !== undefined && !isObj(s[k])) return bad("Progress file is broken (" + k + ").");
  }
  if (s.diary && s.diary.entries !== undefined && !isObj(s.diary.entries)) {
    return bad("Progress file is broken (diary entries).");
  }
  if (obj.version !== undefined && (typeof obj.version !== "number" || obj.version < 1 || obj.version > 11)) {
    return bad("Progress file version is not supported.");
  }
  for (const [k, v] of Object.entries(s.pictureHistory || {})) {
    if (!isObj(v) || typeof v.no !== "string" || !v.no) {
      return bad("Progress file is broken (picture history entry " + k + ").");
    }
  }
  for (const [k, v] of Object.entries(s.words || {})) {
    if (!isObj(v) || typeof v.no !== "string" || !v.no) {
      return bad("Progress file is broken (word entry " + k + ").");
    }
  }
  for (const [k, v] of Object.entries((s.diary && s.diary.entries) || {})) {
    if (!isObj(v) || (v.sentences !== undefined && !Array.isArray(v.sentences))) {
      return bad("Progress file is broken (diary entry " + k + ").");
    }
  }
  return { ok: true, summary: {
    xp: s.xp || 0,
    lessons: Object.keys(s.completed || {}).length,
    diaryEntries: Object.keys((s.diary && s.diary.entries) || {}).length,
    pictures: Object.keys(s.pictureHistory || {}).length,
    exportedAt: typeof obj.exportedAt === "string" ? obj.exportedAt : ""
  } };
};

// v8 local: study calendar + honest streak. Pure functions on saved dates
// only — a day counts only if it is really in studyDays / diary entries.
window.BASIC.currentStreak = function (studyDays, todayStr) {
  const days = new Set(Array.isArray(studyDays) ? studyDays : []);
  const d = new Date(String(todayStr) + "T12:00:00Z");
  if (isNaN(d)) return 0;
  const iso = x => x.toISOString().slice(0, 10);
  if (!days.has(iso(d))) d.setUTCDate(d.getUTCDate() - 1); // streak can end yesterday
  let streak = 0;
  while (days.has(iso(d))) { streak++; d.setUTCDate(d.getUTCDate() - 1); }
  return streak;
};
window.BASIC.studyCalendar = function (year, month, studyDays, diaryDates, todayStr) {
  const study = new Set(Array.isArray(studyDays) ? studyDays : []);
  const diary = new Set(Array.isArray(diaryDates) ? diaryDates : []);
  const first = new Date(Date.UTC(year, month, 1, 12));
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0, 12)).getUTCDate();
  const leadingBlanks = (first.getUTCDay() + 6) % 7; // Monday first
  const pad = n => String(n).padStart(2, "0");
  const days = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const date = year + "-" + pad(month + 1) + "-" + pad(day);
    days.push({ date, day, study: study.has(date), diary: diary.has(date),
      today: date === todayStr });
  }
  return { year, month,
    monthName: (window.BASIC.diary.months || [])[month] || "",
    weekdays: ["man", "tir", "ons", "tor", "fre", "lør", "søn"],
    leadingBlanks, days,
    studyCount: days.filter(d => d.study).length,
    diaryCount: days.filter(d => d.diary).length };
};

// v8 local addition: dynamic Explore pictures + Picture History.
// Pure helpers (seeded pick, history record/list) so tests can drive them.
window.BASIC.exploreCategories = [
  { id: "all", label: "All" }, { id: "food", label: "Food" },
  { id: "home", label: "Home" }, { id: "city", label: "City" },
  { id: "work", label: "Work" }, { id: "weather", label: "Weather" },
  { id: "animals", label: "Animals" }
];
window.BASIC.exploreCategoryItems = {
  food: [...window.BASIC.shoppingWords,
    { no: "fisk", pron: "fisk", en: "fish", example: "Jeg liker fisk.", exampleEn: "I like fish." },
    { no: "vann", pron: "vahn", en: "water", example: "Jeg drikker vann.", exampleEn: "I drink water." },
    { no: "egg", pron: "eg", en: "egg", example: "Egget er hvitt.", exampleEn: "The egg is white." }],
  home: [
    { no: "hus", pron: "hoos", en: "house", example: "Huset er stort.", exampleEn: "The house is big." },
    { no: "bord", pron: "boor", en: "table", example: "Bordet er her.", exampleEn: "The table is here." },
    { no: "stol", pron: "stool", en: "chair", example: "Stolen er her.", exampleEn: "The chair is here." },
    { no: "seng", pron: "seng", en: "bed", example: "Sengen er god.", exampleEn: "The bed is good." },
    { no: "dør", pron: "durh", en: "door", example: "Døren er åpen.", exampleEn: "The door is open." },
    { no: "vindu", pron: "VIN-doo", en: "window", example: "Vinduet er stort.", exampleEn: "The window is big." },
    { no: "lampe", pron: "LAHM-peh", en: "lamp", example: "Lampen er på.", exampleEn: "The lamp is on." },
    { no: "bok", pron: "book", en: "book", example: "Boken er ny.", exampleEn: "The book is new." }],
  city: [...window.BASIC.travelWords,
    { no: "butikk", pron: "boo-TIK", en: "shop", example: "Butikken er åpen.", exampleEn: "The shop is open." },
    { no: "bil", pron: "beel", en: "car", example: "Bilen er blå.", exampleEn: "The car is blue." },
    { no: "skole", pron: "SKOO-leh", en: "school", example: "Skolen er stor.", exampleEn: "The school is big." },
    { no: "bank", pron: "bahnk", en: "bank", example: "Banken er her.", exampleEn: "The bank is here." }],
  work: [...window.BASIC.workWords],
  weather: [...window.BASIC.weatherClothesWords,
    { no: "vind", pron: "vin", en: "wind", example: "Det blåser i dag.", exampleEn: "It is windy today." },
    { no: "sky", pron: "shee", en: "cloud", example: "Skyen er hvit.", exampleEn: "The cloud is white." }],
  animals: [
    { no: "katt", pron: "kaht", en: "cat", example: "Katten sover.", exampleEn: "The cat sleeps." },
    { no: "hund", pron: "hoon", en: "dog", example: "Hunden er snill.", exampleEn: "The dog is kind." },
    { no: "fugl", pron: "fool", en: "bird", example: "Fuglen flyr.", exampleEn: "The bird flies." },
    { no: "fisk", pron: "fisk", en: "fish", example: "Fisken svømmer.", exampleEn: "The fish swims." },
    { no: "hest", pron: "hest", en: "horse", example: "Hesten er stor.", exampleEn: "The horse is big." },
    { no: "ku", pron: "koo", en: "cow", example: "Kuen er stor.", exampleEn: "The cow is big." },
    { no: "sau", pron: "sow", en: "sheep", example: "Sauen er hvit.", exampleEn: "The sheep is white." },
    { no: "bjørn", pron: "byurn", en: "bear", example: "Bjørnen sover.", exampleEn: "The bear sleeps." },
    { no: "rev", pron: "rehv", en: "fox", example: "Reven er rød.", exampleEn: "The fox is red." }]
};
window.BASIC.exploreCategoryFor = function (item) {
  if (!item) return "all";
  if (item.category && window.BASIC.exploreCategoryItems[item.category]) return item.category;
  const no = String(item.no || "").toLowerCase();
  for (const [cat, items] of Object.entries(window.BASIC.exploreCategoryItems)) {
    if (items.some(it => it.no.toLowerCase() === no)) return cat;
  }
  return "all";
};
// Deterministic seeded pick: same seed -> same set (daily set), a new
// seed/shuffle -> different items, avoiding immediate repeats when the
// pool is big enough.
window.BASIC.explorePick = function (pool, seedStr, count, avoidNos) {
  const items = Array.isArray(pool) ? pool.slice() : [];
  let h = 2166136261;
  const seed = String(seedStr || "");
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  let a = h >>> 0;
  const rnd = () => { a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  const avoid = new Set((avoidNos || []).map(x => String(x).toLowerCase()));
  const fresh = items.filter(it => !avoid.has(String(it.no).toLowerCase()));
  const picked = fresh.slice(0, count);
  if (picked.length < count) {
    for (const it of items) {
      if (picked.length >= count) break;
      if (!picked.includes(it)) picked.push(it);
    }
  }
  return picked;
};
// Record one Explore picture action. Returns {history, xpEligible} with a
// NEW history object. XP only for the first view of an item each day, so
// shuffling/tapping again cannot farm XP.
window.BASIC.recordPictureHistory = function (history, item, action, nowISO, todayStr) {
  const next = {};
  for (const [k, v] of Object.entries(history || {})) next[k] = { ...v };
  if (!item || !item.no) return { history: next, xpEligible: false };
  const key = String(item.no).toLowerCase();
  const e = next[key] || { no: item.no, en: item.en || "", pron: item.pron || "",
    category: item.category || "all", firstSeen: nowISO, lastSeen: nowISO,
    seenCount: 0, listenCount: 0, writtenCount: 0, xpDay: "" };
  e.no = item.no; e.en = item.en || e.en; e.pron = item.pron || e.pron;
  if (item.category) e.category = item.category;
  e.lastSeen = nowISO;
  let xpEligible = false;
  if (action === "view") {
    e.seenCount += 1;
    if (e.xpDay !== todayStr) { e.xpDay = todayStr; xpEligible = true; }
  } else if (action === "listen") e.listenCount += 1;
  else if (action === "write") { e.writtenCount += 1; e.writeDay = todayStr; }
  next[key] = e;
  return { history: next, xpEligible };
};
window.BASIC.pictureHistoryList = function (history, category, query) {
  const q = String(query || "").trim().toLowerCase();
  return Object.values(history || {})
    .filter(e => !category || category === "all" || e.category === category)
    .filter(e => !q || e.no.toLowerCase().includes(q) || (e.en || "").toLowerCase().includes(q))
    .sort((a, b) => String(b.lastSeen).localeCompare(String(a.lastSeen)));
};

// v9 local: dynamic Explore scenes. Hotspot items AND positions rotate
// daily (date seed) and on shuffle, avoiding immediate item repeats where
// the pool allows. Basic A1 pools only; every tap records Picture History
// in the app exactly like the Pictures tab.
window.BASIC.exploreSceneSlots = [
  { x: 12, y: 20 }, { x: 30, y: 34 }, { x: 48, y: 22 }, { x: 68, y: 34 },
  { x: 88, y: 24 }, { x: 16, y: 62 }, { x: 36, y: 76 }, { x: 56, y: 60 },
  { x: 74, y: 78 }, { x: 90, y: 60 }
];
window.BASIC.exploreScenes = [
  { id: "city", title: "Explore the city", scene: "city", category: "city",
    pool: [...window.BASIC.exploreCategoryItems.city,
      { no: "park", pron: "pahrk", en: "park", example: "Parken er grønn.", exampleEn: "The park is green." },
      { no: "bro", pron: "broo", en: "bridge", example: "Broen er stor.", exampleEn: "The bridge is big." },
      { no: "fjell", pron: "fyell", en: "mountain", example: "Fjellet er høyt.", exampleEn: "The mountain is high." },
      { no: "apotek", pron: "ah-poh-TEK", en: "pharmacy", example: "Apoteket er her.", exampleEn: "The pharmacy is here." },
      { no: "kafé", pron: "kah-FEH", en: "café", example: "Kaféen er åpen.", exampleEn: "The café is open." }] },
  { id: "house", title: "Explore the house", scene: "house", category: "home",
    pool: [...window.BASIC.exploreCategoryItems.home, ...window.BASIC.roomWords,
      { no: "nøkkel", pron: "NUR-kel", en: "key", example: "Nøkkelen er her.", exampleEn: "The key is here." },
      { no: "kjøkken", pron: "SHUR-ken", en: "kitchen", example: "Kjøkkenet er rent.", exampleEn: "The kitchen is clean." }] },
  { id: "supermarket", title: "Explore the supermarket", scene: "supermarket", category: "food",
    pool: [...window.BASIC.exploreCategoryItems.food,
      { no: "banan", pron: "bah-NAHN", en: "banana", example: "Bananen er gul.", exampleEn: "The banana is yellow." },
      { no: "ris", pron: "rees", en: "rice", example: "Jeg liker ris.", exampleEn: "I like rice." },
      { no: "te", pron: "teh", en: "tea", example: "Jeg drikker te.", exampleEn: "I drink tea." },
      { no: "kake", pron: "KAH-keh", en: "cake", example: "Kaken er god.", exampleEn: "The cake is good." }] },
  { id: "workplace", title: "Explore the workplace", scene: "workplace", category: "work",
    pool: [...window.BASIC.exploreCategoryItems.work,
      { no: "flyplass", pron: "FLY-plahs", en: "airport", example: "Flyplassen er stor.", exampleEn: "The airport is big." },
      { no: "jobb", pron: "yob", en: "work / job", example: "Jeg er på jobb.", exampleEn: "I am at work." },
      { no: "vakt", pron: "vahkt", en: "shift", example: "Jeg har vakt i dag.", exampleEn: "I have a shift today." },
      { no: "såpe", pron: "SAW-peh", en: "soap", example: "Såpen er her.", exampleEn: "The soap is here." }] }
];
window.BASIC.sceneHotspots = function (sceneId, seedStr, count, avoidNos) {
  const scene = window.BASIC.exploreScenes.find(s => s.id === sceneId) ||
    window.BASIC.exploreScenes[0];
  const seenPool = new Set();
  const dedupedPool = scene.pool.filter(it => {
    const k = String(it.no).toLowerCase();
    if (seenPool.has(k)) return false;
    seenPool.add(k); return true;
  });
  const n = Math.max(1, Math.min(count || 8, dedupedPool.length,
    window.BASIC.exploreSceneSlots.length));
  const items = window.BASIC.explorePick(dedupedPool, seedStr, n, avoidNos || []);
  const slotPool = window.BASIC.exploreSceneSlots.map((s, i) => ({ no: "slot" + i, ...s }));
  const slots = window.BASIC.explorePick(slotPool, String(seedStr) + "-slots", n, []);
  return items.map((it, i) => ({ ...it, id: scene.id + "-" + String(it.no).toLowerCase(),
    category: scene.category, x: slots[i].x, y: slots[i].y }));
};
// v9 local: Picture History learning loop. Honest stats from saved counts
// only; favourite category = most seen+listened+written actions.
window.BASIC.pictureHistoryStats = function (history) {
  const entries = Object.values(history || {});
  const stats = { pictures: entries.length, seen: 0, listened: 0, written: 0,
    favouriteCategory: null, favouriteCount: 0 };
  const byCat = {};
  for (const e of entries) {
    stats.seen += e.seenCount || 0;
    stats.listened += e.listenCount || 0;
    stats.written += e.writtenCount || 0;
    const cat = e.category || "all";
    byCat[cat] = (byCat[cat] || 0) + (e.seenCount || 0) +
      (e.listenCount || 0) + (e.writtenCount || 0);
  }
  for (const [cat, count] of Object.entries(byCat)) {
    if (count > stats.favouriteCount) {
      stats.favouriteCategory = cat; stats.favouriteCount = count;
    }
  }
  return stats;
};
// Words for "Write my history words": weak history words first, then most
// recent, then least-written. Pure; app adds trace/memory/dictation modes.
window.BASIC.historyWorksheetItems = function (history, weakNos, count) {
  const weak = new Set((weakNos || []).map(x => String(x).toLowerCase()));
  return Object.values(history || {})
    .slice()
    .sort((a, b) => {
      const aw = weak.has(String(a.no).toLowerCase()) ? 0 : 1;
      const bw = weak.has(String(b.no).toLowerCase()) ? 0 : 1;
      if (aw !== bw) return aw - bw;
      const recent = String(b.lastSeen || "").localeCompare(String(a.lastSeen || ""));
      if (recent) return recent;
      return (a.writtenCount || 0) - (b.writtenCount || 0);
    })
    .slice(0, count || 6)
    .map(e => ({ no: e.no, pron: e.pron || "", en: e.en || "",
      example: "", exampleEn: "", category: e.category || "all",
      weak: weak.has(String(e.no).toLowerCase()) }));
};
