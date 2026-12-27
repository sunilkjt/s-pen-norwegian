// S Pen Norwegian v2 — stories, grammar, explore, sentences, draw prompts.
// Bokmål, absolute beginner (A0), simple English. Pronunciation is a
// respelling for English speakers; CAPITAL letters = the strong part.
window.CONTENT = {

stories: [
{id:"cafe",title:"At the café",scene:"cafe",
intro:"Sunil goes to a café and orders a small coffee with milk.",
lines:[
{who:"fox",name:"Anna",no:"Hei! Velkommen til kafeen.",pron:"hay! VEL-kom-men til kah-FEH-en",en:"Hi! Welcome to the café."},
{who:"viking",name:"Sunil",no:"Hei! Jeg vil gjerne ha en kaffe.",pron:"hay! yay vil YEH-neh hah ehn KAH-feh",en:"Hi! I would like a coffee."},
{who:"fox",name:"Anna",no:"Stor eller liten?",pron:"stoor EL-ler LEE-ten",en:"Big or small?"},
{who:"viking",name:"Sunil",no:"En liten kaffe, takk.",pron:"ehn LEE-ten KAH-feh, tahk",en:"A small coffee, thank you."},
{who:"fox",name:"Anna",no:"Vil du ha melk?",pron:"vil doo hah melk",en:"Do you want milk?"},
{who:"viking",name:"Sunil",no:"Ja, litt melk, vær så snill.",pron:"yah, lit melk, vehr shaw snil",en:"Yes, a little milk, please."},
{who:"fox",name:"Anna",no:"Det blir førti kroner.",pron:"deh bleer FUR-tee KROO-ner",en:"That is forty kroner."},
{who:"viking",name:"Sunil",no:"Vær så god. Tusen takk!",pron:"vehr shaw goo. TOO-sen tahk",en:"Here you are. Thank you very much!"},
{who:"fox",name:"Anna",no:"Vær så god. Ha en fin dag!",pron:"vehr shaw goo. hah ehn feen dahg",en:"Here you are. Have a nice day!"}],
questions:[
{q:"What does Sunil want?",options:["A small coffee","A big tea","A glass of water"],answer:"A small coffee"},
{q:"Does Sunil want milk in his coffee?",options:["No, no milk","Yes, a little milk","Yes, a lot of milk"],answer:"Yes, a little milk"},
{q:"How much is the coffee?",options:["4 kroner","14 kroner","40 kroner"],answer:"40 kroner"}]},

{id:"supermarket",title:"Shopping at the supermarket",scene:"supermarket",
intro:"Sunil is at the supermarket and asks where the bread is.",
lines:[
{who:"viking",name:"Sunil",no:"Unnskyld, hvor er brødet?",pron:"UN-shil, voor ehr BRUR-deh",en:"Excuse me, where is the bread?"},
{who:"cat",name:"Ola",no:"Brødet er der borte, ved melken.",pron:"BRUR-deh ehr dehr BOR-teh, veh MEL-ken",en:"The bread is over there, by the milk."},
{who:"viking",name:"Sunil",no:"Takk! Jeg trenger også epler og ost.",pron:"tahk! yay TRENG-er OS-saw EP-ler og oost",en:"Thank you! I also need apples and cheese."},
{who:"cat",name:"Ola",no:"Eplene er her. Osten er i kjøleskapet.",pron:"EP-leh-neh ehr hehr. OOS-ten ehr ee SHUR-leh-skah-peh",en:"The apples are here. The cheese is in the fridge."},
{who:"cat",name:"Ola",no:"Hei! Er det alt?",pron:"hay! ehr deh alt",en:"Hi! Is that everything?"},
{who:"viking",name:"Sunil",no:"Ja, det er alt, takk.",pron:"yah, deh ehr alt, tahk",en:"Yes, that is everything, thank you."},
{who:"cat",name:"Ola",no:"Det blir hundre og tjue kroner.",pron:"deh bleer HUN-dreh og SHOO-eh KROO-ner",en:"That is one hundred and twenty kroner."},
{who:"viking",name:"Sunil",no:"Kan jeg betale med kort?",pron:"kahn yay beh-TAH-leh meh kort",en:"Can I pay by card?"},
{who:"cat",name:"Ola",no:"Ja, selvfølgelig. Ha det bra!",pron:"yah, sel-FURL-geh-lee. hah deh brah",en:"Yes, of course. Goodbye!"}],
questions:[
{q:"Where is the bread?",options:["By the milk","By the door","In the fridge"],answer:"By the milk"},
{q:"What else does Sunil need?",options:["Rice and fish","Apples and cheese","Coffee and cake"],answer:"Apples and cheese"},
{q:"How does Sunil pay?",options:["With cash","By card","He does not pay"],answer:"By card"}]},

{id:"work",title:"At work with the team leader",scene:"workplace",
intro:"Sunil starts his day at work and talks with his team leader.",
lines:[
{who:"bear",name:"Team leader",no:"God morgen, Sunil! Er du klar?",pron:"goo MOR-gen, Sunil! ehr doo klahr",en:"Good morning, Sunil! Are you ready?"},
{who:"viking",name:"Sunil",no:"God morgen! Ja, jeg er klar. Hvor skal jeg jobbe i dag?",pron:"goo MOR-gen! yah, yay ehr klahr. voor skahl yay YOB-beh ee dahg",en:"Good morning! Yes, I am ready. Where shall I work today?"},
{who:"bear",name:"Team leader",no:"I dag jobber du med tallerkener.",pron:"ee dahg YOB-ber doo meh tah-LER-keh-ner",en:"Today you work with plates."},
{who:"viking",name:"Sunil",no:"Greit. Hvor er de skitne tallerkenene?",pron:"grayt. voor ehr dee SHEET-neh tah-LER-keh-neh-neh",en:"OK. Where are the dirty plates?"},
{who:"bear",name:"Team leader",no:"De er her. Vask dem, vær så snill.",pron:"dee ehr hehr. vahsk dem, vehr shaw snil",en:"They are here. Wash them, please."},
{who:"viking",name:"Sunil",no:"Selvfølgelig. Når er pausen?",pron:"sel-FURL-geh-lee. nawr ehr POW-sen",en:"Of course. When is the break?"},
{who:"bear",name:"Team leader",no:"Pausen er klokka tolv.",pron:"POW-sen ehr KLOK-kah tol",en:"The break is at twelve o'clock."},
{who:"viking",name:"Sunil",no:"Fint, takk. Jeg liker å jobbe her.",pron:"feent, tahk. yay LEE-ker aw YOB-beh hehr",en:"Nice, thank you. I like working here."},
{who:"bear",name:"Team leader",no:"Bra jobbet, Sunil! Vi ses i morgen.",pron:"brah YOB-bet, Sunil! vee ses ee MOR-gen",en:"Good work, Sunil! See you tomorrow."}],
questions:[
{q:"What does Sunil work with today?",options:["Glasses","Plates","Cars"],answer:"Plates"},
{q:"When is the break?",options:["At ten o'clock","At twelve o'clock","At two o'clock"],answer:"At twelve o'clock"},
{q:"Does Sunil like working here?",options:["Yes, he likes it","No, he does not","He does not say"],answer:"Yes, he likes it"}]}
],

grammar: [
{id:"en-et",title:"en or et? (a / an)",mascot:"fox",
intro:"Every Norwegian thing-word is an en-word or an et-word. Learn en or et together with the word, like a colour tag on it.",
points:[
"en is for most words: en kopp, en bok.",
"et is for some words: et glass, et hus.",
"There is no easy rule — learn en or et with each new word.",
"The word 'the' goes at the end: koppen = the cup, glasset = the glass."],
examples:[
{no:"en kopp",pron:"ehn kop",en:"a cup",note:"en-word → koppen (the cup)"},
{no:"et glass",pron:"eht glahs",en:"a glass",note:"et-word → glasset (the glass)"},
{no:"en tallerken",pron:"ehn tah-LER-ken",en:"a plate",note:"en-word → tallerkenen (the plate)"},
{no:"et hus",pron:"eht hoos",en:"a house",note:"et-word → huset (the house)"},
{no:"en bok",pron:"ehn book",en:"a book",note:"en-word → boken (the book)"},
{no:"et bord",pron:"eht boor",en:"a table",note:"et-word → bordet (the table)"}],
quiz:[
{q:"How do you say 'a cup' in Norwegian?",options:["en kopp","et kopp","kopp en"],answer:"en kopp",why:"Kopp is an en-word: en kopp, koppen."},
{q:"How do you say 'the glass' in Norwegian?",options:["glassen","glass en","glasset"],answer:"glasset",why:"Glass is an et-word, so 'the' is -et at the end: glasset."},
{q:"How do you say 'a house' in Norwegian?",options:["en hus","et hus","hus et"],answer:"et hus",why:"Hus is an et-word: et hus, huset."}]},

{id:"vaere",title:"jeg er, du er — to be",mascot:"bear",
intro:"The word for 'am / is / are' is er. It is the same word for everybody — easy!",
points:[
"jeg er = I am, du er = you are.",
"han er = he is, hun er = she is.",
"vi er = we are, dere er = you (many people) are, de er = they are.",
"Yesterday it was var: Jeg var trøtt i går. (I was tired yesterday.)"],
examples:[
{no:"Jeg er Sunil.",pron:"yay ehr Sunil",en:"I am Sunil.",note:"jeg + er"},
{no:"Du er snill.",pron:"doo ehr snil",en:"You are kind.",note:"du + er — the same er"},
{no:"Hun er her.",pron:"hun ehr hehr",en:"She is here.",note:"hun = she"},
{no:"Vi er på jobb.",pron:"vee ehr paw yob",en:"We are at work.",note:"vi = we"},
{no:"De er glade.",pron:"dee ehr GLAH-deh",en:"They are happy.",note:"de = they (say 'dee')"},
{no:"Jeg var trøtt i går.",pron:"yay vahr trurt ee gawr",en:"I was tired yesterday.",note:"var = was, for yesterday"}],
quiz:[
{q:"How do you say 'She is here' in Norwegian?",options:["Hun var her.","Hun er her.","De er her."],answer:"Hun er her.",why:"Hun means she, and er means is now."},
{q:"How do you say 'I was tired' in Norwegian?",options:["Jeg er trøtt.","Du var trøtt.","Jeg var trøtt."],answer:"Jeg var trøtt.",why:"Var means was — it is finished, in the past."},
{q:"What does 'vi er' mean?",options:["they are","we are","you are"],answer:"we are",why:"Vi means we, so vi er is 'we are'."}]},

{id:"present",title:"Present tense ends in -r",mascot:"cat",
intro:"To say what you do now, most verbs end in -r. The -r is like a small 'now' flag at the end of the word.",
points:[
"jobbe → jobber (to work → works / is working).",
"The verb is the same for jeg, du, han and vi.",
"Jeg jobber, du jobber, vi jobber — no change!",
"Short verbs also get -r: bo → bor (to live → lives)."],
examples:[
{no:"Jeg jobber i dag.",pron:"yay YOB-ber ee dahg",en:"I work today.",note:"jobbe + r = jobber"},
{no:"Hun spiser brød.",pron:"hun SPEE-ser brurh",en:"She eats bread.",note:"spise + r = spiser"},
{no:"Jeg bor i Jessheim.",pron:"yay boor ee YESS-haym",en:"I live in Jessheim.",note:"bo + r = bor"},
{no:"Jeg lærer norsk.",pron:"yay LEH-rer norsk",en:"I am learning Norwegian.",note:"lære + r = lærer"},
{no:"Vi snakker norsk.",pron:"vee SNAH-ker norsk",en:"We speak Norwegian.",note:"snakke + r = snakker"},
{no:"Han liker kaffe.",pron:"hahn LEE-ker KAH-feh",en:"He likes coffee.",note:"like + r = liker"}],
quiz:[
{q:"How do you say 'She eats' in Norwegian?",options:["Hun spise.","Hun spiser.","Spiser hun."],answer:"Hun spiser.",why:"Now-verbs end in -r: spise + r = spiser."},
{q:"Jeg ___ i Jessheim. (I live in Jessheim.)",options:["bo","borte","bor"],answer:"bor",why:"Bo + r = bor, with the 'now' -r at the end."},
{q:"How do you say 'We speak Norwegian'?",options:["Vi snakke norsk.","Snakker vi norsk.","Vi snakker norsk."],answer:"Vi snakker norsk.",why:"Snakke + r = snakker, and it is the same for vi."}]},

{id:"questions",title:"Asking questions",mascot:"bird",
intro:"Question words go first, then the verb. The verb is always number two in the sentence, like the second wagon on a train.",
points:[
"hva = what, hvor = where, når = when, hvem = who.",
"Question word first, verb second: Hvor bor du?",
"Time first? The verb is still second: I dag jobber jeg.",
"Say hv- like v: hva sounds like 'vah'."],
examples:[
{no:"Hva heter du?",pron:"vah HEH-ter doo",en:"What is your name?",note:"hva (what) + heter (verb)"},
{no:"Hvor bor du?",pron:"voor boor doo",en:"Where do you live?",note:"hvor (where) + bor (verb)"},
{no:"Når jobber du?",pron:"nawr YOB-ber doo",en:"When do you work?",note:"når (when) + jobber (verb)"},
{no:"Hvem er hun?",pron:"vem ehr hun",en:"Who is she?",note:"hvem (who) + er (verb)"},
{no:"I dag jobber jeg.",pron:"ee dahg YOB-ber yay",en:"Today I work.",note:"I dag first, so jobber comes before jeg"},
{no:"Hvor er bussen?",pron:"voor ehr BUS-sen",en:"Where is the bus?",note:"hvor (where) + er (verb)"}],
quiz:[
{q:"How do you say 'Where do you live?' in Norwegian?",options:["Hvor du bor?","Hvor bor du?","Du hvor bor?"],answer:"Hvor bor du?",why:"The verb bor is number two, right after hvor."},
{q:"What does hva mean?",options:["when","who","what"],answer:"what",why:"Hva asks about a thing: Hva heter du?"},
{q:"How do you say 'Today I work' in Norwegian?",options:["I dag jeg jobber.","Jobber i dag jeg.","I dag jobber jeg."],answer:"I dag jobber jeg.",why:"Time first, verb second, then jeg."}]}
],

explore: {
city:{title:"Explore the city",scene:"city",hotspots:[
{id:"fjell",no:"fjell",pron:"fyell",en:"mountain",x:12,y:18,icon:"mountain"},
{id:"bank",no:"bank",pron:"bahnk",en:"bank",x:25,y:35,icon:"bank"},
{id:"apotek",no:"apotek",pron:"ah-poh-TEK",en:"pharmacy",x:45,y:35,icon:"pharmacy"},
{id:"skole",no:"skole",pron:"SKOO-leh",en:"school",x:70,y:35,icon:"school"},
{id:"park",no:"park",pron:"pahrk",en:"park",x:88,y:25,icon:"tree"},
{id:"bro",no:"bro",pron:"broo",en:"bridge",x:60,y:55,icon:"bridge"},
{id:"butikk",no:"butikk",pron:"boo-TIK",en:"shop",x:15,y:65,icon:"shop"},
{id:"kafe",no:"kafé",pron:"kah-FEH",en:"café",x:35,y:60,icon:"coffee"},
{id:"buss",no:"buss",pron:"bus",en:"bus",x:55,y:80,icon:"bus"},
{id:"stasjon",no:"stasjon",pron:"stah-SHOON",en:"station",x:80,y:70,icon:"train"}]},
house:{title:"Explore the house",scene:"house",hotspots:[
{id:"soverom",no:"soverom",pron:"SAW-veh-rom",en:"bedroom",x:22,y:28,icon:"bed"},
{id:"vindu",no:"vindu",pron:"VIN-doo",en:"window",x:50,y:22,icon:"window"},
{id:"bad",no:"bad",pron:"bahd",en:"bathroom",x:78,y:28,icon:"bathroom"},
{id:"lampe",no:"lampe",pron:"LAHM-peh",en:"lamp",x:50,y:45,icon:"lamp"},
{id:"dor",no:"dør",pron:"durh",en:"door",x:90,y:55,icon:"door"},
{id:"kjokken",no:"kjøkken",pron:"SHUR-ken",en:"kitchen",x:20,y:72,icon:"kitchen"},
{id:"stue",no:"stue",pron:"STOO-eh",en:"living room",x:72,y:72,icon:"sofa"},
{id:"bord",no:"bord",pron:"boor",en:"table",x:38,y:85,icon:"table"},
{id:"stol",no:"stol",pron:"stool",en:"chair",x:55,y:85,icon:"chair"},
{id:"nokkel",no:"nøkkel",pron:"NUR-kel",en:"key",x:90,y:82,icon:"key"}]}
},

sentences: [
{words:["Jeg","bor","i","Jessheim"],en:"I live in Jessheim",hint:"I + live + in + place"},
{words:["Jeg","jobber","på","flyplassen"],en:"I work at the airport",hint:"I + work + at + the airport"},
{words:["Jeg","vasker","tallerkener","på","jobb"],en:"I wash plates at work",hint:"I + wash + plates + at work"},
{words:["Jeg","liker","kaffe","og","brød"],en:"I like coffee and bread",hint:"I + like + coffee + and + bread"},
{words:["Hun","spiser","et","eple"],en:"She eats an apple",hint:"she + eats + an + apple"},
{words:["Vi","tar","bussen","til","Oslo"],en:"We take the bus to Oslo",hint:"we + take + the bus + to + place"},
{words:["Toget","går","klokka","åtte"],en:"The train goes at eight o'clock",hint:"the train + goes + at + eight"},
{words:["Det","er","kaldt","i","dag"],en:"It is cold today",hint:"it + is + cold + today"},
{words:["Det","er","sol","i","dag"],en:"It is sunny today",hint:"it + is + sun + today"},
{words:["Jeg","lærer","norsk","hver","dag"],en:"I learn Norwegian every day",hint:"I + learn + Norwegian + every day"},
{words:["Barna","leker","i","parken"],en:"The children play in the park",hint:"the children + play + in + the park"},
{words:["Jeg","trenger","melk","og","ost"],en:"I need milk and cheese",hint:"I + need + milk + and + cheese"}
],

drawPrompts: [
{no:"eple",en:"apple",icon:"apple"},
{no:"hus",en:"house",icon:"house"},
{no:"katt",en:"cat",icon:"cat"},
{no:"sol",en:"sun",icon:"sun"},
{no:"buss",en:"bus",icon:"bus"},
{no:"fisk",en:"fish",icon:"fish-animal"},
{no:"tre",en:"tree",icon:"tree"},
{no:"båt",en:"boat",icon:"boat"},
{no:"kopp",en:"cup",icon:"cup"},
{no:"blomst",en:"flower",icon:"flower"},
{no:"fjell",en:"mountain",icon:"mountain"},
{no:"fugl",en:"bird",icon:"bird"}
]

};
