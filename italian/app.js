/** app.js - the Italian study planner: day view, plan list, resources and method; progress kept in localStorage */
import { DAYS, WEEKS } from './data.js';

const STORAGE_KEY = 'it64';
const LAST = DAYS.length - 1;
// [key, name, minutes on a normal day, minutes on an assessment day]
const TASKS = [['s', 'Speaking', 40, 60], ['w', 'Writing', 25, 45], ['g', 'Grammar', 30, 45],
  ['l', 'Listening', 40, 80], ['r', 'Review', 15, 30]];
const STATES = ['pending', 'done', 'skipped'];

const app = document.getElementById('app');
const byId = id => document.getElementById(id);
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const link = (name, url) => `<a href="${url}" target="_blank" rel="noopener">${name}</a>`;
const ytSearch = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

const RES = {
  pod: link('Podcast Italiano Principiante', 'https://www.podcastitaliano.com/podcast/principiante'),
  podm: link('Podcast Italiano', 'https://www.podcastitaliano.com'),
  easy: link('Easy Italian (YouTube)', 'https://www.youtube.com/@EasyItalian'),
  rai: link('RaiPlay Sound', 'https://www.raiplaysound.it'),
  oic: link('Online Italian Club', 'https://onlineitalianclub.com'),
  owi: link('One World Italiano', 'https://www.oneworlditaliano.com'),
  conj: link('Reverso conjugator', 'https://conjugator.reverso.net/conjugation-italian.html'),
  wr: link('WordReference', 'https://www.wordreference.com/iten/'),
  forvo: link('Forvo pronunciation', 'https://forvo.com/languages/it/'),
  anki: link('Anki', 'https://apps.ankiweb.net'),
  lt: link('LanguageTool', 'https://languagetool.org'),
  italki: link('italki tutors', 'https://www.italki.com'),
  tandem: link('Tandem exchange', 'https://tandem.net')
};

let state = {};
try {
  state = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
} catch {
  state = {};
}

const now = new Date();
const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
let current = today > DAYS[LAST].date ? LAST : Math.max(0, DAYS.findIndex(d => d.date === today));

/** The saved record for a date, created on first use. */
const record = date => state[date] || (state[date] = { t: {}, min: '', note: '' });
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
  const recs = Object.values(state);
  const full = recs.filter(isComplete).length;
  const hours = recs.reduce((sum, r) => sum + (+r.min || 0), 0) / 60;
  byId('bar').value = full;
  byId('stats').textContent = `${full}/${DAYS.length} days complete · ${hours.toFixed(1)} h logged`;
}

/** The CEFR level the AI partner should speak at: it rises with the plan. */
const levelOf = day => (day.week <= 2 ? 'A1' : day.week <= 5 ? 'A2' : 'B1');

/** Links that help with one task of a day. */
function helpFor(key, day, idx) {
  if (key === 'l') return (idx < 28 ? RES.pod : RES.podm) + ' · ' + RES.easy + (idx > 41 ? ' · ' + RES.rai : '');
  if (key === 'g') {
    return link('Videos on this topic', ytSearch('grammatica italiana ' + day.g.split(/[;.]/)[0])) +
      ' · ' + RES.oic + ' · ' + RES.owi + ' · ' + RES.conj;
  }
  if (key === 'w') return RES.lt + ' · ' + RES.wr;
  if (key === 'r') return RES.anki + ' · ' + RES.forvo;
  return RES.italki + ' · ' + RES.tandem;
}

/** The prompt copied for an AI partner: speaking practice or written correction. */
function aiPrompt(day, key) {
  if (key === 's') {
    return `Be my Italian speaking partner at ${levelOf(day)} level. Task: ${day.s} Speak only simple Italian, ` +
      'ask one question at a time, let me do most of the talking, and correct my errors after I finish each thought.';
  }
  return `Correct my Italian (I am working at ${levelOf(day)} level). Task: ${day.w} List each error, give the fix ` +
    'and a one-line reason, mark anything shaped by Spanish, then ask me to rewrite. My text:\n';
}

function showDay() {
  const day = DAYS[current];
  const rec = record(day.date);
  const big = day.m > 200;
  const options = DAYS.map((d, n) => `<option value="${n}"${n === current ? ' selected' : ''}>Day ${n + 1} · ${d.date}</option>`).join('');
  const cards = TASKS.map(([k, name, normal, long]) => {
    const status = rec.t[k] || 'pending';
    const states = STATES.map(v => `<option${status === v ? ' selected' : ''}>${v}</option>`).join('');
    const copy = k === 's' || k === 'w' ? `<button data-copy="${k}">Copy AI prompt</button>` : '';
    return `<div class="card${status === 'done' ? ' done' : ''}"><h3>${name} · ${big ? long : normal} min</h3>` +
      `<p>${esc(day[k])}</p><p><small>${helpFor(k, day, current)}</small></p>` +
      `<div class="row"><select data-task="${k}" aria-label="${name} status">${states}</select>${copy}</div></div>`;
  }).join('');
  app.innerHTML = '<div class="row"><button id="prev" aria-label="Previous day">←</button>' +
    `<select id="pick" aria-label="Day">${options}</select><button id="next" aria-label="Next day">→</button></div>` +
    `<h2>${esc(day.topic)}</h2><p>Week ${day.week}: ${esc(WEEKS[day.week - 1])} · ${day.m} minutes</p>` + cards +
    `<label>Actual minutes <input id="min" type="number" min="0" value="${esc(rec.min)}"></label>` +
    `<p><label for="note">Notes / errors</label></p><textarea id="note">${esc(rec.note)}</textarea>`;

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
  app.innerHTML = DAYS.map((d, n) =>
    `<div class="card${isComplete(state[d.date]) ? ' done' : ''}"><b>Day ${n + 1}</b> · ${d.date} · ` +
    `<a href="#" data-day="${n}">${esc(d.topic)}</a></div>`).join('');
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
  const groups = [['Listen', [RES.pod, RES.podm, RES.easy, RES.rai]], ['Grammar', [RES.oic, RES.owi, RES.conj]],
    ['Words and writing', [RES.wr, RES.forvo, RES.anki, RES.lt]], ['Speak with people', [RES.italki, RES.tandem]]];
  app.innerHTML = groups.map(([h, links]) => `<div class="card"><h3>${h}</h3>${links.join('<br>')}</div>`).join('');
}

function showMethod() {
  app.innerHTML = `<div class="card"><h3>Rules</h3><p>Speak more than your partner. Repeat every correction from memory
and reuse it in a new sentence. Make Anki cards only for what you failed to retrieve. Log Spanish false friends separately.
Never double a day to catch up.</p></div>
<div class="card"><h3>Human check</h3><p>Book a tutor once a week, ideally Saturday. AI can miss errors, especially in
pronunciation.</p></div>
<div class="card"><h3>Saturday score (1–5 each, put it in Notes)</h3><p>Fluency: how long you keep going. Accuracy: repeat
errors. Range: tenses and connectors used. Comprehension: main points caught without transcript.</p></div>
<div class="card"><h3>Backup</h3><p>Progress stays in this browser only. Export it to move it to another device.</p>
<div class="row"><button id="export">Export</button><label>Import <input type="file" id="import" accept=".json"></label></div></div>`;
  byId('export').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state)], { type: 'application/json' }));
    a.download = 'italian-progress.json';
    a.click();
  };
  byId('import').onchange = async e => {
    try {
      const data = JSON.parse(await e.target.files[0].text());
      if (!data || typeof data !== 'object' || !Object.values(data).every(x => x && typeof x.t === 'object')) {
        throw new Error('not a backup');
      }
      state = data;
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
