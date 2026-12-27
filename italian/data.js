/** data.js - the 64-day Italian plan from zero (with some Spanish): one lesson and five tasks per day; dates come from the start date */

// Week themes; a day's `week` is 1-based into this list.
export const WEEKS = [
  'First sounds and sentences',
  'Everyday basics',
  'Daily life',
  'Talking about the past',
  'Then, now and next',
  'Dealing with people',
  'Opinions and longer sentences',
  'Fluency and weak spots',
  'Putting it together'
];

// Every 7th day is a review day. intro and ex: the lesson shown first; g learn, l listen, s speak, w write, r review; m minutes.
export const DAYS = [
  {
    week: 1, m: 105,
    topic: 'Sounds of Italian and saying hello',
    intro: 'Italian vowels sound like Spanish ones, and words are read the way they are written. The letters that differ: ce/ci sound like Spanish che/chi, che/chi sound like Spanish que/qui, gn is the Spanish ñ, gli is close to Spanish ll, sce/sci is English sh, and double consonants are held longer (sete = thirst, sette = seven). V is a real v.',
    ex: [
      'ciao = hi / bye (to friends)',
      'buongiorno = good morning, hello',
      'buonasera = good evening',
      'come stai? = how are you?',
      "sto bene, grazie = I'm fine, thanks",
      'e tu? = and you?',
      'piacere = nice to meet you',
      'arrivederci = goodbye',
      'cena (CHE-na) = dinner',
      'chiesa (KIE-sa) = church',
      'gnocchi (ÑO-ki), famiglia (fa-MI-llia), pesce (PE-she)'
    ],
    g: "Language Transfer tracks 1–3. Pause before every answer and say it out loud first: that is the course. Then read today's phrase list aloud twice.",
    l: 'Coffee Break Italian lesson 1 (greetings). Second time through, pause and repeat every phrase after the speakers.',
    s: 'Record a 30-second greeting: hello, how you are, nice to meet you, goodbye. Then use the AI prompt in voice mode for a 10-exchange greeting chat.',
    w: "Write a short chat between two friends meeting in the street (6 lines), using only today's phrases.",
    r: "Install Anki (free on computer and Android, or AnkiWeb in a browser). Make cards for today's phrases, Italian on the front."
  },
  {
    week: 1, m: 105,
    topic: 'Your name: essere and chiamarsi',
    intro: 'Essere (to be) is close to Spanish ser: sono, sei, è, siamo, siete, sono. For your name use chiamarsi, like llamarse: mi chiamo, ti chiami, si chiama. As in Spanish, you can drop io, tu and lui.',
    ex: [
      'mi chiamo... = my name is...',
      "come ti chiami? = what's your name? (to a friend)",
      "come si chiama? = what's your name? (polite)",
      'sono... = I am...',
      'sei italiano? = are you Italian?',
      "no, non sono italiano = no, I'm not Italian",
      'lei è Anna, lui è Marco = she is Anna, he is Marco',
      'sono, sei, è, siamo, siete, sono'
    ],
    g: 'Language Transfer tracks 4–6, answering out loud. Then say the essere forms with a subject: io sono, tu sei, lui è...',
    l: 'Coffee Break Italian lesson 2 (names). Repeat after the speakers.',
    s: 'Introduce yourself in four sentences, then introduce two people you know (lui è..., lei è...). AI chat: meeting someone new.',
    w: "Write an 8-line chat meeting a friend's friend at a party (tu). Then four lines meeting their grandmother, polite form (come si chiama?).",
    r: "Review yesterday's cards and add today's. Say all essere forms without looking."
  },
  {
    week: 1, m: 105,
    topic: 'Where are you from?',
    intro: "Sono di + city (sono di Copenaghen), sono + nationality (sono danese). Nationalities end in -o/-a (italiano, italiana) or in -e for both (danese, inglese, francese). Countries take an article: la Danimarca, l'Italia, la Spagna.",
    ex: [
      'di dove sei? = where are you from?',
      "sono di Copenaghen = I'm from Copenhagen",
      "sono danese = I'm Danish",
      'lui è spagnolo, lei è spagnola = he/she is Spanish',
      'parli italiano? = do you speak Italian?',
      "parlo inglese e un po' di spagnolo = I speak English and a little Spanish",
      'anche = also, too'
    ],
    g: 'Language Transfer tracks 7–9. Then find the Italian for six nationalities you know in Spanish (WordReference) and say each aloud in a sentence.',
    l: 'Coffee Break Italian lesson 3 (where are you from?). Repeat the key lines.',
    s: 'Record 45 seconds: name, where you are from, which languages you speak. AI chat: two strangers on a train.',
    w: 'Write six sentences about people you know: name, city, nationality, languages.',
    r: 'Cards for the nationalities you used. Note any word you said the Spanish way.'
  },
  {
    week: 1, m: 105,
    topic: 'Where you live and work: -are verbs',
    intro: 'Most verbs end in -are and work like Spanish -ar verbs, with their own endings: parlo, parli, parla, parliamo, parlate, parlano. Abito a + city (I live in), abito in + country. Lavorare (to work) and studiare follow the same pattern.',
    ex: [
      'dove abiti? = where do you live?',
      'abito a Copenaghen = I live in Copenhagen',
      'abito in Danimarca = I live in Denmark',
      'lavoro in un ufficio = I work in an office',
      "studio italiano = I'm studying Italian",
      'che lavoro fai? = what do you do for work?',
      'parlo, parli, parla, parliamo, parlate, parlano'
    ],
    g: 'Language Transfer tracks 10–12. Then conjugate abitare, lavorare and studiare out loud, and check one in the conjugator.',
    l: 'Coffee Break Italian lesson 4 (where do you live?).',
    s: 'Answer out loud, 3 sentences each: dove abiti? che lavoro fai? cosa studi? Then the AI chat on the same questions.',
    w: 'Write eight sentences about where you and three other people live and work.',
    r: 'Review cards; conjugate one new -are verb (mangiare, cantare) from memory.'
  },
  {
    week: 1, m: 105,
    topic: 'Family: avere, articles and plurals',
    intro: "Avere works like Spanish tener for having: ho, hai, ha, abbiamo, avete, hanno (h is silent). Articles: il for most masculine words, la for feminine, l' before a vowel. Plurals never add -s: -o becomes -i, -a becomes -e (il fratello, i fratelli; la sorella, le sorelle).",
    ex: [
      'ho un fratello e una sorella = I have a brother and a sister',
      'hai figli? = do you have children?',
      "non ho figli = I don't have children",
      'mia madre, mio padre = my mother, my father',
      'i miei genitori = my parents',
      'il nonno, la nonna, i nonni',
      'ho, hai, ha, abbiamo, avete, hanno'
    ],
    g: 'Language Transfer tracks 13–15. Then say the avere forms and five family words with il/la and i/le.',
    l: 'Coffee Break Italian lesson 5 (family).',
    s: 'Describe your family in six sentences out loud (who, how many, where they live), record it, then AI chat about families.',
    w: 'Draw a small family tree and write one sentence per person.',
    r: 'Cards for family words with their article (il fratello, la sorella).'
  },
  {
    week: 1, m: 105,
    topic: 'Numbers 0–20 and age',
    intro: 'Age uses avere, as in Spanish: ho 35 anni. Numbers: zero, uno, due, tre, quattro, cinque, sei, sette, otto, nove, dieci, undici, dodici, tredici, quattordici, quindici, sedici, diciassette, diciotto, diciannove, venti.',
    ex: [
      'quanti anni hai? = how old are you?',
      "ho trentacinque anni = I'm 35",
      'quanti fratelli hai? = how many siblings do you have?',
      'il mio numero è... = my number is...',
      'sei (6) vs sette (7): hold the double t',
      'auguri! = best wishes, happy birthday!'
    ],
    g: 'Language Transfer tracks 16–18. Then count 0 to 20 and back out loud until it is smooth.',
    l: 'Coffee Break Italian lesson 6 (numbers). Then one short video on Italian numbers, repeating along.',
    s: 'Say the ages of everyone in your family and your phone number digit by digit. AI chat: it asks you numbers, you answer fast.',
    w: 'Write 1–20 in words from memory, then six sentences with ages.',
    r: "Number cards (digit on the front). Review all of this week's cards."
  },
  {
    week: 1, m: 150,
    topic: 'Week 1 review: introduce yourself',
    intro: "No new grammar. Put the week together into a one-minute introduction. Today's recording is your baseline: keep it and compare later.",
    ex: [
      'Ciao, mi chiamo... = Hi, my name is...',
      "Sono di... e abito a... = I'm from... and I live in...",
      "Ho ... anni. = I'm ... years old.",
      'Lavoro in... / Studio... = I work in... / I study...',
      "Parlo inglese e un po' di spagnolo. Studio italiano.",
      'Ho un fratello / Non ho fratelli.'
    ],
    g: 'Re-do the hardest Language Transfer tracks, answering faster. Then write a one-page cheat sheet: essere, avere, -are endings, il/la/i/le.',
    l: 'Coffee Break lessons 1–6 again at full speed, repeating key lines out loud.',
    s: 'Record a one-minute introduction without reading. Then a 10-minute AI voice chat where it asks about you.',
    w: 'Write your introduction (60–80 words) from memory, check it with the AI correction prompt, and rewrite it.',
    r: 'Anki: clear all due cards. Say the 10 cards you miss most in a full sentence each.'
  },
  {
    week: 2, m: 105,
    topic: "Where is it? c'è and ci sono",
    intro: "C'è / ci sono mean hay: c'è un bar (there is a bar), ci sono due farmacie (there are two). Dov'è...? asks where something is. Before s + consonant and z the article is lo (lo studente, lo zaino); 'a/an' is un, uno, una, un'.",
    ex: [
      "dov'è la stazione? = where's the station?",
      "c'è un supermercato qui vicino? = is there a supermarket near here?",
      'ci sono molti bar = there are lots of bars',
      "la banca, la farmacia, il museo, l'ospedale",
      'qui = here',
      'lì = there',
      'vicino = near',
      'lontano = far'
    ],
    g: "Language Transfer tracks 19–21. Then sort ten place words by article: il, lo, la, l'.",
    l: 'Coffee Break Italian lesson 7 (where is...?).',
    s: "Describe your street out loud: c'è..., ci sono..., non c'è... Then AI chat: you are a tourist asking where things are.",
    w: "Write eight sentences about what there is (and isn't) in your town.",
    r: 'Cards for place words with their article.'
  },
  {
    week: 2, m: 105,
    topic: 'Directions: andare, a and in',
    intro: 'Andare is irregular: vado, vai, va, andiamo, andate, vanno. Use a for cities and home (vado a Roma, vado a casa), in for countries and many places (in Italia, in banca, in centro). Directions use a few fixed polite phrases.',
    ex: [
      'vada sempre dritto = go straight on (polite)',
      'giri a destra / a sinistra = turn right / left',
      "è la prima strada a destra = it's the first street on the right",
      "vado in centro = I'm going into town",
      'vado a piedi / in treno / in macchina = on foot / by train / by car',
      'vado, vai, va, andiamo, andate, vanno'
    ],
    g: 'Language Transfer tracks 22–24. Then say every andare form with a place: vado a casa, vai in banca...',
    l: 'Coffee Break Italian lesson 8 (directions).',
    s: 'Give directions out loud from your home to a shop. AI chat: you are lost and ask the way, then you give the AI directions.',
    w: 'Write directions from a station to a café in 6–8 steps.',
    r: 'Cards for the direction phrases. Say andare in all forms.'
  },
  {
    week: 2, m: 105,
    topic: 'Learning Italian: -ere verbs and perché',
    intro: 'Verbs in -ere: prendo, prendi, prende, prendiamo, prendete, prendono (Spanish -er with Italian endings). Perché is both why and because, one word for por qué and porque. Many words move over from Spanish by pattern: -ción becomes -zione, -dad becomes -tà, -able becomes -abile, and -mente stays.',
    ex: [
      "imparo l'italiano = I'm learning Italian",
      'perché studi italiano? = why do you study Italian?',
      'perché mi piace = because I like it',
      "leggo e scrivo un po' = I read and write a little",
      'prendere, leggere, scrivere, vedere, vivere',
      "è facile / è difficile = it's easy / hard",
      '-ción > -zione: nazione, informazione',
      '-dad > -tà: città, università, libertà',
      '-able > -abile: possibile, probabile',
      '-mente stays: normalmente, finalmente'
    ],
    g: 'Language Transfer tracks 25–26. Then turn ten Spanish words ending in -ción, -dad and -able into Italian, out loud, and check them in WordReference.',
    l: "Coffee Break Italian lesson 9 (I'm learning Italian).",
    s: 'Give three reasons you are learning Italian (perché...), then AI chat on the topic.',
    w: 'Write 60 words: which languages you speak, how well, and why Italian.',
    r: 'Cards for -ere verbs (infinitive and io form).'
  },
  {
    week: 2, m: 105,
    topic: 'Questions, no, and -ire verbs',
    intro: 'Questions keep normal word order; your voice rises at the end (parli italiano?). Non goes before the verb. Verbs in -ire: dormo, dormi, dorme, dormiamo, dormite, dormono; many add -isc-: capisco, capisci, capisce, capiamo, capite, capiscono.',
    ex: [
      'chi? cosa? dove? quando? come? perché? quanto?',
      "non capisco = I don't understand",
      'puoi ripetere? = can you repeat?',
      'come si dice ... in italiano? = how do you say ... in Italian?',
      'cosa vuol dire...? = what does ... mean?',
      'dormo, dormi, dorme / capisco, capisci, capisce'
    ],
    g: 'Language Transfer tracks 27–28. Then make one question with each question word.',
    l: 'Coffee Break Italian lesson 10 (is Italian hard?).',
    s: 'Ask yourself ten questions out loud and answer each. AI chat: it asks, you answer, then you ask it back.',
    w: 'Write ten question-and-answer pairs, half of the answers with non.',
    r: 'Cards for the question words and the rescue phrases (non capisco, puoi ripetere?).'
  },
  {
    week: 2, m: 105,
    topic: 'Ordering drinks: vorrei and posso',
    intro: "Vorrei (I'd like) is the polite way to order, like quisiera. Volere and potere are irregular: voglio, vuoi, vuole, vogliamo, volete, vogliono / posso, puoi, può, possiamo, potete, possono. Posso + infinitive asks permission.",
    ex: [
      "vorrei un caffè, per favore = I'd like a coffee, please",
      'un cappuccino e una spremuta = a cappuccino and a fresh juice',
      "un bicchiere d'acqua = a glass of water",
      'naturale o frizzante? = still or sparkling?',
      'posso pagare con la carta? = can I pay by card?',
      "quant'è? = how much is it?"
    ],
    g: 'Language Transfer tracks 29–30. Then say all forms of volere and potere.',
    l: 'Coffee Break Italian lesson 11 (ordering drinks).',
    s: 'Role-play a café order three times, faster each time. AI chat as the barista.',
    w: 'Write a café dialogue of 10 lines: greet, order, ask the price, pay, thank.',
    r: 'Cards for drinks and café phrases.'
  },
  {
    week: 2, m: 105,
    topic: 'Food, prices and numbers to 100',
    intro: 'Tens: venti, trenta, quaranta, cinquanta, sessanta, settanta, ottanta, novanta, cento. Before uno and otto the tens drop their last vowel: ventuno, ventotto. Prices: tre euro e cinquanta.',
    ex: [
      'quanto costa? / quanto costano? = how much is it / are they?',
      'costa dodici euro = it costs 12 euros',
      'per me una pizza margherita = a margherita for me',
      'da bere? = anything to drink?',
      'con / senza = with / without',
      'ventuno, ventidue... ventotto, ventinove, trenta',
      'il conto, per favore = the bill, please'
    ],
    g: 'Language Transfer tracks 31–32. Then read ten prices aloud from a receipt or menu.',
    l: 'Coffee Break Italian lesson 12 (ordering food).',
    s: 'Order a full meal out loud: food, drink, a question about the menu, the bill. AI chat as the waiter.',
    w: 'Write a short menu with prices in words, and an order from it.',
    r: 'Cards for 20–100 and food words. Review the week.'
  },
  {
    week: 2, m: 150,
    topic: 'Week 2 review and Spanish false friends',
    intro: 'Review places, directions, questions, ordering and numbers. Then learn the words that look Spanish but mean something else.',
    ex: [
      'burro = butter (donkey is asino)',
      'caldo = hot (broth is brodo)',
      'salire = go up (go out is uscire)',
      'guardare = look at (keep is tenere)',
      'camera = room (camera for photos is macchina fotografica)',
      'gamba = leg (prawn is gambero)',
      'largo = wide (long is lungo)',
      'aceto = vinegar (oil is olio)',
      'imbarazzata = embarrassed (pregnant is incinta)',
      'presto = soon, early'
    ],
    g: 'Start a false-friends list in your notes and add to it from now on. Redo the hardest Language Transfer tracks so far.',
    l: 'Coffee Break lessons 7–12 again, repeating key lines. Then one Easy Italian street interview with subtitles.',
    s: "Record 90 seconds: introduce yourself, describe where you live, order a coffee. Compare with last week's recording. Then 10 minutes of AI chat.",
    w: 'Write 100 words about your week in the present tense; check with the AI prompt and rewrite.',
    r: 'Anki: clear all due cards. Which three things still feel slow? Write them in your notes.'
  },
  {
    week: 3, m: 105,
    topic: 'What you like: piacere',
    intro: 'Piacere works like gustar: mi piace il gelato (one thing), mi piacciono le olive (more than one). Ti piace? = do you like? Gli piace = he likes, le piace = she likes.',
    ex: [
      'mi piace la pizza = I like pizza',
      "non mi piacciono i funghi = I don't like mushrooms",
      'ti piace il caffè? = do you like coffee?',
      'mi piace molto / per niente = I like it a lot / not at all',
      'anche a me / neanche a me = me too / me neither',
      'cosa mi consiglia? = what do you recommend?'
    ],
    g: 'Language Transfer tracks 33–35. Then make five piace and five piacciono sentences about food.',
    l: 'Coffee Break Italian lesson 13 (at the restaurant).',
    s: "Talk for a minute about food you like and don't like, then AI chat: a dinner conversation.",
    w: 'Write eight sentences about your tastes in food, music and sport.',
    r: 'Cards for food words with their article.'
  },
  {
    week: 3, m: 105,
    topic: 'Days, months and making plans',
    intro: 'Days and months are written in lower case. Dal... al... = from... to: dal 3 al 5 marzo. Dates use il + number: il 15 aprile; the first is il primo.',
    ex: [
      'lunedì, martedì, mercoledì, giovedì, venerdì, sabato, domenica',
      'gennaio, febbraio, marzo... dicembre',
      'sei libero sabato? = are you free on Saturday?',
      'ci vediamo domenica = see you on Sunday',
      'il mio compleanno è il 3 maggio = my birthday is 3 May',
      'dal 3 al 5 marzo sono via = I am away from 3 to 5 March'
    ],
    g: "Language Transfer tracks 36–37. Then say the days and months in order, and today's date.",
    l: 'Coffee Break Italian lesson 14.',
    s: 'Plan a weekend with a friend: which day, which date, what to do. AI chat as the friend.',
    w: 'Write a message to a friend suggesting two dates for a visit, and ask when their birthday is.',
    r: 'Cards for days, months and the plan phrases.'
  },
  {
    week: 3, m: 105,
    topic: 'Telling the time',
    intro: "Che ore sono? Sono le tre (it's three), but è l'una, è mezzogiorno, è mezzanotte. E un quarto, e mezza, meno un quarto work as in Spanish. A che ora...? = at what time? Alle otto = at eight.",
    ex: [
      'che ore sono? = what time is it?',
      "sono le otto e mezza = it's half past eight",
      "sono le nove meno un quarto = it's quarter to nine",
      'a che ora apre? = what time does it open?',
      'lavoro dalle nove alle cinque = I work from nine to five',
      'di mattina, di pomeriggio, di sera'
    ],
    g: 'Language Transfer tracks 38–39. Then say ten random clock times aloud.',
    l: 'Coffee Break Italian lesson 15 (numbers and dates).',
    s: 'Describe the times of your week out loud (lavoro dalle..., ceno alle...). AI chat about opening times.',
    w: 'Write your weekday timetable with every time in words.',
    r: 'Cards for clock times. Review numbers.'
  },
  {
    week: 3, m: 105,
    topic: 'Shopping: colours and describing things',
    intro: 'Adjectives agree as in Spanish and usually follow the noun: una borsa rossa, due borse rosse. Adjectives in -e have one form per number: verde, verdi. Questo = this, quello = that. Blu and rosa never change.',
    ex: [
      'quanto costa questa maglietta? = how much is this T-shirt?',
      "ce l'ha in blu? = do you have it in blue?",
      "è troppo grande / piccola = it's too big / small",
      'rosso, bianco, nero, verde, giallo, blu, rosa',
      'questo, questa, questi, queste',
      'posso provarla? = can I try it on?'
    ],
    g: 'Language Transfer tracks 40–41. Then describe ten objects around you, colour and size, agreement right.',
    l: 'Coffee Break Italian lesson 16 (shopping).',
    s: 'Role-play buying clothes: size, colour, price. AI chat as the shop assistant.',
    w: 'Write ten sentences describing things in your room.',
    r: 'Cards for colours and clothes.'
  },
  {
    week: 3, m: 105,
    topic: 'Daily routine: reflexive verbs and fare',
    intro: 'Reflexive verbs work as in Spanish: mi alzo, ti alzi, si alza, ci alziamo, vi alzate, si alzano. Fare (faccio, fai, fa, facciamo, fate, fanno) appears in many daily phrases: fare colazione, fare la doccia, fare la spesa.',
    ex: [
      'mi sveglio alle sette = I wake up at seven',
      'mi alzo, mi lavo, mi vesto = I get up, wash, get dressed',
      'faccio colazione = I have breakfast',
      'faccio la spesa = I do the food shopping',
      'la sera sto a casa = in the evening I stay home',
      'di solito, sempre, spesso, a volte, mai'
    ],
    g: 'Language Transfer tracks 42–43. Then conjugate alzarsi and fare out loud.',
    l: 'Coffee Break Italian lesson 17. Shadow two minutes of it: speak along with the speakers.',
    s: 'Describe your normal day in order for 90 seconds. AI chat: it asks about your routine.',
    w: 'Write your weekday routine in 100 words.',
    r: 'Cards for routine verbs (io form).'
  },
  {
    week: 3, m: 105,
    topic: 'Describing people: possessives',
    intro: 'Possessives take the article, unlike Spanish: il mio libro, la mia casa, i miei amici, le mie amiche. With one family member, drop it: mia madre, tuo fratello (but i miei genitori). Describe people with essere (è alto) and avere (ha i capelli neri).',
    ex: [
      'il mio amico è simpatico = my friend is nice',
      'sua sorella ha i capelli lunghi = his/her sister has long hair',
      'è alto, basso, giovane, anziano',
      'ha gli occhi azzurri = has blue eyes',
      'simpatico, gentile, divertente, timido',
      'il mio, la mia, i miei, le mie'
    ],
    g: 'Language Transfer tracks 44–45 (the end of the course). Then one sentence with each possessive form.',
    l: 'Coffee Break Italian lesson 18.',
    s: "Describe three people you know, looks and character, a minute each. AI chat: guess who I'm describing.",
    w: 'Write a description of a friend in 80–100 words.',
    r: 'Cards for people adjectives. Review the week.'
  },
  {
    week: 3, m: 150,
    topic: 'Week 3 review: a normal day',
    intro: 'Review piacere, dates and times, adjectives, routine and possessives. Language Transfer is done; from here the daily course is Coffee Break plus the lesson in this plan.',
    ex: [
      'Di solito mi alzo alle... = I usually get up at...',
      'Il sabato faccio la spesa. = On Saturdays I do the shopping.',
      'Mi piace... ma non mi piacciono...',
      'Il mio migliore amico si chiama... ed è...',
      'Il mio compleanno è il... = my birthday is the...'
    ],
    g: 'Add piacere, reflexives, possessives and times to your cheat sheet. Then a 15-question quiz with the AI lesson prompt.',
    l: 'Two Easy Italian videos with Italian subtitles; repeat five phrases you catch.',
    s: 'Record 2 minutes: your day, your tastes and one person you know. Compare with earlier recordings. Then 15 minutes of AI chat.',
    w: 'Write 120 words about your week, check with the AI prompt, and rewrite.',
    r: 'Anki: all due cards. Pick three recurring mistakes and write the right form in five new sentences each.'
  },
  {
    week: 4, m: 105,
    topic: 'Yesterday: the past with avere',
    intro: 'The passato prossimo is the everyday past: ho mangiato, hai parlato. Use it where Spanish uses the preterite: ieri ho mangiato = ayer comí. Participles: -are > -ato, -ere > -uto, -ire > -ito (parlato, venduto, dormito).',
    ex: [
      'ieri ho lavorato = yesterday I worked',
      'hai mangiato? = have you eaten?',
      'abbiamo guardato un film = we watched a film',
      'ho dormito male = I slept badly',
      "ieri, l'altro ieri, la settimana scorsa",
      "non ho capito = I didn't understand"
    ],
    g: 'Watch one video on the passato prossimo with avere. Then put ten verbs into the past, out loud.',
    l: 'Coffee Break Italian lesson 19. Then a short Lucrezia video on the past tense.',
    s: 'Say what you did yesterday in ten sentences. AI chat: it asks about your day.',
    w: 'Write 80 words about yesterday.',
    r: 'Cards for the participles you used.'
  },
  {
    week: 4, m: 105,
    topic: 'Where did you go? The past with essere',
    intro: 'Verbs of movement and change (andare, venire, arrivare, partire, uscire, tornare, restare, nascere) and reflexive verbs use essere. The participle then agrees: sono andato (man), sono andata (woman), siamo andati.',
    ex: [
      'sono andato al cinema = I went to the cinema',
      'è arrivata tardi = she arrived late',
      'siamo usciti sabato sera = we went out on Saturday night',
      'a che ora sei tornato? = what time did you get back?',
      'mi sono alzato presto = I got up early',
      'sono nato a... = I was born in...'
    ],
    g: 'Video on essere vs avere in the past. Then sort 20 verbs into avere and essere, saying each in a sentence.',
    l: 'Coffee Break Italian lesson 20.',
    s: 'Tell where you went last weekend and with whom. AI chat about weekends.',
    w: 'Write ten sentences about last weekend using both helpers.',
    r: 'Cards for the essere verbs.'
  },
  {
    week: 4, m: 105,
    topic: 'Irregular past forms',
    intro: 'Common verbs have irregular participles: fare > fatto, dire > detto, vedere > visto, prendere > preso, scrivere > scritto, leggere > letto, mettere > messo, aprire > aperto, bere > bevuto, essere > stato, venire > venuto. Learn them as words.',
    ex: [
      'cosa hai fatto ieri? = what did you do yesterday?',
      'ho visto un film = I saw a film',
      'ho preso il treno = I took the train',
      'hai letto il libro? = did you read the book?',
      'è stato bello = it was nice',
      'mi ha detto che... = he/she told me that...'
    ],
    g: 'Drill the list aloud (infinitive, participle) until fast, then one exercise set on irregular participles.',
    l: 'Coffee Break Italian lesson 21.',
    s: "Tell a short story using at least six irregular participles; then AI chat where it asks 'what did you do...?'.",
    w: 'Write twelve sentences, each with a different irregular participle.',
    r: 'Cards only for the participles you got wrong.'
  },
  {
    week: 4, m: 105,
    topic: 'Telling it in order',
    intro: 'Join past events with prima (first), poi (then), dopo (after), alla fine (in the end), mentre (while), più tardi (later). A story needs only these and the passato prossimo.',
    ex: [
      'prima ho fatto colazione, poi sono uscito',
      "dopo pranzo ho dormito un po' = after lunch I slept a bit",
      'alla fine siamo tornati a casa = in the end we went home',
      'verso le sei = around six',
      'più tardi = later'
    ],
    g: 'Write one sentence with each linking word, then say them in a chain as one story.',
    l: 'Coffee Break Italian lesson 22. Then an Easy Italian video where people talk about their weekend.',
    s: 'Tell a day out (real or invented) with a beginning, middle and end, 2 minutes. AI chat follows up with questions.',
    w: 'Write the story in 120 words.',
    r: 'Read your story aloud twice; card the words you looked up.'
  },
  {
    week: 4, m: 105,
    topic: 'Must, can, want, know',
    intro: 'Dovere (devo, devi, deve, dobbiamo, dovete, devono), potere and volere take an infinitive: devo lavorare. Sapere (so, sai, sa...) is knowing a fact or how to do something; conoscere is knowing a person or place, as with saber and conocer.',
    ex: [
      'devo andare = I have to go',
      'posso entrare? = may I come in?',
      'vuoi venire con me? = do you want to come with me?',
      "non so nuotare = I can't swim",
      "sai dov'è? = do you know where it is?",
      'conosci Marco? = do you know Marco?'
    ],
    g: 'Conjugate dovere, sapere and conoscere; two spoken sentences with each.',
    l: 'Coffee Break Italian lesson 23.',
    s: 'Talk about what you must, can and want to do this week. AI chat about plans and obligations.',
    w: 'Write twelve sentences: four with devo, four with posso, four with voglio.',
    r: 'Cards for the modal forms you mix up.'
  },
  {
    week: 4, m: 105,
    topic: 'Weather and seasons',
    intro: "Weather uses fare and essere: fa caldo, fa freddo, fa bel tempo, è nuvoloso, piove, nevica, c'è il sole, c'è vento. Seasons: la primavera, l'estate, l'autunno, l'inverno.",
    ex: [
      "che tempo fa? = what's the weather like?",
      "oggi fa freddo e piove = today it's cold and raining",
      'ieri ha nevicato = yesterday it snowed',
      'in estate vado al mare = in summer I go to the sea',
      "mi piace l'autunno = I like autumn"
    ],
    g: 'Video on weather expressions, then describe the weather of the last three days out loud.',
    l: "Coffee Break Italian lesson 24. Then an Italian weather forecast on YouTube (search 'previsioni meteo').",
    s: "Talk about your favourite season and why, and today's weather. AI chat.",
    w: 'Write a holiday postcard (60–80 words): weather, what you did.',
    r: "Review the week's cards."
  },
  {
    week: 4, m: 150,
    topic: 'Week 4 review: your week in the past',
    intro: 'Review the past with avere and essere, irregular participles, linking words, modals and weather.',
    ex: [
      'La settimana scorsa sono andato/a... = last week I went...',
      'Ho visto... e ho fatto...',
      'Prima..., poi..., alla fine...',
      'Ho dovuto lavorare molto. = I had to work a lot.',
      'È stata una bella settimana. = It was a good week.'
    ],
    g: 'Add the passato prossimo to your cheat sheet. AI lesson prompt: a 15-question quiz on avere vs essere.',
    l: "Two Easy Italian videos; then a Podcast Italiano Principiante episode with the transcript open. Then one Italian song with the lyrics (search 'canzoni italiane con testo') and sing along twice.",
    s: 'Record 3 minutes about your week and your last holiday. Compare with Week 1. Then 15 minutes of AI chat.',
    w: 'Write 150 words about last weekend; check with the AI prompt and rewrite.',
    r: 'Weekly test: list your five most common mistakes from your notes.'
  },
  {
    week: 5, m: 105,
    topic: 'When I was little: the imperfetto',
    intro: 'The imperfetto describes how things were and habits: parlavo, parlavi, parlava, parlavamo, parlavate, parlavano. It matches the Spanish imperfecto (hablaba = parlavo). Essere: ero, eri, era, eravamo, eravate, erano.',
    ex: [
      'da bambino abitavo a... = as a child I lived in...',
      'ogni estate andavamo al mare = every summer we went to the sea',
      'ero timido = I was shy',
      'mia nonna faceva le torte = my grandmother used to make cakes',
      'avevo un cane = I had a dog',
      "c'era una volta = once upon a time"
    ],
    g: 'Video on the imperfetto. Then put ten childhood habits into it, out loud.',
    l: 'Coffee Break Italian lesson 25.',
    s: 'Talk for two minutes about your childhood: where, who, what you did. AI chat.',
    w: 'Write 100 words about your childhood.',
    r: 'Cards: essere and avere in the imperfetto, plus facevo, bevevo, dicevo.'
  },
  {
    week: 5, m: 105,
    topic: 'Scene and events: two pasts together',
    intro: 'The same split as Spanish: imperfetto for the scene and what was going on, passato prossimo for what happened. Mentre leggevo, è suonato il telefono = while I was reading, the phone rang.',
    ex: [
      'pioveva quando sono uscito = it was raining when I went out',
      'mentre cucinavo, è arrivato Marco',
      'ero stanco, quindi sono andato a letto',
      "non sapevo che... = I didn't know that...",
      "all'improvviso = suddenly"
    ],
    g: 'Ask the AI for a short story; mark each verb as scene or event, then retell it aloud.',
    l: 'Coffee Break Italian lesson 26. Then a Podcast Italiano Principiante episode with transcript.',
    s: 'Tell a story with a scene and an interruption (something unexpected happened). AI chat asks follow-ups.',
    w: "Write a story starting 'Era una sera d'inverno...' in 120 words.",
    r: 'Correct 15 mixed sentences from an AI quiz.'
  },
  {
    week: 5, m: 105,
    topic: 'Plans: the future',
    intro: 'For plans Italians often use the present: domani vado a Milano. The future: parlerò, parlerai, parlerà, parleremo, parlerete, parleranno. Common stems: sarò, avrò, andrò, farò, verrò, potrò, dovrò, vorrò.',
    ex: [
      'domani lavoro da casa = tomorrow I work from home',
      "quest'estate andrò in Italia = this summer I'll go to Italy",
      'sarà difficile = it will be hard',
      'cosa farai nel weekend? = what will you do at the weekend?',
      'la settimana prossima = next week',
      'tra due giorni = in two days'
    ],
    g: 'Video on the futuro semplice; conjugate essere, avere, andare and fare in it.',
    l: 'Coffee Break Italian lesson 27.',
    s: 'Talk about your plans for next month and next summer. AI chat.',
    w: 'Write 100 words about your plans for this year.',
    r: 'Cards for the irregular future stems.'
  },
  {
    week: 5, m: 105,
    topic: 'Comparing',
    intro: 'Più / meno + di before a noun or pronoun: Roma è più grande di Firenze. Che when comparing two adjectives, verbs or amounts: è più bello che utile. Migliore = better, peggiore = worse; -issimo = very (buonissimo).',
    ex: [
      "il treno è più veloce dell'autobus = the train is faster than the bus",
      "sono meno stanco di ieri = I'm less tired than yesterday",
      'è più facile parlare che scrivere',
      'questa pizza è la migliore = this pizza is the best',
      "è buonissimo! = it's really good!"
    ],
    g: 'Make twelve spoken comparisons between cities, foods or people.',
    l: 'Coffee Break Italian lesson 28. Then one lingua.com A2 text with its questions.',
    s: 'Compare two places you have lived or visited, two minutes. AI chat: it argues for the other place.',
    w: 'Write a comparison of two cities in 100 words.',
    r: 'Cards: migliore, peggiore, and di vs che examples.'
  },
  {
    week: 5, m: 105,
    topic: 'It and them: object pronouns',
    intro: "Lo, la, li, le replace a thing or person: lo compro (I buy it). They go before the verb, or onto an infinitive: lo voglio comprare = voglio comprarlo. In the past, l'ho visto / l'ho vista: the participle agrees with la, li, le. Note: aiutare takes lo/la (lo aiuto), where Spanish says le ayudo.",
    ex: [
      'conosci Anna? sì, la conosco = yes, I know her',
      "il libro? l'ho letto = the book? I've read it",
      "le chiavi? le ho perse = the keys? I've lost them",
      'mi chiami domani? = will you call me tomorrow?',
      "ti aspetto = I'll wait for you",
      'mi, ti, lo, la, ci, vi, li, le'
    ],
    g: 'Video on direct object pronouns; rewrite ten sentences replacing the noun.',
    l: 'Coffee Break Italian lesson 29.',
    s: "AI chat drill: it asks 'hai visto il film?', you answer 'sì, l'ho visto', fast, for 10 minutes.",
    w: 'Rewrite one of your earlier texts, replacing repeated nouns with pronouns.',
    r: 'Cards for five pronoun sentences you got wrong.'
  },
  {
    week: 5, m: 105,
    topic: 'Right now: stare + gerund',
    intro: 'Stare + gerund is estar + gerundio: sto lavorando. Gerunds: -are > -ando, -ere/-ire > -endo. Stare per + infinitive = to be about to.',
    ex: [
      'cosa stai facendo? = what are you doing?',
      "sto cucinando = I'm cooking",
      'stavo dormendo quando hai chiamato = I was sleeping when you called',
      "sto per uscire = I'm about to go out",
      "sta piovendo = it's raining"
    ],
    g: 'Make ten sentences about what people are doing right now, out loud.',
    l: 'Coffee Break Italian lesson 30. Then a Podcast Italiano Principiante episode.',
    s: 'Describe a photo or the street outside: who is doing what. AI chat.',
    w: 'Write a message to a friend about what you are doing this week.',
    r: "Review the week's cards."
  },
  {
    week: 5, m: 150,
    topic: 'Week 5 review: then, now and next',
    intro: 'Review the imperfetto, both pasts together, the future, comparisons, object pronouns and stare + gerund.',
    ex: [
      'Quando ero piccolo/a... = When I was little...',
      'Ieri stavo... quando... = Yesterday I was ... when...',
      "L'anno prossimo andrò... = Next year I'll go...",
      "È più... di... = It's more... than...",
      "L'ho fatto. / La vedo domani."
    ],
    g: 'AI lesson prompt: a 20-question mixed quiz on this week; redo the ones you miss.',
    l: "20 minutes of Podcast Italiano Principiante without the transcript, then with it. Then one Italian song with the lyrics (search 'canzoni italiane con testo') and sing along twice.",
    s: 'Record 3 minutes: a childhood memory, your week and your plans. Compare with Week 4. Then 15 minutes of AI chat.',
    w: 'Write 150 words: then (childhood), now, next.',
    r: 'Weekly test: rewrite the ten worst sentences of the week correctly from memory.'
  },
  {
    week: 6, m: 105,
    topic: 'To him, to her: indirect pronouns',
    intro: 'Mi, ti, gli (to him, and in speech to them), le (to her), Le (to you, polite), ci, vi. They go with dare, dire, scrivere, telefonare, chiedere, and with piacere: gli piace = he likes.',
    ex: [
      'gli ho scritto ieri = I wrote to him yesterday',
      "le telefono stasera = I'll call her tonight",
      'mi dai una mano? = can you give me a hand?',
      'ti dico una cosa = let me tell you something',
      'Le posso chiedere una cosa? = may I ask you something? (polite)',
      'gli piacciono i gatti = he likes cats'
    ],
    g: 'Video on indirect object pronouns; sort twelve verbs into direct (vedere, aiutare) and indirect (telefonare, dire).',
    l: 'Coffee Break Italian lesson 31.',
    s: 'Talk about who you write to, call and give presents to. AI chat.',
    w: 'Write ten sentences about gifts and messages using gli, le, mi, ti.',
    r: 'Cards contrasting lo/gli and la/le.'
  },
  {
    week: 6, m: 105,
    topic: 'Ci and ne',
    intro: "Ci replaces a place (ci vado = I go there) and appears in ci vuole / ci vogliono (it takes). Ne replaces a quantity or 'of it': ne voglio due = I want two (of them); quanti anni hai? ne ho trenta.",
    ex: [
      'vai a Roma? sì, ci vado domani',
      "ci vuole un'ora = it takes an hour",
      'quanti caffè bevi? ne bevo tre',
      'che ne pensi? = what do you think of it?',
      "non ce la faccio = I can't manage"
    ],
    g: 'Video on ci and ne; answer 15 quick questions with ci or ne, out loud.',
    l: 'Coffee Break Italian lesson 32.',
    s: 'AI chat drill with ci and ne, then talk about places you go often.',
    w: 'Write a shopping dialogue where quantities use ne.',
    r: 'Cards for the fixed phrases (ci vuole, non ce la faccio, che ne pensi?).'
  },
  {
    week: 6, m: 105,
    topic: 'Making plans politely: the conditional',
    intro: 'The conditional softens requests and talks about wishes: vorrei, potrei, dovrei, mi piacerebbe, sarebbe. Endings: -ei, -esti, -ebbe, -emmo, -este, -ebbero (parlerei, parleresti...).',
    ex: [
      'ti andrebbe di uscire sabato? = would you like to go out on Saturday?',
      'mi piacerebbe, ma sabato non posso',
      'potremmo vederci domenica = we could meet on Sunday',
      'dovresti riposare = you should rest',
      'sarebbe perfetto = that would be perfect'
    ],
    g: 'Video on the condizionale; conjugate essere, potere, dovere and volere in it.',
    l: 'Coffee Break Italian lesson 33.',
    s: 'Arrange a meeting with the AI: suggest, refuse, propose another day, agree.',
    w: 'Write a chat arranging an outing, with a change of plan.',
    r: 'Cards for the conditional forms you need most.'
  },
  {
    week: 6, m: 105,
    topic: 'Instructions: the imperative',
    intro: "For tu: -are verbs end in -a (parla!), -ere/-ire in -i (prendi! senti!). Negative tu is non + infinitive: non parlare! For voi use the present (parlate!). Short irregulars: fai, vai, dai, stai, di'.",
    ex: [
      'guarda! = look!',
      'senti... = listen...',
      'aspetta un attimo = wait a moment',
      "non preoccuparti = don't worry",
      "andiamo! = let's go!",
      'mescola e aggiungi il sale = stir and add the salt'
    ],
    g: 'Video on the imperative; turn ten instructions into commands, out loud.',
    l: "Coffee Break Italian lesson 34. Then a simple recipe video (search 'ricetta facile').",
    s: 'Explain a recipe or a short process with commands, two minutes. AI chat: it follows your instructions and asks questions.',
    w: 'Write a recipe you know in 8–10 steps.',
    r: 'Cards for the short irregular commands.'
  },
  {
    week: 6, m: 105,
    topic: "Polite Italian: Lei, for people you don't know",
    intro: "Lei (polite you) takes the third person, like usted: Lei come sta? Use it with older people, in shops, and with people you don't know; a friend's parents may offer tu (diamoci del tu). Polite commands: scusi, senta, mi dica, prego.",
    ex: [
      'scusi, mi può aiutare? = excuse me, can you help me?',
      "Lei di dov'è? = where are you from? (polite)",
      'piacere di conoscerLa = nice to meet you (polite)',
      'possiamo darci del tu? = shall we use tu?',
      'mi dispiace = I am sorry',
      'grazie mille, molto gentile = thanks a lot, very kind'
    ],
    g: 'Switch ten tu questions into the Lei form, out loud.',
    l: 'Coffee Break Italian lesson 35.',
    s: "Role-play meeting a friend's parents, then asking for help in a shop, polite form throughout.",
    w: "Write a polite thank-you message to a friend's parent after a dinner.",
    r: 'Cards for the polite phrases.'
  },
  {
    week: 6, m: 105,
    topic: 'Opinions and connectors',
    intro: "Secondo me / per me = in my opinion; sono d'accordo = I agree. Connectors: però (but), quindi (so), anche se (even though, with the normal verb), invece (instead, on the other hand), comunque (anyway), infatti (in fact).",
    ex: [
      "secondo me è una buona idea = I think it's a good idea",
      "è bello, però è caro = it's nice but expensive",
      "piove, quindi resto a casa = it's raining, so I'm staying home",
      'anche se è difficile, mi piace',
      'io invece preferisco il tè',
      "hai ragione / hai torto = you're right / wrong"
    ],
    g: 'Write one sentence with each connector, then say them without looking.',
    l: 'Coffee Break Italian lesson 36. Then a Podcast Italiano Principiante episode on an opinion topic.',
    s: 'Give your opinion on three topics, one minute each, with a reason. AI chat pushes back.',
    w: 'Write 120 words: an opinion with two reasons.',
    r: "Review the week's cards."
  },
  {
    week: 6, m: 150,
    topic: 'Week 6 review: dealing with people',
    intro: 'Review gli and le, ci and ne, the conditional, commands, Lei and opinions.',
    ex: [
      'Mi potrebbe dire...? = Could you tell me...?',
      'Ci vado spesso. / Ne ho due.',
      'Secondo me..., però...',
      'Dovresti... / Potremmo...',
      'Non preoccuparti!'
    ],
    g: 'AI lesson prompt: 20 questions on lo, gli, ci and ne.',
    l: "Two Easy Italian videos without subtitles first, then with. Then one Italian song with the lyrics (search 'canzoni italiane con testo') and sing along twice.",
    s: 'Record 4 minutes: a problem role-play, then your opinion on something. Compare with Week 5. Then 20 minutes of AI chat.',
    w: 'Write 180 words: a polite request email and a message to a friend about the same plan.',
    r: "Weekly test: your five most common mistakes; check whether last week's are fixed."
  },
  {
    week: 7, m: 105,
    topic: 'I think that...: the congiuntivo',
    intro: 'After penso che, credo che, spero che, voglio che, Italian uses the subjunctive: penso che sia vero. Spanish says creo que es; Italian says credo che sia. Forms: sia, abbia, faccia, vada, possa, stia; -are verbs > -i (parli), -ere/-ire > -a (prenda, dorma).',
    ex: [
      "penso che sia una buona idea = I think it's a good idea",
      "spero che tu stia bene = I hope you're well",
      "credo che abbia ragione = I think he's right",
      'voglio che tu venga = I want you to come',
      "non credo che piova = I don't think it'll rain",
      "penso di sì / penso di no = I think so / I don't think so"
    ],
    g: 'Video on the congiuntivo presente; make ten penso che / spero che sentences out loud.',
    l: 'Coffee Break Italian lesson 37.',
    s: 'Give opinions with penso che and credo che; ask the AI to correct only the subjunctive.',
    w: 'Write ten sentences of hopes and opinions.',
    r: 'Cards for sia, abbia, faccia, vada, possa, stia.'
  },
  {
    week: 7, m: 105,
    topic: 'Who and which: che and cui',
    intro: 'Che joins sentences for who, which and that: il libro che leggo. After a preposition use cui: la persona con cui lavoro, il motivo per cui.',
    ex: [
      'la ragazza che abita qui = the girl who lives here',
      'il film che ho visto = the film I saw',
      'la città in cui sono nato = the city I was born in',
      "l'amico a cui ho scritto = the friend I wrote to",
      'quello che voglio = what I want'
    ],
    g: 'Join twelve pairs of short sentences with che or cui.',
    l: 'Coffee Break Italian lesson 38. Then a lingua.com A2 or B1 text.',
    s: "Guessing game with the AI: describe things with 'è una cosa che...' and 'è una persona che...'.",
    w: 'Write definitions of ten words in Italian using che or cui.',
    r: 'Cards for the cui phrases.'
  },
  {
    week: 7, m: 105,
    topic: 'In general: si and bisogna',
    intro: 'Si + verb talks about people in general: in Italia si cena tardi. With a plural noun the verb is plural: si vendono biglietti. Bisogna + infinitive = one has to.',
    ex: [
      'qui si mangia bene = you eat well here',
      'come si dice? = how do you say it?',
      "non si può fumare = smoking isn't allowed",
      'bisogna prenotare = you need to book',
      'in Danimarca si va in bici = in Denmark people cycle'
    ],
    g: 'Ten spoken sentences about habits in your country with si.',
    l: 'Coffee Break Italian lesson 39. Then an Easy Italian video about Italian habits.',
    s: 'Compare habits in Italy and your country for two minutes, then AI chat.',
    w: 'Write 120 words: how things are done in your country.',
    r: 'Cards for si sentences.'
  },
  {
    week: 7, m: 105,
    topic: 'If I had time: hypotheticals',
    intro: 'Se + past subjunctive + conditional, as in Spanish si tuviera: se avessi tempo, viaggerei. Learn the few forms as a pattern: avessi, fossi, potessi, facessi, andassi, sapessi.',
    ex: [
      'se avessi più tempo, studierei di più',
      "se fossi in te, ci andrei = if I were you, I'd go",
      'se potessi, vivrei al mare',
      'cosa faresti se vincessi la lotteria?',
      'se fosse più economico, lo comprerei'
    ],
    g: "Video on the periodo ipotetico; complete ten 'se...' sentences about yourself out loud.",
    l: 'Coffee Break Italian lesson 40, the end of Season 1. Then a Podcast Italiano Principiante episode.',
    s: "Answer 'what would you do if...' questions for ten minutes with the AI.",
    w: "Write twelve hypothetical sentences, then a paragraph: 'Se abitassi in Italia...'.",
    r: 'Cards for the six subjunctive forms.'
  },
  {
    week: 7, m: 105,
    topic: 'Me lo, glielo: pronoun pairs',
    intro: "Pronouns combine: me lo dai? (will you give it to me?), te lo dico (I'll tell you), glielo do (I'll give it to him/her/you), me ne vado (I'm leaving). Recognising them is the goal for now; using them comes with time.",
    ex: [
      'me lo puoi spiegare? = can you explain it to me?',
      "te l'ho detto = I told you",
      "glielo mando domani = I'll send it to him/her tomorrow",
      "ce l'hai? = have you got it?",
      "me ne vado = I'm leaving"
    ],
    g: 'Video on pronomi combinati; translate ten sentences that use them.',
    l: 'A Podcast Italiano Principiante episode or Italiano Automatico video: write down five pronoun pairs you hear.',
    s: "AI chat: it asks things like 'mi presti la penna?' and you answer with me la / te la.",
    w: 'Rewrite eight sentences with pronoun pairs.',
    r: "Cards: ce l'ho, me ne vado, te l'ho detto."
  },
  {
    week: 7, m: 105,
    topic: 'A longer story',
    intro: "Put it together: imperfetto for the scene, passato prossimo for events, linking words, and pronouns so you don't repeat nouns. Aim for flow, not perfection.",
    ex: [
      'Era sabato e faceva freddo. = It was Saturday and it was cold.',
      "All'improvviso... = Suddenly...",
      'Per fortuna... / Purtroppo... = Luckily... / Unfortunately...',
      'Alla fine... = In the end...',
      'Insomma... = So, in short...'
    ],
    g: 'Review the two pasts using your own error notes; no new grammar.',
    l: 'A 10-minute podcast story; retell it aloud in five sentences.',
    s: 'Tell a 4-minute story about something that happened to you, or invent one. AI chat asks questions about it.',
    w: 'Write the story in 200 words and check it with the AI prompt.',
    r: "Review the week's cards."
  },
  {
    week: 7, m: 150,
    topic: 'Week 7 review: longer sentences',
    intro: 'Review the subjunctive after penso che, che and cui, si, se-sentences, pronoun pairs and storytelling.',
    ex: [
      'Penso che... / Spero che...',
      'La cosa che mi piace di più è...',
      'Se potessi, ...',
      'In Italia si..., invece in Danimarca si...',
      "Te l'ho detto!"
    ],
    g: 'AI lesson prompt: 20 mixed questions on this week.',
    l: "20 minutes of Podcast Italiano or Easy Italian without subtitles; summarise aloud. Then one Italian song with the lyrics (search 'canzoni italiane con testo') and sing along twice.",
    s: "Record 5 minutes: a story, an opinion with penso che, and a 'what would you do if' answer. Compare with Week 6. Then 20 minutes of AI chat.",
    w: 'Write 200 words on a topic the AI picks at random.',
    r: "Weekly test: your three biggest weak spots. They are next week's focus."
  },
  {
    week: 8, m: 105,
    topic: 'Weak spot 1: grammar',
    intro: 'This week you fix what your notes say goes wrong most. Start with the grammar mistake that appears most often. For each: the mistake, the right form, three new sentences of your own.',
    ex: [
      'sono andato, not ho andato',
      'credo che sia, not credo che è',
      'il mio amico, not mio amico',
      'le ragazze, not le ragazzas'
    ],
    g: 'One video and one exercise set on the grammar topic your error log shows most.',
    l: 'Find five examples of that structure in a podcast or video and repeat them aloud.',
    s: 'Speak for 20 minutes around that structure; ask the AI to steer you into it.',
    w: 'Write 15 sentences that use it.',
    r: 'Test yourself without notes; update the error log.'
  },
  {
    week: 8, m: 105,
    topic: 'Weak spot 2: words',
    intro: 'Pick the topic where you most often lack words (work, feelings, travel...). Learn 20 useful words for it as phrases, not 100 single words.',
    ex: [
      'nouns with their article: la riunione, il progetto',
      'verbs with a partner: fare una pausa, avere una scadenza',
      "a phrase you'd say: non ho tempo, ci penso io"
    ],
    g: 'Build a 20-word list for your weakest topic (WordReference, an Italian article on it).',
    l: 'A clip on that topic; retell it aloud.',
    s: 'Talk about the topic for 10 minutes without switching to English or Spanish.',
    w: 'Write a paragraph using 15 of the 20 words.',
    r: 'Anki cards for the 20 words, as phrases.'
  },
  {
    week: 8, m: 105,
    topic: 'Keeping a conversation going',
    intro: 'When a word is missing, talk around it and keep going. These phrases buy you time and get help without stopping.',
    ex: [
      'come si dice...? = how do you say...?',
      "è una cosa che serve per... = it's a thing you use for...",
      "non mi viene la parola = the word won't come",
      'cioè... / voglio dire... = I mean...',
      'puoi parlare più piano? = can you speak more slowly?',
      "scusa, non ho capito l'ultima parte"
    ],
    g: 'Drill the phrases until automatic.',
    l: 'A clip at normal speed; note where you lose the thread and how you get back.',
    s: 'Explain ten objects or ideas without saying their name; the AI guesses.',
    w: 'Write ten paraphrases for words you often forget.',
    r: 'Cards for the repair phrases.'
  },
  {
    week: 8, m: 105,
    topic: 'Italian media at real speed',
    intro: 'Move to material made for Italians: radio, podcasts, longer videos. Understanding half is fine; the gist is the goal. Listen once for the gist and once for details.',
    ex: [
      'listen once for the gist, once for details',
      'note three key words while listening',
      'summarise in three sentences, out loud'
    ],
    g: 'No new grammar; review your cheat sheet.',
    l: 'One episode of an Italian series with Italian subtitles (on a streaming service you already have), or 15 minutes of an Italian YouTuber or RaiPlay Sound.',
    s: 'Retell the episode or video in 3 minutes, then discuss it with the AI.',
    w: 'Write a 150-word summary without the transcript.',
    r: 'Cards for five useful new phrases from the audio.'
  },
  {
    week: 8, m: 105,
    topic: 'Preparing for the mock conversation',
    intro: 'Tomorrow is a long conversation with no script. Today, practise its parts: introducing yourself, a past event, an opinion, plans, and solving a problem.',
    ex: [
      'Mi presento: ...',
      'Ti racconto cosa è successo...',
      'Secondo me... perché...',
      'Il mese prossimo...',
      'Scusi, ho un problema con...'
    ],
    g: 'Review your top three errors and the conditional and subjunctive patterns.',
    l: "A clip you haven't heard; summarise it and give an opinion, aloud.",
    s: '10 minutes on a random topic, then a 5-minute story, both with the AI.',
    w: 'Write 200 words without a dictionary, then correct it.',
    r: 'Anki: remove trivial cards, keep the useful phrases.'
  },
  {
    week: 8, m: 105,
    topic: 'Mock conversation',
    intro: 'A 30-minute conversation with no script, recorded. You will listen to it tomorrow next to your Week 1 recording.',
    ex: [
      'keep going when stuck: cioè..., voglio dire...',
      'ask back: e tu? cosa ne pensi?',
      "it's fine to say: non lo so dire in italiano"
    ],
    g: 'No new grammar. Note what still feels unreliable.',
    l: '20 minutes of Italian without subtitles; summarise aloud.',
    s: 'Record a 30-minute voice conversation with the AI covering introductions, a past event, opinions, plans and a problem.',
    w: 'Write 250 words: a past experience, your life now and your plans.',
    r: 'Self-assess against Week 1: fluency, accuracy, range, understanding (1–5 each, in Notes).'
  },
  {
    week: 8, m: 150,
    topic: 'Week 8 assessment: compare and re-plan',
    intro: "Listen to your Week 1 recording and yesterday's mock. Name what changed, and pick the three gaps week 9 will target.",
    ex: [
      'Fluency: how long you keep going',
      'Accuracy: repeated mistakes',
      'Range: tenses and connectors used',
      'Understanding: what you catch without a transcript'
    ],
    g: 'Pick the three grammar topics week 9 will drill; collect your own example errors for each.',
    l: "20 minutes of a podcast or channel you'd keep after day 64; summarise it aloud.",
    s: 'Talk for 10 minutes about what changed since Week 1, then 20 minutes of AI chat on the gaps.',
    w: "Write a one-page review: strengths, weaknesses and week 9's priorities.",
    r: 'Weekly test: rewrite the 15 weakest sentences from the mock correctly, from memory.'
  },
  {
    week: 9, m: 105,
    topic: 'Unscripted conversation',
    intro: 'Week 9 is practice, not new material. Today: three topics in one conversation, and notice where you hesitate.',
    ex: [
      'cambiando argomento... = changing the subject...',
      'a proposito... = by the way...',
      'tornando a quello che dicevi... = going back to what you said...'
    ],
    g: 'Review your top three recurring errors with your own examples.',
    l: '15 minutes of Italian; give a 3-minute spoken summary.',
    s: 'A 20-minute AI conversation across three topics; note where you stall.',
    w: 'Write 180–200 words on a topic you did not prepare.',
    r: 'Reproduce ten corrected sentences from memory.'
  },
  {
    week: 9, m: 105,
    topic: 'Chatting like a friend: fillers, reactions, texting',
    intro: 'Friends talk in fillers and reactions as much as in full sentences. Texts shorten words: cmq (comunque), nn (non), xké (perché), tvb (ti voglio bene, for close friends and family).',
    ex: [
      'allora... = so...',
      'boh = no idea',
      'dai! = come on!',
      'magari! = I wish!',
      "figurati = don't mention it",
      'che bello! / che peccato! = how nice! / what a pity!',
      "davvero? / non ci credo! = really? / I don't believe it!",
      'a dopo! / ci sentiamo = see you later / talk soon'
    ],
    g: 'Learn the fillers and reactions; say each one in a sentence.',
    l: 'An Italian YouTuber vlog or an Easy Italian episode: note the fillers and reactions people use.',
    s: 'A 20-minute casual chat with the AI as a friend: it tells you news, you react and ask back.',
    w: 'Write a 15-message WhatsApp exchange with a friend: news, reactions, a plan.',
    r: 'Cards for fillers and reactions.'
  },
  {
    week: 9, m: 105,
    topic: 'Past and future in one story',
    intro: 'Tell what happened and what comes next: passato prossimo, imperfetto and future in one piece.',
    ex: [
      "l'anno scorso..., quest'anno..., l'anno prossimo...",
      'quando ero..., adesso..., tra un anno...',
      'spero che... / penso di...'
    ],
    g: 'Review the past-tense split and the future forms.',
    l: 'A personal story from a podcast; retell it and guess what happens next.',
    s: 'Tell a 5-minute story about a past event, then what you plan next. AI chat follows up.',
    w: 'Write 200 words mixing passato prossimo, imperfetto and the future.',
    r: "Check tense choice and Spanish interference in your week's writing."
  },
  {
    week: 9, m: 105,
    topic: 'Opinions with counterarguments',
    intro: 'Hold a view for five minutes and answer objections. Use connectors and the subjunctive after penso che.',
    ex: [
      'capisco il punto, però... = I see the point, but...',
      "da un lato... dall'altro... = on one hand... on the other...",
      "non sono del tutto d'accordo = I don't fully agree",
      'dipende da... = it depends on...'
    ],
    g: 'Review connectors, comparisons and the conditional.',
    l: 'A short opinion discussion; summarise both sides aloud.',
    s: 'Defend an opinion for 5 minutes and answer two counterarguments from the AI.',
    w: 'Write a 200-word opinion with an example and a counterargument.',
    r: 'Practise agreeing, disagreeing and qualifying out loud.'
  },
  {
    week: 9, m: 105,
    topic: 'Final mock conversation',
    intro: 'A 25-minute conversation covering everything: introductions, past events, opinions, plans and a problem.',
    ex: [
      'take your time: allora..., vediamo...',
      'ask for repetition when you need it',
      'correct yourself and go on'
    ],
    g: 'Review only the grammar the mock exposes.',
    l: '20 minutes of Italian; a 4-minute spoken summary.',
    s: 'Record a 25-minute AI voice conversation on all five parts.',
    w: 'Write a 200-word reflection on what you could and could not say.',
    r: 'Reproduce the most important corrections without looking.'
  },
  {
    week: 9, m: 105,
    topic: 'Paraphrasing and fast listening',
    intro: 'Explain ideas in simpler Italian when the exact word is missing, and follow audio you have never heard.',
    ex: [
      'in altre parole... = in other words...',
      'più o meno... = more or less...',
      'una specie di... = a kind of...'
    ],
    g: 'Review circumlocution and repair phrases.',
    l: 'A new 5–8-minute clip twice: gist first, details second.',
    s: 'Explain ten ideas in simpler Italian; the AI checks you understood each.',
    w: 'Summarise an unfamiliar clip without the transcript.',
    r: 'List comprehension gaps and practise paraphrasing around them.'
  },
  {
    week: 9, m: 150,
    topic: 'Final benchmark',
    intro: 'Record a 30-minute unscripted conversation with at least one unfamiliar topic, and compare it with Week 1.',
    ex: [
      'Fluency, accuracy, range, understanding: 1–5 each',
      'compare with Week 1 and the Week 8 mock'
    ],
    g: 'No new grammar; note what remains unreliable.',
    l: '20 minutes without subtitles or transcript; summarise aloud.',
    s: 'Record a 30-minute AI voice conversation, one topic you did not prepare. Listen back to five minutes of it.',
    w: 'Write 250 words about a past experience, your life now and your plans, unaided.',
    r: 'Final self-assessment against the Week 1 recording.'
  },
  {
    week: 9, m: 105,
    topic: 'Review and next steps',
    intro: 'Listen to your Week 1 and final recordings and name the concrete changes. Then set a routine you can keep.',
    ex: [
      '3 speaking sessions and 3 listening sessions a week',
      'one podcast or channel you like',
      'keep the error log and Anki going'
    ],
    g: 'Choose three grammar topics to keep up; plan a short weekly review.',
    l: 'Choose one Italian podcast or channel and a realistic listening routine.',
    s: 'Talk for 10 minutes about how the 64 days went, in Italian.',
    w: "Write a one-page review: strengths, weaknesses and next month's plan.",
    r: 'Set the routine: 3 speaking and 3 listening sessions each week.'
  }
];
