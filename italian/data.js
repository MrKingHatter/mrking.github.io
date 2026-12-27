/** data.js - the 64-day Italian plan: one entry per calendar day, five tasks each */

// Week themes; a day's `week` is 1-based into this list.
export const WEEKS = [
  'Baseline & survival Italian',
  'Build useful everyday sentences',
  'Past events and telling stories',
  'Longer conversations and contrast',
  'More natural interaction',
  'Toward independent conversation',
  'Consolidation and spontaneous speech',
  'Weakness repair and mock benchmark',
  'Final consolidation'
];

// s speaking, w writing, g grammar, l listening, r review; m planned minutes (260 on assessment days).
export const DAYS = [
  {
    date: '2026-12-27', week: 1, m: 260,
    topic: 'Baseline + pronunciation',
    s: 'Record a 2-minute self-introduction; note where you get stuck.',
    w: 'Write 8–10 sentences about who you are, where you live and why you are learning Italian.',
    g: 'Italian vowel sounds, stress, alphabet; practise essere and avere.',
    l: 'Listen to 5–8 minutes of beginner Italian; write down recognisable words.',
    r: "Create your error log and 10–15 useful Anki cards from today's gaps."
  },
  {
    date: '2026-12-28', week: 1, m: 150,
    topic: 'Personal information',
    s: 'Answer 15 questions about your name, home, work, languages and interests without notes.',
    w: 'Write a short profile; translate it into Italian without a dictionary first.',
    g: 'Subject pronouns; present tense of essere, avere and chiamarsi.',
    l: 'Listen to a beginner self-introduction; retell it in 5 sentences.',
    r: "Review yesterday's sentences from memory; record Spanish-influenced forms."
  },
  {
    date: '2026-12-29', week: 1, m: 150,
    topic: 'Articles and gender',
    s: 'Describe 10 objects around you, including their article and colour.',
    w: 'Write 12 noun phrases and 8 full sentences using them.',
    g: 'Definite and indefinite articles; masculine/feminine and singular/plural.',
    l: 'Listen for nouns and articles in a short beginner dialogue; repeat aloud.',
    r: 'Drill article+noun combinations; correct every gender/article error.'
  },
  {
    date: '2026-12-30', week: 1, m: 150,
    topic: 'Present tense basics',
    s: 'Talk for 3 minutes about your normal day using simple present-tense verbs.',
    w: 'Write 10 sentences about what you do on a typical weekday.',
    g: 'Regular -are, -ere, -ire verbs; basic word order. Add your routine reflexives now: mi sveglio, mi alzo, mi vesto.',
    l: 'Listen to a daily-routine clip; retell the sequence without translating word-for-word.',
    r: 'Review verb endings; make cards only for verbs you could not retrieve.'
  },
  {
    date: '2026-12-31', week: 1, m: 150,
    topic: 'Questions and negation',
    s: 'Ask and answer 15 questions about everyday life; include negative answers.',
    w: 'Write a dialogue in a café or shop with at least 12 turns.',
    g: 'Question words; sì/no questions; non; basic prepositions a, in, di.',
    l: 'Listen to a short service interaction; reconstruct the questions you hear.',
    r: 'Practise question formation and negative sentences aloud.'
  },
  {
    date: '2027-01-01', week: 1, m: 150,
    topic: 'Numbers, time and routine',
    s: 'Explain your schedule, the time, days and how often you do things.',
    w: 'Write your weekly routine using time expressions and frequency adverbs.',
    g: 'Numbers, clock time, days; present tense of common irregular verbs (andare, fare, stare).',
    l: 'Listen to someone describing a schedule; retell it with times and days.',
    r: 'Review numbers and irregular present-tense forms.'
  },
  {
    date: '2027-01-02', week: 1, m: 260,
    topic: 'Week 1 assessment',
    s: 'Speak for 3 minutes introducing yourself and describing your routine, without notes.',
    w: 'Write a 120-word self-introduction and daily routine.',
    g: 'Review all Week 1 grammar; make a one-page personal reference sheet.',
    l: 'Listen to a beginner dialogue twice; first for gist, then note 10 phrases.',
    r: 'Weekly test: list your 10 most frequent errors and choose 3 priorities.'
  },
  {
    date: '2027-01-03', week: 2, m: 150,
    topic: 'Family and people',
    s: 'Describe 3 people: appearance, personality, relationship and what they do.',
    w: 'Write a paragraph about your family/friends or fictional people.',
    g: 'Adjective agreement and position; possessives take the article, unlike Spanish (il mio libro, la tua casa; but mia madre).',
    l: 'Listen to a description of a person; reproduce it in your own words.',
    r: 'Practise adjective agreement and possessive+noun combinations.'
  },
  {
    date: '2027-01-04', week: 2, m: 150,
    topic: 'Food and ordering',
    s: 'Role-play ordering food, asking about ingredients and requesting the bill.',
    w: 'Write a restaurant dialogue with questions, preferences and polite requests.',
    g: "Volere, potere, prendere; vorrei; un/uno/una/un' and food vocabulary.",
    l: 'Listen to an Italian café/restaurant interaction; shadow it twice.',
    r: 'Retrieve 15 food/order expressions without looking.'
  },
  {
    date: '2027-01-05', week: 2, m: 150,
    topic: 'Home and location',
    s: 'Describe your home and explain where objects are.',
    w: 'Write 12 location sentences about a room or imagined flat.',
    g: "C'è/ci sono; prepositions of place; questo/quello.",
    l: 'Listen to a room or house description; draw or list the layout from audio.',
    r: "Drill c'è/ci sono and prepositions; note false friends."
  },
  {
    date: '2027-01-06', week: 2, m: 150,
    topic: 'Work and study',
    s: 'Explain your job/studies, what you do and what a normal workday involves.',
    w: 'Write a 120-word description of your workday.',
    g: 'Present tense of common irregular verbs; modal verbs dovere, potere, volere.',
    l: 'Listen to a person describing their job; retell the main points.',
    r: 'Practise modal + infinitive constructions in 12 new sentences.'
  },
  {
    date: '2027-01-07', week: 2, m: 150,
    topic: 'Likes and opinions',
    s: 'Discuss hobbies, entertainment and preferences; give a reason for each opinion.',
    w: 'Write a short review of a game, film, book or activity.',
    g: 'Piacere (mi piace/mi piacciono); perché; anche/neanche; molto/troppo.',
    l: 'Listen to someone discussing likes/dislikes; summarise their preferences.',
    r: 'Contrast piacere with Spanish gustar; practise agreement.'
  },
  {
    date: '2027-01-08', week: 2, m: 150,
    topic: 'Directions and getting around',
    s: 'Ask for and give directions; role-play getting lost and asking for help.',
    w: 'Write directions from a station to a destination.',
    g: 'Prepositions and articulated prepositions; andare, venire, uscire.',
    l: 'Listen to a directions dialogue; reproduce the route from memory.',
    r: 'Review transport, direction and location phrases.'
  },
  {
    date: '2027-01-09', week: 2, m: 260,
    topic: 'Week 2 assessment',
    s: 'Hold a 5-minute role-play: meeting someone, discussing routine, ordering and directions.',
    w: 'Write a 150-word account of your week using present tense.',
    g: 'Review articles, agreement, present tense, modals and piacere.',
    l: 'Listen to 8–10 minutes of comprehensible Italian; retell for 2 minutes.',
    r: 'Weekly test: compare with Week 1 recording; select 3 recurring errors.'
  },
  {
    date: '2027-01-10', week: 3, m: 150,
    topic: 'Passato prossimo introduction',
    s: 'Describe what you did yesterday in 10–12 connected sentences.',
    w: 'Write 100–120 words about yesterday.',
    g: 'Passato prossimo with avere; past participles of regular verbs.',
    l: 'Listen to a simple account of a past day; identify verbs and retell it.',
    r: 'Make a list of 10 high-frequency past participles you need.'
  },
  {
    date: '2027-01-11', week: 3, m: 150,
    topic: 'Essere auxiliary',
    s: 'Describe where you went and who you met over the weekend.',
    w: 'Write a short account using andare, arrivare, partire, uscire and essere.',
    g: 'Passato prossimo with essere; agreement of past participles.',
    l: 'Listen for movement verbs in a past-tense story; repeat key sentences.',
    r: 'Contrast avere/essere auxiliaries; correct agreement errors.'
  },
  {
    date: '2027-01-12', week: 3, m: 150,
    topic: 'Irregular past participles',
    s: 'Tell a story using fatto, detto, visto, preso, scritto, letto, bevuto and stato.',
    w: 'Write 12 sentences using irregular past participles.',
    g: 'Common irregular past participles; negatives and questions in the past.',
    l: 'Listen to a personal anecdote; list the actions in chronological order.',
    r: 'Anki: only irregular participles you failed to recall.'
  },
  {
    date: '2027-01-13', week: 3, m: 150,
    topic: 'Time sequencing',
    s: 'Tell a story with a clear beginning, middle and end.',
    w: 'Write a 150-word narrative using prima, poi, dopo and alla fine.',
    g: 'Poi, prima, dopo, mentre, alla fine; adverbs of time.',
    l: 'Listen to a short narrative; retell it in the same sequence.',
    r: 'Reconstruct the story without looking at your notes.'
  },
  {
    date: '2027-01-14', week: 3, m: 150,
    topic: 'Past questions',
    s: 'Interview the AI about its fictional weekend; ask follow-up questions in the past.',
    w: 'Write a question-and-answer interview about a past trip or event.',
    g: 'Passato prossimo question forms; quando, dove, con chi, perché.',
    l: 'Listen to an interview; prepare and answer 8 comprehension questions.',
    r: 'Practise asking follow-up questions rather than isolated questions.'
  },
  {
    date: '2027-01-15', week: 3, m: 150,
    topic: 'Travel and experiences',
    s: 'Describe a trip, a memorable event or an imagined holiday.',
    w: 'Write a travel diary entry with places, transport and activities.',
    g: 'Prepositions with cities/countries; ci sono stato/a; expressions of duration.',
    l: 'Listen to a travel story; retell it and give your opinion.',
    r: 'Review travel vocabulary and past-tense accuracy.'
  },
  {
    date: '2027-01-16', week: 3, m: 260,
    topic: 'Week 3 assessment',
    s: 'Speak for 5 minutes about yesterday and a memorable past event; no notes.',
    w: 'Write 150–180 words narrating a past event.',
    g: 'Review passato prossimo auxiliaries, participles and sequencing.',
    l: 'Listen to 10 minutes of beginner/intermediate Italian; summarise orally.',
    r: 'Weekly test: mark every past-tense error and rewrite corrected sentences.'
  },
  {
    date: '2027-01-17', week: 4, m: 150,
    topic: 'Imperfetto: background',
    s: 'Describe what your life was like as a child or what a place used to be like.',
    w: 'Write 120 words about childhood, habits or a past setting.',
    g: 'Imperfetto formation and uses for descriptions and repeated past actions.',
    l: 'Listen to a childhood memory; identify background vs completed events.',
    r: 'Make paired examples: imperfetto vs passato prossimo.'
  },
  {
    date: '2027-01-18', week: 4, m: 150,
    topic: 'Imperfetto vs passato prossimo',
    s: 'Tell a story that combines background, interruption and completed events.',
    w: "Write a story beginning 'Quando ero…' and include an unexpected event.",
    g: 'Contrast imperfetto and passato prossimo.',
    l: 'Listen to a narrative; classify actions as background or completed events.',
    r: 'Correct tense choice in 15 mixed sentences.'
  },
  {
    date: '2027-01-19', week: 4, m: 150,
    topic: 'Comparisons',
    s: 'Compare two cities, foods, games or ways of working.',
    w: 'Write a comparison with at least 10 comparative/superlative structures.',
    g: 'Più/meno… di/che; migliore/peggiore; superlatives.',
    l: "Listen to a comparison or review; summarise the speaker's judgement.",
    r: 'Practise comparisons with varied nouns and adjectives.'
  },
  {
    date: '2027-01-20', week: 4, m: 150,
    topic: 'Future plans',
    s: 'Explain your plans for the next month and next year.',
    w: 'Write a realistic plan with dates, intentions and predictions.',
    g: 'Futuro semplice: regular forms and common irregular stems; present for near future.',
    l: 'Listen to someone discussing plans; retell and ask follow-up questions.',
    r: 'Practise future forms and distinguish certainty from intention.'
  },
  {
    date: '2027-01-21', week: 4, m: 150,
    topic: 'Obligations and advice',
    s: 'Give advice about learning a language, travelling or solving a practical problem.',
    w: 'Write 10 recommendations and a short advice paragraph.',
    g: 'Bisogna, dovere, si può, imperatives (tu/Lei basics). Add stare + gerundio (sto lavorando).',
    l: 'Listen to advice/instructions; reproduce the main recommendations.',
    r: 'Practise polite requests and imperative forms.'
  },
  {
    date: '2027-01-22', week: 4, m: 150,
    topic: 'Explaining problems',
    s: 'Role-play a problem with a booking, purchase, device or travel arrangement; seek a solution.',
    w: 'Write a message explaining a problem and requesting help.',
    g: 'Direct object pronouns lo/la/li/le; common service phrases.',
    l: 'Listen to a customer-service exchange; retell the problem and solution.',
    r: 'Practise pronouns in short dialogues; avoid translating Spanish mechanically.'
  },
  {
    date: '2027-01-23', week: 4, m: 260,
    topic: 'Week 4 assessment',
    s: 'Have an 8-minute conversation mixing present, past, plans, comparisons and advice.',
    w: 'Write 180 words combining past events and future plans.',
    g: 'Review all four weeks; focus on the three most persistent errors.',
    l: 'Listen to 10–12 minutes; summarise, then give your opinion.',
    r: 'Record a new benchmark and compare with Week 1.'
  },
  {
    date: '2027-01-24', week: 5, m: 150,
    topic: 'Reflexive verbs',
    s: 'Describe your morning/evening routine and how it changes on weekends.',
    w: 'Write a routine using svegliarsi, vestirsi, chiamarsi, sentirsi and others.',
    g: 'Reflexive verbs in present and passato prossimo.',
    l: 'Listen to a daily routine; shadow and retell it.',
    r: 'Practise reflexive pronouns and auxiliary essere.'
  },
  {
    date: '2027-01-25', week: 5, m: 150,
    topic: 'Pronouns in conversation',
    s: 'Describe people and objects without repeating every noun.',
    w: 'Rewrite a paragraph replacing repeated nouns with pronouns.',
    g: 'Direct object pronouns; position with modal verbs and infinitives.',
    l: 'Listen for pronouns in a short conversation; identify their referents.',
    r: 'Create 12 original sentences using pronouns.'
  },
  {
    date: '2027-01-26', week: 5, m: 150,
    topic: 'Indirect object and piacere',
    s: 'Talk about people you give things to, speak with or send messages to.',
    w: 'Write a short account involving giving, telling, writing and explaining.',
    g: 'Indirect object pronouns (mi, ti, gli, le, ci, vi, loro); piacere review.',
    l: 'Listen to a dialogue about plans and messages; retell who does what for whom.',
    r: 'Contrast direct and indirect pronouns with examples.'
  },
  {
    date: '2027-01-27', week: 5, m: 150,
    topic: 'Opinions with reasons',
    s: 'Defend an opinion on a familiar topic for 4 minutes; respond to counterarguments.',
    w: 'Write a 180-word opinion piece with reasons and examples.',
    g: 'Perché, quindi, però, anche se, secondo me, infatti. Add ci for places (ci vado).',
    l: 'Listen to an opinion clip; state the claim, reasons and your response.',
    r: 'Practise linking phrases in spontaneous speech.'
  },
  {
    date: '2027-01-28', week: 5, m: 150,
    topic: 'Making plans',
    s: 'Arrange a meeting: negotiate date, time, place, preferences and alternatives.',
    w: 'Write a realistic chat arranging an outing; include a change of plan.',
    g: 'Conditional polite forms: vorrei, potrei, mi piacerebbe; time expressions.',
    l: 'Listen to people making plans; identify agreement and disagreement.',
    r: 'Practise polite requests without defaulting to English/Spanish.'
  },
  {
    date: '2027-01-29', week: 5, m: 150,
    topic: 'Unfamiliar but accessible topic',
    s: 'Discuss technology, food culture, travel or work with no prepared script.',
    w: 'Write a 150-word summary of your own position on the topic.',
    g: 'Relative che; basic connectors and sentence expansion. Add ne for quantities (ne prendo due).',
    l: 'Listen to a short intermediate clip; retell it without pausing sentence by sentence.',
    r: 'List vocabulary gaps by topic; learn only high-utility items.'
  },
  {
    date: '2027-01-30', week: 5, m: 260,
    topic: 'Week 5 assessment',
    s: 'Complete a 10-minute conversation including opinions, plans and a practical role-play.',
    w: 'Write 200 words expressing and defending an opinion.',
    g: 'Review pronouns, reflexives, connectors and polite conditional forms.',
    l: 'Listen to 12 minutes and produce a 3-minute oral summary.',
    r: 'Identify whether errors are grammar, vocabulary, fluency or comprehension.'
  },
  {
    date: '2027-01-31', week: 6, m: 150,
    topic: 'Conditional and hypotheticals',
    s: 'Discuss what you would do with more time/money and why.',
    w: 'Write 12 hypothetical sentences and a short paragraph.',
    g: 'Condizionale presente; se + congiuntivo imperfetto + condizionale as a fixed pattern (se avessi tempo, viaggerei), like Spanish si tuviera.',
    l: 'Listen to a discussion of hypothetical choices; summarise the options.',
    r: 'Practise conditional forms and avoid Spanish calques.'
  },
  {
    date: '2027-02-01', week: 6, m: 150,
    topic: 'Giving explanations',
    s: 'Explain how something works: a hobby, a process, a game or your job.',
    w: 'Write step-by-step instructions for a familiar process.',
    g: 'Impersonal si; bisogna; sequencing and cause/effect connectors.',
    l: 'Listen to an explanation; reproduce the steps in order.',
    r: 'Practise giving clear explanations with simple language.'
  },
  {
    date: '2027-02-02', week: 6, m: 150,
    topic: 'Conversation repair',
    s: 'Simulate a conversation where you misunderstand, ask for repetition and clarify.',
    w: 'Write a list of 15 repair phrases and use each in a mini-dialogue.',
    g: 'Non ho capito; può ripetere?; intendi dire…?; cioè; in altre parole. Add combined pronouns for recognition (me lo, te la, glielo).',
    l: 'Listen to a natural-speed clip; note where you lose the thread and recover gist.',
    r: 'Drill repair phrases until automatic.'
  },
  {
    date: '2027-02-03', week: 6, m: 150,
    topic: 'Narrative fluency',
    s: 'Tell a 6-minute story with setting, events, reactions and conclusion.',
    w: 'Write a 200-word story; then retell it without reading.',
    g: 'Tense consistency; imperfetto/passato prossimo review; discourse markers.',
    l: 'Listen to a story and retell it in your own words.',
    r: 'Identify pauses caused by missing vocabulary; create retrieval prompts.'
  },
  {
    date: '2027-02-04', week: 6, m: 150,
    topic: 'Real-world scenarios',
    s: 'Role-play hotel check-in, buying a ticket, asking for help and resolving a complaint.',
    w: 'Write four short dialogues with different levels of politeness.',
    g: 'Formal Lei; modal verbs and polite requests; numbers/dates review.',
    l: 'Listen to a service interaction at normal speed; extract key phrases.',
    r: 'Practise switching between informal tu and formal Lei.'
  },
  {
    date: '2027-02-05', week: 6, m: 150,
    topic: 'Long conversation',
    s: 'Hold a 15-minute conversation on at least three topics; do not prepare a script.',
    w: 'Write a 200-word reflection on what you could and could not express.',
    g: 'Targeted review based on actual errors, not a new grammar chapter.',
    l: 'Listen to 15 minutes of comprehensible Italian; give a spoken summary.',
    r: 'Review your error log and choose the five highest-impact weaknesses.'
  },
  {
    date: '2027-02-06', week: 6, m: 260,
    topic: 'Week 6 assessment',
    s: 'Record a 15-minute conversation; include one unfamiliar topic and one problem-solving role-play.',
    w: 'Write 220 words: a past event, current opinion and future plan.',
    g: 'Review all prior grammar using your own error examples.',
    l: 'Listen to a 15-minute clip; summarise without transcript, then check it.',
    r: 'Compare with Week 4 recording; set final two-week priorities.'
  },
  {
    date: '2027-02-07', week: 7, m: 150,
    topic: 'Topic rotation: personal life',
    s: 'Speak 5 minutes each about home, work, friends and free time, with no notes.',
    w: 'Write one paragraph on a topic where you hesitate most.',
    g: 'Review the grammar that failed during speaking; no new topic unless needed.',
    l: 'Listen to a personal interview; summarise and add your own view.',
    r: 'Practise the 20 expressions you most often need.'
  },
  {
    date: '2027-02-08', week: 7, m: 150,
    topic: 'Topic rotation: society and culture',
    s: 'Discuss food, travel, cultural differences and everyday habits.',
    w: 'Write a comparison between Italian and another culture without overclaiming.',
    g: 'Connectors, comparisons, impersonal si and opinion phrases. Add congiuntivo presente after penso che / credo che (sia, abbia, faccia).',
    l: 'Listen to an accessible cultural topic; retell its main points.',
    r: 'Check for Spanish interference in common connectors and prepositions.'
  },
  {
    date: '2027-02-09', week: 7, m: 150,
    topic: 'Topic rotation: work and technology',
    s: 'Explain your work, a technical issue or a technology trend to a non-expert.',
    w: 'Write a clear explanation of a process or problem.',
    g: 'Relative clauses with che; cause/effect; pronoun review.',
    l: 'Listen to an accessible technology/work clip; explain it simply.',
    r: 'Practise simplifying complex thoughts instead of translating literally.'
  },
  {
    date: '2027-02-10', week: 7, m: 150,
    topic: 'Debate and counterargument',
    s: 'Defend one opinion, then argue the opposite side for 2 minutes.',
    w: 'Write a 200-word argument with a counterargument and response.',
    g: 'Conditional, concessive connectors (anche se + indicative; nonostante + congiuntivo), però/tuttavia. Reuse congiuntivo after penso che.',
    l: 'Listen to two sides of a discussion; state both positions.',
    r: 'Review phrases for agreeing, disagreeing and qualifying claims.'
  },
  {
    date: '2027-02-11', week: 7, m: 150,
    topic: 'Unscripted conversation',
    s: 'Have a 20-minute conversation. Ask follow-up questions and change topic naturally.',
    w: 'Write a short post-conversation report: gaps, errors and successful phrases.',
    g: 'Targeted grammar from the conversation transcript/notes.',
    l: 'Listen to 15–20 minutes; retell the key points in 3 minutes.',
    r: 'Reproduce corrected sentences from memory and use them in new contexts.'
  },
  {
    date: '2027-02-12', week: 7, m: 150,
    topic: 'Speed and listening',
    s: 'Answer rapid questions on familiar topics; request clarification only when necessary.',
    w: 'Write a 150-word summary of an audio clip without using a transcript.',
    g: "Review elision (l', c'è, dov'è), articulated prepositions, common spoken forms and high-frequency verb forms.",
    l: 'Listen to the same 3–5-minute clip twice: gist first, details second.',
    r: 'Identify words you recognise in context but cannot actively retrieve.'
  },
  {
    date: '2027-02-13', week: 7, m: 260,
    topic: 'Week 7 assessment',
    s: 'Record a 20-minute unscripted conversation covering 4 topics.',
    w: 'Write 220–250 words on a topic chosen at random.',
    g: 'Review only the errors that repeatedly block communication.',
    l: 'Listen to 15–20 minutes and summarise in Italian.',
    r: 'Choose final exam topics and compare fluency with Week 6.'
  },
  {
    date: '2027-02-14', week: 8, m: 150,
    topic: 'Weakness repair 1',
    s: 'Spend 20 minutes speaking specifically around your weakest grammar area.',
    w: 'Write 15 sentences targeting the same weakness.',
    g: 'Review the single most frequent grammar error in your log.',
    l: 'Listen for examples of that structure; repeat and adapt 5 sentences.',
    r: 'Test yourself without notes; update the error log.'
  },
  {
    date: '2027-02-15', week: 8, m: 150,
    topic: 'Weakness repair 2',
    s: 'Speak around your weakest vocabulary topic without switching to English.',
    w: 'Write a paragraph using 15 high-utility words from that topic.',
    g: 'Review the second most frequent error or missing structure.',
    l: 'Listen to a clip on that topic and retell it.',
    r: 'Use the new vocabulary in original questions and answers.'
  },
  {
    date: '2027-02-16', week: 8, m: 150,
    topic: 'Fluency and paraphrasing',
    s: 'Explain 10 concepts using simpler words when you do not know the exact term.',
    w: 'Write 10 paraphrases for words/phrases you cannot recall.',
    g: 'Review circumlocution: quello che…, una cosa che…, serve per…',
    l: 'Listen to an unfamiliar but accessible clip; capture gist and paraphrase.',
    r: 'Practise keeping the conversation moving despite gaps.'
  },
  {
    date: '2027-02-17', week: 8, m: 150,
    topic: 'Full mock conversation',
    s: 'Complete a 25-minute conversation: introductions, past event, opinion, plans and problem-solving.',
    w: 'Write a 200-word account of the conversation and your main gaps.',
    g: 'Review corrections from the mock; do not cram unrelated grammar.',
    l: 'Listen to 20 minutes of Italian; give a 4-minute spoken summary.',
    r: 'Reproduce all important corrections without looking.'
  },
  {
    date: '2027-02-18', week: 8, m: 150,
    topic: 'Benchmark preparation',
    s: 'Practise a 10-minute conversation on a random topic, then a 5-minute story.',
    w: 'Write a 200-word piece without a dictionary; correct it afterwards.',
    g: 'Review personal grammar sheet and high-frequency verbs.',
    l: 'Listen to a clip you have never heard; summarise and give an opinion.',
    r: 'Review Anki; remove cards that are trivial and keep useful expressions.'
  },
  {
    date: '2027-02-19', week: 8, m: 150,
    topic: 'Mock benchmark',
    s: 'Rehearse: record a 30-minute conversation without a prepared script. Include unfamiliar but accessible topics.',
    w: 'Write 250 words about a past experience, your current life and future plans.',
    g: 'No new grammar. Note what remains unreliable.',
    l: 'Listen to 20 minutes of Italian without subtitles/transcript; summarise orally.',
    r: 'Self-assess against the Week 1 baseline: fluency, accuracy, range, comprehension (1–5 each).'
  },
  {
    date: '2027-02-20', week: 8, m: 260,
    topic: 'Week 8 assessment: compare and re-plan',
    s: 'Listen to your Week 1 and mock recordings, then talk for 10 minutes about what changed; pick the 3 gaps week 9 will target.',
    w: "Write a one-page review: strengths, weaknesses and week 9's priorities.",
    g: 'Pick the 3 grammar topics week 9 will drill; collect your own example errors for each.',
    l: 'Listen to 20 minutes of a podcast or channel you would keep after day 64; summarise it orally.',
    r: 'Weekly test: rewrite the 15 weakest sentences from the mock correctly, from memory.'
  },
  {
    date: '2027-02-21', week: 9, m: 150,
    topic: 'Final consolidation: spontaneous conversation',
    s: 'Have a 20-minute unscripted conversation across three topics; note where you hesitate.',
    w: 'Write 180–200 words about a topic you did not prepare.',
    g: 'Review your top three recurring errors using your own examples.',
    l: 'Listen to 15 minutes of Italian and give a 3-minute oral summary.',
    r: 'Reproduce 10 corrected sentences from memory.'
  },
  {
    date: '2027-02-22', week: 9, m: 150,
    topic: 'Final consolidation: real-life scenarios',
    s: 'Role-play making a booking, asking for help and resolving a practical problem.',
    w: 'Write a polite message explaining a problem and requesting a solution.',
    g: 'Review modal verbs, polite requests and formal Lei.',
    l: 'Listen to a service interaction at normal speed; retell the exchange.',
    r: 'Drill repair phrases and polite requests.'
  },
  {
    date: '2027-02-23', week: 9, m: 150,
    topic: 'Final consolidation: past and future',
    s: 'Tell a 5-minute story about a past event, then explain what you plan to do next.',
    w: 'Write 200 words mixing passato prossimo, imperfetto and future plans.',
    g: 'Review past-tense contrast and future forms.',
    l: 'Listen to a personal story; retell it and explain what may happen next.',
    r: 'Check tense consistency and Spanish interference.'
  },
  {
    date: '2027-02-24', week: 9, m: 150,
    topic: 'Final consolidation: opinions',
    s: 'Defend an opinion for 5 minutes and respond to two counterarguments.',
    w: 'Write a 200-word opinion piece with examples and a counterargument.',
    g: 'Review connectors, comparisons and conditional forms.',
    l: 'Listen to a short opinion discussion; summarise both sides.',
    r: 'Practise agreeing, disagreeing and qualifying claims.'
  },
  {
    date: '2027-02-25', week: 9, m: 150,
    topic: 'Final mock conversation',
    s: 'Complete a 25-minute conversation with introductions, past events, opinions, plans and problem-solving.',
    w: 'Write a 200-word reflection on what you could and could not express.',
    g: 'Review only the grammar errors exposed by the mock.',
    l: 'Listen to 20 minutes of Italian and give a 4-minute summary.',
    r: 'Reproduce the most important corrections without looking.'
  },
  {
    date: '2027-02-26', week: 9, m: 150,
    topic: 'Final listening and paraphrasing',
    s: 'Explain 10 ideas using simpler Italian when you lack the exact word.',
    w: 'Write a summary of an unfamiliar audio clip without using a transcript.',
    g: 'Review circumlocution and conversation-repair phrases.',
    l: 'Listen to a new 5–8-minute clip twice: gist first, details second.',
    r: 'List comprehension gaps and practise paraphrasing around them.'
  },
  {
    date: '2027-02-27', week: 9, m: 260,
    topic: 'Final benchmark',
    s: 'Record a 30-minute unscripted conversation. Include at least one unfamiliar but accessible topic.',
    w: 'Write 250 words about a past experience, current life and future plans, unaided.',
    g: 'No new grammar; note what remains unreliable.',
    l: 'Listen to 20 minutes without subtitles/transcript; summarise orally.',
    r: 'Complete final self-assessment against the Week 1 recording.'
  },
  {
    date: '2027-02-28', week: 9, m: 150,
    topic: 'Programme review and next steps',
    s: 'Listen to your Week 1 and final recordings; identify concrete changes in fluency and accuracy.',
    w: "Write a one-page review: strengths, weaknesses and next month's priorities.",
    g: 'Choose three grammar topics for maintenance; schedule weekly reviews.',
    l: 'Choose one ongoing Italian podcast/channel and set a sustainable listening routine.',
    r: 'Set a maintenance target: 3 speaking sessions and 3 listening sessions each week.'
  }
];
