/** app.js - the Italian study planner: day view, plan list, resources and method; progress kept in localStorage */
import { DAYS, WEEKS } from './data.js';

const STORAGE_KEY = 'it64';
const LAST = DAYS.length - 1;
// [key, name]; the keys match saved progress, so they never change
const TASKS = [['g', 'Learn'], ['l', 'Listen'], ['s', 'Speak'], ['w', 'Write'], ['r', 'Review']];
// Share of the day per task by phase; speaking and writing grow as you go (Language Transfer in Learn is spoken too)
const SHARES = [
  { g: 0.25, l: 0.20, s: 0.30, w: 0.13, r: 0.12 },
  { g: 0.20, l: 0.20, s: 0.32, w: 0.16, r: 0.12 },
  { g: 0.13, l: 0.22, s: 0.37, w: 0.18, r: 0.10 }
];
const STATES = ['pending', 'done', 'skipped'];

const app = document.getElementById('app');
const byId = id => document.getElementById(id);
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const link = (name, url) => `<a href="${url}" target="_blank" rel="noopener">${name}</a>`;
const ytSearch = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

// All free to use; the notes say where a paid extra exists that you do not need
const RES = {
  lt: link('Language Transfer: Intro to Italian', 'https://www.languagetransfer.org/italian'),
  ltYt: link('(YouTube)', 'https://www.youtube.com/playlist?list=PLeA5t3dWTWvuTl3qVy9X_DaoFBbmXp1W3'),
  cbi: link('Coffee Break Italian, Season 1', 'https://www.youtube.com/playlist?list=PLT_NpNbpqK_iEzkCtMmW5lQPbu0JiDRPt'),
  lucrezia: link('Learn Italian with Lucrezia', 'https://www.youtube.com/@lucreziaoddone'),
  ime: link('Italy Made Easy', 'https://www.youtube.com/@ItalyMadeEasy'),
  easy: link('Easy Italian', 'https://www.youtube.com/@EasyItalian'),
  pod: link('Podcast Italiano Principiante', 'https://www.podcastitaliano.com/podcast/principiante'),
  auto: link('Italiano Automatico', 'https://www.youtube.com/@ItalianoAutomatico'),
  rai: link('RaiPlay Sound', 'https://www.raiplaysound.it'),
  lingua: link('lingua.com reading', 'https://lingua.com/italian/reading/'),
  owi: link('One World Italiano exercises', 'https://oneworlditaliano.com/grammatica-italiana/esercizi-grammatica/'),
  conj: link('Reverso conjugator', 'https://conjugator.reverso.net/conjugation-italian.html'),
  wr: link('WordReference', 'https://www.wordreference.com/iten/'),
  wrEs: link('WordReference Spanish–Italian', 'https://www.wordreference.com/esit/'),
  forvo: link('Forvo', 'https://forvo.com/languages/it/'),
  anki: link('Anki', 'https://apps.ankiweb.net'),
  tool: link('LanguageTool', 'https://languagetool.org')
};

const DAY_MS = 864e5;
const isoDate = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = isoDate(new Date());
const startMsg = () => (today < state.start ? `Day 1 is ${state.start}.` : `Today is day ${todayIndex() + 1}.`);
// The first version had fixed dates from 27 Dec 2026 and saved progress by date
const OLD_START = '2026-12-27';

/** Saved progress in the current shape { start, days: { '1': record } }, from either shape; null if unusable. */
function normalise(data) {
  if (!data || typeof data !== 'object') return null;
  if (typeof data.start === 'string' && data.days && typeof data.days === 'object') return data;
  const days = {};
  for (const [key, rec] of Object.entries(data)) {
    const n = Math.round((parseDate(key) - parseDate(OLD_START)) / DAY_MS) + 1;
    if (/^\d{4}-\d\d-\d\d$/.test(key) && n >= 1 && n <= DAYS.length && rec && typeof rec.t === 'object') days[n] = rec;
  }
  return { start: Object.keys(data).length ? OLD_START : today, days };
}

let state;
try {
  state = normalise(JSON.parse(localStorage.getItem(STORAGE_KEY)) || {});
} catch {
  state = null;
}
state = state || { start: today, days: {} };
localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

/** The calendar date of day index n (0-based) for the current start date. */
const dateOf = n => isoDate(new Date(parseDate(state.start).getTime() + n * DAY_MS + DAY_MS / 2));
const todayIndex = () => Math.min(LAST, Math.max(0, Math.round((parseDate(today) - parseDate(state.start)) / DAY_MS)));
let current = todayIndex();

/** The saved record for a day (0-based index), created on first use. */
const record = n => state.days[n + 1] || (state.days[n + 1] = { t: {}, min: '', note: '' });
const isComplete = rec => !!rec && TASKS.every(([k]) => rec.t[k] === 'done');

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    alert('Could not save in this browser.');
  }
  showStats();
}

function showStats() {
  const recs = Object.values(state.days);
  const full = recs.filter(isComplete).length;
  const hours = recs.reduce((sum, r) => sum + (+r.min || 0), 0) / 60;
  byId('bar').value = full;
  byId('stats').textContent = `${full}/${DAYS.length} days complete · ${hours.toFixed(1)} h logged`;
}

const phaseOf = day => (day.week <= 3 ? 0 : day.week <= 6 ? 1 : 2);

/** Minutes per task: the day's total split by the phase's shares, in steps of 5; the rest goes to speaking. */
function minutesFor(day) {
  const shares = SHARES[phaseOf(day)];
  const mins = {};
  for (const [k] of TASKS) mins[k] = Math.round(day.m * shares[k] / 5) * 5;
  mins.s += day.m - Object.values(mins).reduce((a, b) => a + b, 0);
  return mins;
}

/** Your level at this point in the plan, for the AI prompts. */
const levelOf = day => (day.week <= 2 ? 'complete beginner (A0 to A1)' : day.week <= 4 ? 'A1' : day.week <= 6 ? 'A2' : 'A2 to B1');

/** Links for one task, chosen by how far into the plan the day is. */
function helpFor(key, day) {
  const w = day.week;
  if (key === 'g') {
    const video = link('Videos on this topic', ytSearch('learn italian ' + day.topic));
    if (w <= 3) return [RES.lt + ' ' + RES.ltYt, video, RES.wrEs].join(' · ');
    return [video, RES.owi, RES.conj, RES.wrEs].join(' · ');
  }
  if (key === 'l') {
    const out = [];
    if (w <= 7) out.push(RES.cbi);
    if (w >= 3 && w <= 5) out.push(RES.lucrezia);
    if (w >= 2) out.push(RES.easy);
    if (w >= 4) out.push(RES.pod, RES.lingua);
    if (w >= 7) out.push(RES.auto);
    if (w >= 8) out.push(RES.rai);
    return out.join(' · ');
  }
  if (key === 's') return 'Use the AI prompt in the voice mode of a free AI chat app · ' + RES.forvo + ' to check a word';
  if (key === 'w') return RES.tool + ' · ' + RES.wr;
  return RES.anki + ' · ' + RES.forvo;
}

/** The prompt copied for an AI: a lesson, a speaking partner or written corrections. */
function aiPrompt(day, key) {
  const n = DAYS.indexOf(day) + 1;
  const me = `I speak English and some Spanish and started Italian from zero; this is day ${n} of 64, so my level is ${levelOf(day)}.`;
  if (key === 'g') {
    return `Teach me this Italian topic: ${day.topic}. ${me} Today's notes: ${day.intro} ` +
      'Explain it briefly in English, compare with Spanish where it helps, and give 8 short examples with translations. ' +
      'Then quiz me with 5 questions, one at a time: I answer in Italian, you correct me.';
  }
  if (key === 's') {
    const words = day.ex.map(e => e.split(' = ')[0]).join('; ');
    const style = day.week <= 2
      ? `Use very simple Italian, mostly these phrases: ${words}. Ask one short question at a time. If I answer in English or Spanish, tell me the Italian and let me say it again.`
      : 'Speak only Italian at my level, ask one question at a time and let me do most of the talking.';
    const register = /polite|Lei/.test(day.topic + day.s) ? '' : ' Talk like a friend my age and use tu.';
    return `Be my Italian speaking partner. ${me} Topic: ${day.topic}. Task: ${day.s} ${style}${register} ` +
      'After each of my answers, correct my mistakes briefly in English, then go on.';
  }
  return `Correct my Italian. ${me} Task: ${day.w} List each error with the fix and a one-line reason in English, ` +
    'mark anything that comes from Spanish, then ask me to rewrite it. My text:\n';
}

function lessonCard(day) {
  const rows = day.ex.map(e => {
    const [it, en] = e.split(' = ');
    return en === undefined ? `<tr><td colspan="2">${esc(it)}</td></tr>` : `<tr><td lang="it">${esc(it)}</td><td>${esc(en)}</td></tr>`;
  }).join('');
  return `<div class="card lesson"><h3>Today's lesson</h3><p>${esc(day.intro)}</p><table>${rows}</table></div>`;
}

function showDay() {
  const day = DAYS[current];
  const rec = record(current);
  const mins = minutesFor(day);
  const options = DAYS.map((d, n) => `<option value="${n}"${n === current ? ' selected' : ''}>Day ${n + 1} · ${dateOf(n)}</option>`).join('');
  const notYet = today < state.start ? `<p class="note">Your plan starts on ${state.start}; change it under Method.</p>` : '';
  const cards = TASKS.map(([k, name]) => {
    const status = rec.t[k] || 'pending';
    const states = STATES.map(v => `<option${status === v ? ' selected' : ''}>${v}</option>`).join('');
    const copy = k === 'r' || k === 'l' ? '' : `<button data-copy="${k}">Copy AI prompt</button>`;
    return `<div class="card${status === 'done' ? ' done' : ''}"><h3>${name} · ${mins[k]} min</h3>` +
      `<p>${esc(day[k])}</p><p><small>${helpFor(k, day)}</small></p>` +
      `<div class="row"><select data-task="${k}" aria-label="${name} status">${states}</select>${copy}</div></div>`;
  }).join('');
  app.innerHTML = '<div class="row"><button id="prev" aria-label="Previous day">←</button>' +
    `<select id="pick" aria-label="Day">${options}</select><button id="next" aria-label="Next day">→</button></div>` +
    notYet + `<h2>${esc(day.topic)}</h2><p>Week ${day.week}: ${esc(WEEKS[day.week - 1])} · ${day.m} minutes</p>` +
    lessonCard(day) + cards +
    `<label>Actual minutes <input id="min" type="number" min="0" value="${esc(rec.min)}"></label>` +
    `<p><label for="note">Notes and mistakes</label></p><textarea id="note">${esc(rec.note)}</textarea>`;

  byId('prev').onclick = () => goTo(current - 1);
  byId('next').onclick = () => goTo(current + 1);
  byId('pick').onchange = e => goTo(+e.target.value);
  app.querySelectorAll('[data-task]').forEach(el => {
    el.onchange = () => {
      rec.t[el.dataset.task] = el.value;
      save();
      showDay();
    };
  });
  app.querySelectorAll('[data-copy]').forEach(el => {
    el.onclick = () => navigator.clipboard.writeText(aiPrompt(day, el.dataset.copy))
      .then(() => { el.textContent = 'Copied'; }, () => { el.textContent = 'Copy failed'; });
  });
  byId('min').oninput = e => {
    rec.min = e.target.value;
    save();
  };
  byId('note').oninput = e => {
    rec.note = e.target.value;
    save();
  };
}

function goTo(idx) {
  current = Math.min(LAST, Math.max(0, idx));
  showDay();
}

function showPlan() {
  app.innerHTML = WEEKS.map((title, w) => `<h3>Week ${w + 1}: ${esc(title)}</h3>` +
    DAYS.map((d, n) => [d, n]).filter(([d]) => d.week === w + 1).map(([d, n]) =>
      `<div class="card${isComplete(state.days[n + 1]) ? ' done' : ''}"><b>Day ${n + 1}</b> · ${dateOf(n)} · ` +
      `<a href="#" data-day="${n}">${esc(d.topic)}</a></div>`).join('')).join('');
  app.querySelectorAll('[data-day]').forEach(el => {
    el.onclick = ev => {
      ev.preventDefault();
      current = +el.dataset.day;
      setView('day');
      scrollTo(0, 0);
    };
  });
}

function showResources() {
  const groups = [
    ['Weeks 1–3: start here', [
      RES.lt + ' ' + RES.ltYt + ': 45 short audio lessons. You build every sentence out loud before you hear it, and it leans on what you know from Spanish. Free, also as an app.',
      RES.cbi + ': 40 free audio lessons at A1–A2, from greetings onwards; one a day until week 7. The paid notes are not needed.',
      RES.lucrezia + ' and ' + RES.ime + ': short grammar and pronunciation videos in English.']],
    ['Weeks 4–6: real Italian, slowly', [
      RES.easy + ': street interviews with Italian and English subtitles.',
      RES.pod + ': A2–B1 episodes with free transcripts.',
      RES.lingua + ': short texts with questions (A2 and B1; a few are paid).',
      RES.owi + ': grammar exercises in Italian.']],
    ['Weeks 7–9: Italian for Italians', [
      RES.auto + ': B1 videos about the language and life in Italy.',
      RES.rai + ': Italian radio and podcasts.',
      'Songs: search YouTube for \'canzoni italiane con testo\' and sing along with the lyrics.',
      'Series: Italian shows with Italian subtitles on a streaming service you already have.']],
    ['Every day', [
      'Speaking practice: the Copy AI prompt buttons, in the voice mode of a free AI chat app. No strangers needed.',
      RES.wrEs + ' and ' + RES.wr + ': dictionaries with forums on usage.',
      RES.conj + ': every verb form.',
      RES.forvo + ': how a word is said by native speakers.',
      RES.anki + ': flashcards. Free on computer, Android and in the browser (AnkiWeb); only the iPhone app costs money.',
      RES.tool + ': spelling and grammar check for your writing.']]
  ];
  app.innerHTML = groups.map(([h, items]) => `<div class="card"><h3>${h}</h3>${items.map(i => `<p>${i}</p>`).join('')}</div>`).join('');
}

function showMethod() {
  app.innerHTML = `<div class="card"><h3>Start date</h3><p>Day 1 of your plan. Change it if you start later or take a break;
your ticks and notes stay with their day number.</p><div class="row"><input type="date" id="start" value="${state.start}"
aria-label="Start date"><span id="start-msg">${startMsg()}</span></div></div>
<div class="card"><h3>How a day works</h3><p>Read the lesson first: it gives you the words and the
pattern for the day. Then learn, listen, and spend most of the time making Italian yourself, out loud and in writing.
Speaking and writing take the largest share, and it grows each phase.</p></div>
<div class="card"><h3>Rules</h3><p>Say it before you hear it: answer out loud in Language Transfer and repeat after the
audio. Speak more than the AI does. Repeat every correction from memory and use it again in a new sentence. Make cards
only for what you could not recall. Write Spanish false friends in your notes. Never double a day to catch up.</p></div>
<div class="card"><h3>Checking yourself</h3><p>AI can miss mistakes, especially in pronunciation. Compare your recordings
with the course audio and check single words on Forvo. If someone you know speaks Italian, a short chat now and then is a
bonus, not a requirement.</p></div>
<div class="card"><h3>Review-day score (every 7th day; 1–5 each, put it in Notes)</h3><p>Fluency: how long you keep going. Accuracy: repeated
mistakes. Range: tenses and connectors used. Understanding: what you catch without a transcript.</p></div>
<div class="card"><h3>Backup</h3><p>Progress stays in this browser only. Export it to move it to another device.</p>
<div class="row"><button id="export">Export</button><label>Import <input type="file" id="import" accept=".json"></label></div></div>`;
  byId('start').onchange = e => {
    if (!/^\d{4}-\d\d-\d\d$/.test(e.target.value)) return;
    state.start = e.target.value;
    current = todayIndex();
    save();
    byId('start-msg').textContent = startMsg();
  };
  byId('export').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }));
    a.download = 'italian-progress.json';
    a.click();
  };
  byId('import').onchange = async e => {
    try {
      const data = JSON.parse(await e.target.files[0].text());
      const data2 = normalise(data);
      if (!data2) throw new Error('not a backup');
      state = data2;
      current = todayIndex();
      save();
      alert('Imported');
    } catch {
      alert('Not a valid backup file.');
    }
  };
}

const VIEWS = { day: showDay, plan: showPlan, res: showResources, about: showMethod };

function setView(name) {
  document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  VIEWS[name]();
}

document.querySelectorAll('[data-view]').forEach(b => {
  b.onclick = () => setView(b.dataset.view);
});
showStats();
setView('day');
