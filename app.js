'use strict';
{
const S = window.SITE;
const $ = id => document.getElementById(id);
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const money = n => new Intl.NumberFormat(S.locale, { style: 'currency', currency: S.currency, maximumFractionDigits: 0 }).format(n);
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const clock = m => new Date(2000, 0, 1, 0, m).toLocaleTimeString(S.locale, { hour: 'numeric', minute: '2-digit' }).toLowerCase();
const span = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`;
const isoToday = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const niceDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(S.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* name, skin, shadow, glow, line, bare lip */
const TONES = [
  ['Very fair', '#fbe0d0', '#efc3ae', '#ffffff', '#b98473', '#dfa094'],
  ['Fair', '#f3cbb0', '#e2ab8c', '#fff3e6', '#a86f56', '#cf8b7c'],
  ['Light', '#e6b48f', '#d0956e', '#ffe9d0', '#935c3e', '#bd7766'],
  ['Medium', '#d29a6e', '#b87d52', '#fbd9b0', '#7c4a2c', '#a8634f'],
  ['Tan', '#b67a4e', '#9a6038', '#f3c795', '#653719', '#8f4f3f'],
  ['Brown', '#945c39', '#794626', '#e6b07c', '#4b2610', '#7a4034'],
  ['Deep', '#744329', '#5b301b', '#d49a6c', '#371809', '#683329'],
  ['Very deep', '#57301f', '#412011', '#bd8259', '#260e05', '#54281f']
];
const PANS = { wedding: ['#b4707c', '#ee6a83', '#c2456a'], blacktie: ['#b0712a', '#cf5a4c', '#c70f2c'], party: ['#2f55f0', '#ff4f8c', '#f0468f'], camera: ['#a2633f', '#d9694a', '#b25a4c'] };

/* State. A draft lives in this tab only, so a reload loses nothing. */
const KEY = 'site-draft-v1';
let saved = {};
try { saved = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch {}
const occOf = id => S.occasions.find(o => o.id === id) || S.occasions[0];
const st = { occ: occOf(saved.occ).id, tone: TONES[saved.tone] ? saved.tone : 3, counts: {}, ready: {}, artists: saved.artists === 2 ? 2 : 1, trial: !!saved.trial, form: saved.form || {} };
for (const o of S.occasions) {
  st.ready[o.id] = saved.ready?.[o.id] || o.readyBy;
  st.counts[o.id] = {};
  for (const p of o.people) {
    const n = saved.counts?.[o.id]?.[p.id];
    st.counts[o.id][p.id] = Number.isInteger(n) ? Math.min(p.max, Math.max(p.min, n)) : p.start;
  }
}
const save = () => { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch {} };

/* Works backwards from the ready time. Pure, so it can be tested on its own. */
function buildPlan(o, counts, readyBy, artists, trial) {
  const order = { adult: 0, lead: 1, junior: 2 };   // children last, while they are still tidy
  const queue = [];
  for (const p of [...o.people].sort((a, b) => order[a.id] - order[b.id]))
    for (let i = 1; i <= counts[p.id]; i++) queue.push({ kind: p.id, name: counts[p.id] > 1 ? `${p.one} ${i}` : p.one, mins: p.mins });
  const free = Array(Math.min(artists, Math.max(1, queue.length))).fill(0);
  const rows = queue.map(q => { const a = free.indexOf(Math.min(...free)); const from = free[a]; free[a] += q.mins; return { ...q, from, artist: a + 1 }; });
  const work = Math.max(...free), ready = toMin(readyBy);
  const start = ready - S.spareMinutes - work, arrive = start - S.setupMinutes;
  const people = o.people.reduce((t, p) => t + p.price * counts[p.id], 0);
  const second = artists === 2 ? S.secondArtistFee : 0, trialCost = trial ? o.trial : 0;
  return {
    arrive, ready, total: people + second + trialCost, artists,
    rows: [
      { kind: 'setup', name: 'I arrive and set up', at: arrive, mins: S.setupMinutes },
      ...rows.map(r => ({ ...r, at: start + r.from })),
      { kind: 'spare', name: 'Touch-ups, spare time', at: ready - S.spareMinutes, mins: S.spareMinutes },
      { kind: 'ready', name: 'Everyone ready', at: ready, mins: 0 }
    ]
  };
}
window.buildPlan = buildPlan;

/* Build controls */
const radios = (host, name, prefix) => host.append(...S.occasions.map(o => {
  const l = make('label'), i = make('input');
  Object.assign(i, { type: 'radio', name, value: o.id, id: prefix + o.id });
  i.addEventListener('change', () => setOcc(o.id));
  l.append(i, make('span', o.short)); return l;
}));
radios($('looks'), 'look', 'look-');
radios($('p-occ'), 'occasion', 'occ-');

$('tones').append(...TONES.map((t, n) => {
  const l = make('label'), i = make('input'), s = make('span');
  Object.assign(i, { type: 'radio', name: 'tone', id: 'tone-' + n });
  i.setAttribute('aria-label', t[0]); l.title = t[0];
  s.style.setProperty('--c', t[1]);
  i.addEventListener('change', () => { st.tone = n; paintFace(); save(); });
  l.append(i, s); return l;
}));

$('services').append(...S.occasions.map(o => {
  const li = make('li'), tin = make('div', null, 'tin'), price = make('p', null, 'price'), b = make('a', 'Plan this', 'btn small');
  tin.setAttribute('aria-hidden', 'true');
  tin.append(...PANS[o.id].map(c => { const i = make('i'); i.style.setProperty('--c', c); return i; }));
  const lead = o.people[0], low = Math.min(...o.people.map(p => p.price));
  price.append(money(lead.price), make('small', `${lead.one}, ${span(lead.mins)}`));
  if (o.people.length > 1) price.append(make('small', `Others from ${money(low)}`));
  b.href = '#plan'; b.setAttribute('aria-label', `Plan this: ${o.name}`);
  b.addEventListener('click', () => setOcc(o.id));
  li.append(tin, make('h3', o.name), make('p', o.about), price, b); return li;
}));

/* Drawing */
function paintFace() {
  const [, skin, shade, glow, line, lip] = TONES[st.tone], f = $('face').style;
  for (const [k, v] of Object.entries({ skin, shade, glow, line, lipbare: lip })) f.setProperty('--' + k, v);
  $('tone-' + st.tone).checked = true;
}
function setOcc(id) {
  st.occ = id;
  const o = occOf(id);
  document.body.dataset.look = id;
  $('look-' + id).checked = $('occ-' + id).checked = true;
  for (const k of ['eyes', 'cheeks', 'lips']) $('n-' + k).textContent = o.notes[k];
  $('madeof').textContent = `Eyes: ${o.notes.eyes}. Cheeks: ${o.notes.cheeks}. Lips: ${o.notes.lips}.`;
  setBare(false);
  $('p-ready').value = st.ready[id];
  $('p-trialrow').hidden = !o.trial;
  $('p-trialprice').textContent = o.trial ? money(o.trial) : '';
  drawSteppers(o);
  drawPlan();
}
function setBare(on) {
  document.querySelector('.chart').classList.toggle('isbare', on);
  $('bare').setAttribute('aria-pressed', on);
}
$('bare').addEventListener('click', () => setBare($('bare').getAttribute('aria-pressed') !== 'true'));

function drawSteppers(o) {
  $('p-people').replaceChildren(...o.people.map(p => {
    const row = make('div', null, 'step'), t = make('div'), c = make('div', null, 'count'), out = make('output');
    t.append(make('b', p.one), make('small', `${money(p.price)}, ${span(p.mins)} each`));
    const btn = (label, sign, d) => {
      const b = make('button', sign); b.type = 'button'; b.setAttribute('aria-label', `${label} ${p.one}`);
      b.addEventListener('click', () => { st.counts[o.id][p.id] += d; sync(); drawPlan(); if (b.disabled) (d > 0 ? less : more).focus(); });
      return b;
    };
    const less = btn('One fewer:', '−', -1), more = btn('One more:', '+', 1);
    const sync = () => { const n = st.counts[o.id][p.id]; out.textContent = n; less.disabled = n <= p.min; more.disabled = n >= p.max; };
    sync(); c.append(less, out, more); row.append(t, c); return row;
  }));
}

let plan;
function drawPlan() {
  const o = occOf(st.occ);
  $('p-a' + st.artists).checked = true;
  $('p-trial').checked = st.trial;
  plan = buildPlan(o, st.counts[o.id], st.ready[o.id], st.artists, st.trial && !!o.trial);
  $('r-arrive').textContent = clock(plan.arrive);
  $('r-total').textContent = money(plan.total);

  const early = toMin(S.earliestStart), w = $('r-warn');
  w.hidden = plan.arrive >= early;
  if (!w.hidden) w.textContent = plan.arrive < 0
    ? 'That’s the day before. Check the ready time, or try two artists.'
    : st.artists === 2
    ? `That’s before ${clock(early)}, even with two artists. Move the ready time later, or ask me about a third.`
    : `That’s before ${clock(early)}. With two artists I’d arrive at ${clock(buildPlan(o, st.counts[o.id], st.ready[o.id], 2, false).arrive)}.`;

  const all = plan.ready - plan.arrive;
  $('r-rows').replaceChildren(...plan.rows.map(r => {
    const li = make('li', null, 'k-' + r.kind), n = make('div', r.name), tr = make('div', null, 'track'), i = make('i');
    if (r.artist && plan.artists === 2) n.append(make('small', r.artist === 1 ? 'First artist' : 'Second artist'));
    tr.setAttribute('aria-hidden', 'true');
    if (r.mins) { i.style.left = (r.at - plan.arrive) / all * 100 + '%'; i.style.width = `calc(${r.mins / all * 100}% - 2px)`; }
    else { i.style.right = '0'; i.style.width = '6px'; }
    tr.append(i); li.append(make('time', clock(r.at)), n, tr); return li;
  }));

  $('t-occ').textContent = o.short;
  $('t-lines').replaceChildren(...lines().map(([a, b]) => { const d = make('div'); d.append(make('dt', a), make('dd', b)); return d; }));
  save();
}
function lines() {
  const o = occOf(st.occ), c = st.counts[o.id];
  return [
    ...o.people.filter(p => c[p.id]).map(p => [p.one, String(c[p.id])]),
    ['Artists', String(st.artists)],
    ...(st.trial && o.trial ? [['Trial', 'Yes']] : []),
    ['Artist arrives', clock(plan.arrive)], ['Ready by', clock(plan.ready)], ['Estimate', money(plan.total)]
  ];
}
$('p-ready').addEventListener('input', e => { if (e.target.value) { st.ready[st.occ] = e.target.value; drawPlan(); } });
$('p-trial').addEventListener('change', e => { st.trial = e.target.checked; drawPlan(); });
for (const n of [1, 2]) $('p-a' + n).addEventListener('change', () => { st.artists = n; drawPlan(); });
$('planform').addEventListener('submit', e => e.preventDefault());

/* Enquiry */
const form = $('enq'), fields = ['name', 'email', 'date', 'phone', 'place', 'msg'].map(k => $('e-' + k));
$('e-date').min = isoToday();
for (const f of fields) {
  if (typeof st.form[f.id] === 'string') f.value = st.form[f.id];
  f.addEventListener('input', () => { st.form[f.id] = f.value; if (f.getAttribute('aria-invalid')) check(f); if (f.id === 'e-date') taken(); save(); });
  f.addEventListener('blur', () => { if (f.value) check(f); });
}
function say(f, cls, text) {
  const id = `${f.id}-${cls}`; let m = $(id);
  if (!text) { m?.remove(); }
  else { if (!m) { m = make('span', null, cls); m.id = id; f.after(m); } m.textContent = text; }
  const ids = ['err', 'note'].map(c => `${f.id}-${c}`).filter($);
  ids.length ? f.setAttribute('aria-describedby', ids.join(' ')) : f.removeAttribute('aria-describedby');
}
function check(f) {
  const blank = f.required && !f.value.trim();
  const bad = blank || !f.validity.valid || (f.type === 'email' && f.value && !/^\S+@\S+\.\S{2,}$/.test(f.value.trim()));
  bad ? f.setAttribute('aria-invalid', 'true') : f.removeAttribute('aria-invalid');
  say(f, 'err', bad ? f.dataset.msg || 'Check this answer.' : '');
  return !bad;
}
const taken = () => say($('e-date'), 'note', S.booked.includes($('e-date').value) ? 'This date is already booked. Send it anyway and I’ll suggest someone or another day.' : '');
taken();

function letter() {
  const v = k => $('e-' + k).value.trim(), out = [`${occOf(st.occ).short} makeup enquiry`, '', `Name: ${v('name')}`, `Email: ${v('email')}`];
  if (v('phone')) out.push(`Phone: ${v('phone')}`);
  out.push(`Date: ${niceDate(v('date'))}`);
  if (v('place')) out.push(`Getting ready at: ${v('place')}`);
  out.push('', ...lines().map(([a, b]) => `${a}: ${b}`));
  if (v('msg')) out.push('', v('msg'));
  return out.join('\n');
}
form.addEventListener('submit', async e => {
  e.preventDefault();
  $('e-err').hidden = true;
  const bad = fields.filter(f => !check(f));
  if (bad.length) { bad[0].focus(); return; }
  if ($('e-web').value) return;               // filled in only by bots
  const text = letter(), d = $('done'), first = $('e-name').value.trim().split(/\s+/)[0];
  if (S.formEndpoint) {
    const b = $('e-send'); b.disabled = true; b.textContent = 'Sending…';
    try {
      const r = await fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: $('e-name').value.trim(), email: $('e-email').value.trim(), message: text }), signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(r.status);
    } catch {
      $('e-err').textContent = `Your enquiry didn’t send. Check your connection and try again, or email ${S.email}.`;
      $('e-err').hidden = false; return;
    } finally { b.disabled = false; b.textContent = 'Send enquiry'; }
    d.replaceChildren(make('h3', `Enquiry sent, ${first}`), make('p', `Look for a reply at ${$('e-email').value.trim()}. Nothing is booked until you have a written quote.`));
    form.reset(); st.form = {}; save();
  } else {
    const copy = make('button', 'Copy message', 'btn'), mail = make('a', 'Open in email', 'plain'), edit = make('button', 'Edit', 'link'), row = make('p', null, 'acts');
    copy.type = edit.type = 'button';
    mail.href = `mailto:${S.email}?subject=${encodeURIComponent(`Makeup enquiry, ${niceDate($('e-date').value)}`)}&body=${encodeURIComponent(text)}`;
    copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; } catch { copy.textContent = 'Select the text and copy it'; } });
    edit.addEventListener('click', () => { d.hidden = true; form.hidden = false; $('e-name').focus(); });
    row.append(copy, mail, edit);
    d.replaceChildren(make('h3', 'Your message is ready to send'), make('p', `It hasn’t been sent yet. Copy it, or open it in your email app, and send it to ${S.email}.`), make('pre', text), row);
  }
  form.hidden = true; d.hidden = false; d.focus({ preventScroll: true });
  $('enquire').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
});

/* Business details, photos and reviews */
$('f-area').textContent = S.area;
$('f-email').textContent = $('priv-email').textContent = S.email; $('f-email').href = 'mailto:' + S.email;
$('f-phone').textContent = S.phone; $('f-phone').href = 'tel:' + S.phone.replace(/[^\d+]/g, '');
if (S.instagram.startsWith('https://')) { const a = make('a', 'Instagram'); a.href = S.instagram; $('f-links').append(make('br'), a); }
for (const e of document.querySelectorAll('[data-draft]')) e.hidden = !S.draft;
if (S.photos.length) {
  $('gallery').hidden = false;
  $('slides').append(...S.photos.map(p => { const f = make('figure'), i = make('img'); i.loading = 'lazy'; i.alt = p.alt; i.src = p.src; f.append(i); if (p.caption) f.append(make('figcaption', p.caption)); return f; }));
  const go = d => $('slides').scrollBy({ left: d * $('slides').firstElementChild.offsetWidth, behavior: calm.matches ? 'auto' : 'smooth' });
  $('g-prev').addEventListener('click', () => go(-1)); $('g-next').addEventListener('click', () => go(1));
}
if (S.reviews.length) {
  $('reviews').hidden = false;
  $('quotes').append(...S.reviews.map(r => { const q = make('blockquote', r.quote); q.append(make('cite', r.by)); return q; }));
}
if (!S.draft) {
  const j = make('script'); j.type = 'application/ld+json';
  j.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'BeautySalon', name: S.name, email: S.email, telephone: S.phone, url: location.origin, makesOffer: S.occasions.map(o => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: o.name + ' makeup' } })) });
  document.head.append(j);
}

/* The palette in the kit illustration uses the same pigments as the looks */
{
  const NS = 'http://www.w3.org/2000/svg', all = [...PANS.wedding, ...PANS.blacktie, ...PANS.party, ...PANS.camera];
  all.forEach((c, n) => {
    const x = 110 + (n % 4) * 93, y = 216 + Math.floor(n / 4) * 68;
    for (const [w, fill, op] of [[84, c, 1], [84, '#fff', .16]]) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', op === 1 ? `M${x + 6} ${y}h72a6 6 0 0 1 6 6v46a6 6 0 0 1-6 6h-72a6 6 0 0 1-6-6v-46a6 6 0 0 1 6-6Z` : `M${x + 6} ${y}h40l-34 58h-6a6 6 0 0 1-6-6v-46a6 6 0 0 1 6-6Z`);
      p.setAttribute('fill', fill); p.setAttribute('opacity', op); $('pans').append(p);
    }
  });
}

$('openpriv').addEventListener('click', () => $('priv').showModal());
$('closepriv').addEventListener('click', () => $('priv').close());
$('priv').addEventListener('click', e => { if (e.target === $('priv')) $('priv').close(); });

paintFace();
setOcc(st.occ);
}
