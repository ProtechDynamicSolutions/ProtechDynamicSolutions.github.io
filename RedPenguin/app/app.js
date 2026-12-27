/* Red Penguin tools demo. One set of jobs, one kit list, every screen reads from it.
   Saves to this browser only. No server. */
'use strict';

/* ---------- small helpers ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = n => Number(n).toLocaleString('en-IE');
const eur = n => '€' + Number(n).toLocaleString('en-IE', Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fd = s => { const d = fromIso(s); return `${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`; };
const fdy = s => fd(s) + ' ' + s.slice(0, 4);
const rel = s => { const n = daysBetween(TODAY, s); return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : fd(s); };
const relm = s => { const r = rel(s); return r === fd(s) ? 'on ' + r : r.toLowerCase(); };
const stamp = () => TODAY + ' ' + new Date().toTimeString().slice(0, 5);
const fst = s => s ? fd(s.slice(0, 10)) + ', ' + s.slice(11, 16) : '';
const mins = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const plural = (n, w) => `${num(n)} ${w}${n === 1 ? '' : 's'}`;
const sum = a => a.reduce((x, y) => x + y, 0);
const max0 = n => Math.max(0, n);

const ICONS = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bag: '<path d="M5 8h14l1 13H4z"/><path d="M8 8V7a4 4 0 0 1 8 0v1"/>',
  box: '<path d="M12 3l9 5v8l-9 5-9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  crew: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4.5a4 4 0 0 1 0 7M18 15.5c2.500.8 4 2.700 4 5.500"/>',
  qr: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3zM21 14v7h-7M17.500 21v-1"/>',
  sheet: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
  hand: '<path d="M4 4h16v13H4z"/><path d="M8 21l4-4 4 4M8 9l3 3 5-5"/>',
  safe: '<path d="M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
  copy: '<path d="M4 9a8 8 0 0 1 14-3l2 2M20 3v5h-5M20 15a8 8 0 0 1-14 3l-2-2M4 21v-5h5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M5 9l7 7 7-7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', tick: '<path d="M4 12.500l5.500 5.500L20 7"/>',
  cam: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="13.500" r="3.800"/>',
  warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>',
  tel: '<path d="M5 3h4l2 5-2.500 2a12 12 0 0 0 5.500 5.500l2-2.500 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  pin: '<path d="M12 22c5-6 7-9 7-12a7 7 0 0 0-14 0c0 3 2 6 7 12z"/><circle cx="12" cy="10" r="2.500"/>',
  print: '<path d="M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z"/>', link: '<path d="M10 14a4.500 4.500 0 0 0 6.500 0l3-3a4.600 4.600 0 0 0-6.500-6.500L11.500 6M14 10a4.500 4.500 0 0 0-6.500 0l-3 3a4.600 4.600 0 0 0 6.500 6.500l1.500-1.500"/>',
  van: '<path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="6.500" cy="18" r="2"/><circle cx="17.500" cy="18" r="2"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', file: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
};
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

/* ---------- state ---------- */
const KEY = 'rp-tools-v3';
let S, saveBroke = false;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch { }
if (!S || S.v !== 3 || Math.abs(daysBetween(S.made, TODAY)) > 0) S = seed();   // a new day gets a fresh set of dates
const U = { portal: null, rep: null, wk: null, cat: 'All', tight: false, layers: { seats: 1, power: 1, exits: 1 }, sheet: null, err: '' };
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); saveBroke = false; }
  catch { if (!saveBroke) toast('This phone is out of space for the demo. New photos will not be kept after you close it.', true); saveBroke = true; }
}
const R = { get S() { return S; }, U };
const getP = p => p.split('.').reduce((o, k) => o == null ? o : o[k], R);
const setP = (p, v) => { const k = p.split('.'), last = k.pop(); let o = R; for (const x of k) { if (o[x] == null) o[x] = {}; o = o[x]; } o[last] = v; };

const job = id => S.jobs.find(j => j.id === id);
const hire = id => S.hires.find(h => h.id === id);
const mate = id => S.crew.find(c => c.id === id);

/* ---------- kit: what is out, on any date ---------- */
function holds(id, day, skip) {
  const out = [];
  for (const j of S.jobs) if (j.id !== skip && j.kit[id] && day >= j.date && day <= j.to) out.push({ n: j.kit[id], t: j.name, s: j.venue, href: '#/job/' + j.id });
  for (const h of S.hires) {
    if (h.id === skip || h.st === 'back' || h.st === 'no' || !h.kit[id]) continue;
    const end = h.st === 'out' && h.to < TODAY ? TODAY : h.to;               // overdue kit still counts as out
    const n = h.st === 'out' && h.co ? (h.co.n[id] || 0) : h.kit[id];
    if (n && day >= h.from && day <= end) out.push({ n, t: h.cust.org, s: 'Dry hire ' + h.id, href: '#/hire/' + h.id });
  }
  return out;
}
const freeOn = (id, day, skip) => ITEM[id].qty - sum(holds(id, day, skip).map(x => x.n));
function freeRange(id, from, to, skip) { let m = Infinity; for (let d = from; d <= to; d = addDays(d, 1)) m = Math.min(m, freeOn(id, d, skip)); return m; }
function shorts(days = 14) {
  const out = [];
  for (const s of STOCK) for (let i = 0; i < days; i++) { const f = freeOn(s.id, D(i)); if (f < 0) out.push({ id: s.id, day: D(i), n: -f }); }
  return out;
}
const weight = kit => Math.round(sum(Object.entries(kit).map(([k, n]) => ITEM[k].kg * n)));
const vanFor = kg => kg === 0 ? '' : kg <= 150 ? 'Fits in a car or a small van' : kg <= 700 ? 'Bring a van and a second pair of hands' : kg <= 1200 ? 'Bring a long van and two helpers' : 'Too much for one van. Ask us about delivery';
const lateHire = h => h.st === 'out' && h.to < TODAY;

/* ---------- crew: hours, clashes and rest ---------- */
function shifts(who, skip) {
  const out = [];
  for (const j of S.jobs) j.crew.forEach((s, i) => {
    if (s.who !== who || s.st === 'no' || skip === j.id + i) return;
    const a = daysBetween('2020-01-01', j.date) * 1440 + mins(s.call); let b = a - mins(s.call) + mins(s.finish); if (b <= a) b += 1440;
    out.push({ j, s, i, a, b, h: (b - a) / 60 });
  });
  return out.sort((x, y) => x.a - y.a);
}
const weekOf = s => { const d = fromIso(s); return addDays(s, -((d.getDay() + 6) % 7)); };
const hoursIn = (who, mon, skip) => sum(shifts(who, skip).filter(x => x.j.date >= mon && x.j.date <= addDays(mon, 6)).map(x => x.h));
const hr = n => (Math.round(n * 2) / 2) + ' h';
function fit(who, j, i) {
  const s = j.crew[i], c = mate(who), a = daysBetween('2020-01-01', j.date) * 1440 + mins(s.call); let b = a - mins(s.call) + mins(s.finish); if (b <= a) b += 1440;
  const stop = [], warn = [];
  if (!c.skills.includes(s.role)) stop.push('Not down as a ' + s.role.toLowerCase());
  if (c.off.includes(j.date)) stop.push('Off that day');
  for (const x of shifts(who, j.id + i)) {
    if (x.a < b && a < x.b) stop.push(x.j.id === j.id ? 'Already on this job at that time' : 'On ' + x.j.name + ' at that time');
    else { const gap = (x.b <= a ? a - x.b : x.a - b) / 60; if (gap < 11) warn.push(`Only ${hr(gap)} rest ${x.b <= a ? 'after' : 'before'} ${x.j.name}`); }
  }
  const wk = hoursIn(who, weekOf(j.date), j.id + i) + (b - a) / 60;
  if (wk > 48) warn.push(`Would be ${hr(wk)} that week`);
  return { c, stop: [...new Set(stop)], warn, wk };
}
const gaps = j => j.crew.filter(s => !s.who || s.st === 'no').length;

/* ---------- job checks ---------- */
const handDone = j => CHECKS.filter(([k]) => ['ok', 'na'].includes(j.hand.c[k]?.v)).length;
const handSigned = j => !!j.hand.at;
const patDue = id => S.pat?.[id] ? addDays(S.pat[id], 365) : D(PAT[id][1]);
const elKit = j => STOCK.filter(s => s.el && j.kit[s.id]);
const patBad = j => elKit(j).filter(s => patDue(s.id) < j.date);
function todo() {
  const t = [];
  for (const h of S.hires.filter(lateHire)) t.push({ i: 'clock', c: 'r', b: `${h.cust.org} is ${plural(daysBetween(h.to, TODAY), 'day')} late back`, s: `Hire ${h.id}. ${plural(sum(Object.values(h.co.n)), 'item')} still out`, href: '#/hire/' + h.id });
  const sh = {}; for (const x of shorts()) (sh[x.id] = sh[x.id] || []).push(x);
  for (const [id, l] of Object.entries(sh)) t.push({ i: 'warn', c: 'r', b: `Short ${plural(Math.max(...l.map(x => x.n)), ITEM[id].n.toLowerCase())} on ${fd(l[0].day)}`, s: holds(id, l[0].day).map(x => x.t).join(' and ') + ' both need them', href: '#/kit/' + id + '/' + l[0].day });
  for (const h of S.hires.filter(h => h.st === 'new')) t.push({ i: 'bag', b: 'New hire request from ' + h.cust.org, s: `${fd(h.from)} to ${fd(h.to)}. ${plural(sum(Object.values(h.kit)), 'item')}`, href: '#/hire/' + h.id });
  for (const j of S.jobs) {
    const d = daysBetween(TODAY, j.date); if (d < 0 || d > 7) continue;
    if (d === 0 && !handSigned(j)) t.push({ i: 'hand', b: 'Handover not signed for ' + j.name, s: `${handDone(j)} of ${CHECKS.length} checks done`, href: `#/job/${j.id}/handover` });
    if (gaps(j)) t.push({ i: 'crew', b: `${j.name} needs ${gaps(j) === 1 ? 'one more' : gaps(j) + ' more'}`, s: `${fd(j.date)}. ${j.crew.filter(s => !s.who || s.st === 'no').map(s => s.role).join(', ')}`, href: `#/job/${j.id}/crew` });
    if (!j.pack.sent) t.push({ i: 'safe', b: 'Safety pack not sent for ' + j.name, s: `${fd(j.date)}. ${j.venue}`, href: `#/job/${j.id}/safety` });
  }
  return t;
}

/* ---------- shared bits of page ---------- */
const ST = { new: ['New request', 'r'], ready: ['Ready to collect', 'p'], out: ['Out', 'k'], back: ['Back', 'g'], no: ['Turned down', ''] };
const hchip = h => lateHire(h) ? '<span class="chip r">Late back</span>' : `<span class="chip ${ST[h.st][1]}">${ST[h.st][0]}</span>`;
const dateBox = s => { const d = fromIso(s); return `<span class="date"><b>${d.getDate()}</b><small>${MON[d.getMonth()]}</small></span>`; };
const act = (name, data = {}, html = '', cls = 'btn b1', extra = '') => `<button type="button" class="${cls}" data-act="${name}" ${Object.entries(data).map(([k, v]) => `data-${k}="${esc(v)}"`).join(' ')} ${extra}>${html}</button>`;
const step = (path, val, max, label, min = 0) => `<span class="st" role="group" aria-label="${esc(label)}">${act('st', { p: path, d: -1, m: max, n: min }, ic('minus'), '', `aria-label="Less" ${val <= min ? 'disabled' : ''}`)}<input inputmode="numeric" data-num="${path}" data-m="${max}" data-n="${min}" value="${val}" aria-label="${esc(label)}">${act('st', { p: path, d: 1, m: max, n: min }, ic('plus'), '', `aria-label="More" ${val >= max ? 'disabled' : ''}`)}</span>`;
const inp = (path, label, o = {}) => `<label class="f">${label}<input data-bind="${path}" type="${o.t || 'text'}" value="${esc(getP(path) ?? '')}" ${o.a || ''} ${o.re ? 'data-re="1"' : ''} placeholder="${esc(o.ph || '')}"></label>`;
const sig = path => `<div class="sigw">${act('sigClear', { p: path }, 'Clear', 'b4 btn')}<canvas class="sig" data-sig="${path}" role="img" aria-label="Sign here with your finger or mouse"></canvas></div>`;
const exImg = t => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#d8cfd0"/><g fill="none" stroke="#7b6f71" stroke-width="5" stroke-linejoin="round"><path d="M100 38l46 25v44l-46 25-46-25V63z"/><path d="M54 63l46 25 46-25M100 88v44"/></g><text x="100" y="162" font-family="Arial" font-size="17" font-weight="700" text-anchor="middle" fill="#3b3234">${esc(t)}</text><text x="100" y="182" font-family="Arial" font-size="14" text-anchor="middle" fill="#665d5f">Example photo</text></svg>`);
const pic = p => p.startsWith('ex:') ? exImg(p.slice(3)) : p;
function photos(path, label, lock) {
  const l = getP(path) || [];
  if (lock) return l.length ? `<div class="phs">${l.map(p => `<figure><img src="${esc(pic(p))}" alt="${esc(label)}"></figure>`).join('')}</div>` : '';
  if (!l.length) return `<div class="row" style="margin-top:10px;gap:14px">${act('phAdd', { p: path }, ic('cam') + 'Add photo', 'btn b2', 'style="min-height:44px;padding:8px 16px"')}${act('phEx', { p: path, t: label }, 'Use an example', 'btn b4 sm')}</div>`;
  return `<div class="phs">${l.map((p, i) => `<figure><img src="${esc(pic(p))}" alt="${esc(label)}">${act('phDel', { p: path, i }, ic('x'), 'x', 'aria-label="Remove photo"')}</figure>`).join('')}${act('phAdd', { p: path }, ic('cam') + 'Add photo', 'addp')}</div>`;
}
const kitLines = kit => STOCK.filter(s => kit[s.id]);
const errBox = () => U.err ? `<div class="note w" role="alert" id="err" style="margin-top:16px">${esc(U.err)}</div>` : '';
const fail = m => { U.err = m; render(); $('#err')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
const link = h => location.href.split('#')[0] + h;

/* ---------- home ---------- */
const TOOLS = [
  ['bag', 'Dry hire portal', 'What the customer sees', '#/c/hire'],
  ['qr', 'Check out and return', 'Scan, photos and charges', '#/hires'],
  ['sheet', 'Event job sheet', 'One screen for the crew', '#/job/J1'],
  ['hand', 'Stage handover cert', 'Checks, photos, signature', '#/job/J1/handover'],
  ['safe', 'Venue safety pack', 'Four documents, one link', '#/job/J3/safety'],
  ['copy', 'Repeat event planner', 'Start from last year', '#/repeat'],
  ['crew', 'Crew scheduler', 'Gaps, hours and call times', '#/crew'],
  ['cal', 'Kit diary', 'What is free on any day', '#/kit'],
  ['box', 'QR labels', 'Print them for the store', '#/labels']
];
function vHome() {
  const j = S.jobs.filter(j => j.date <= TODAY && j.to >= TODAY)[0] || S.jobs.filter(j => j.date > TODAY).sort((a, b) => a.date < b.date ? -1 : 1)[0];
  const now = new Date().toTimeString().slice(0, 5), t = todo();
  const nx = (j.date === TODAY && j.times.find(x => x[0] > now)) || j.times[0];
  return `<a class="now" href="#/job/${j.id}"><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="none" stroke="#d2202f" stroke-width="4"/></svg>
    <span class="chip r">${rel(j.date)}</span><p class="big">${esc(j.name)}</p><p>${esc(j.venue)}</p>
    <div class="nx"><div><b class="num">${nx[0]}</b><span>${esc(nx[1])}</span></div><div><b class="num">${j.crew.filter(s => s.who).length}</b><span>on the crew</span></div><div><b class="num">${num(j.guests)}</b><span>guests</span></div></div></a>
  <div class="two" style="margin-top:6px"><div>
    <div class="hd"><h2>Needs you</h2><span class="chip">${t.length}</span></div>
    <div class="card">${t.length ? t.map(x => `<a class="li" href="${x.href}"><span class="ic ${x.c || ''}">${ic(x.i)}</span><span class="g"><b>${esc(x.b)}</b><span class="s">${esc(x.s)}</span></span>${ic('next')}</a>`).join('') : '<p>Nothing waiting. Every job in the next week is crewed, signed and sent.</p>'}</div>
  </div><div>
    <div class="hd"><h2>All the tools</h2></div>
    <div class="tools" style="grid-template-columns:repeat(2,minmax(0,1fr))">${TOOLS.map(([i, a, b, h]) => `<a href="${h}"><span class="ic">${ic(i)}</span><span><b>${a}</b><span class="s">${b}</span></span></a>`).join('')}</div>
  </div></div>
  <footer>This is a demo. The names, prices, weights and dates are made up, and it saves on this device only.<br><a href="../overview/">See the presentation</a> &nbsp; ${act('reset', {}, 'Start the demo again', '')}<br><a href="https://peterjduggan.com" target="_blank" rel="noopener">Demo by Peter J Duggan Productions</a></footer>`;
}

/* ---------- jobs ---------- */
function vJobs() {
  const l = [...S.jobs].sort((a, b) => a.date < b.date ? -1 : 1);
  return `<h1>Jobs</h1><p class="lead">Everything coming up. Open one for its job sheet, kit, crew, handover and safety pack.</p>
  <div class="card" style="margin-top:20px">${l.map(j => { const g = gaps(j); return `<a class="li" href="#/job/${j.id}">${dateBox(j.date)}<span class="g"><b>${esc(j.name)}</b><span class="s">${esc(j.venue)}</span><span class="wrap" style="margin-top:7px">${j.date === TODAY ? '<span class="chip r">Today</span>' : ''}<span class="chip ${g ? 'w' : 'g'}">${g ? g + ' crew needed' : 'Crewed'}</span>${j.pack.ack ? '<span class="chip g">Pack received</span>' : j.pack.sent ? '<span class="chip">Pack sent</span>' : ''}</span></span>${ic('next')}</a>`; }).join('')}</div>
  <div class="hd"><h2>Done it before?</h2></div><a class="card li" href="#/repeat"><span class="ic r">${ic('copy')}</span><span class="g"><b>Repeat an event</b><span class="s">Copy last year's kit list, crew and notes to a new date</span></span>${ic('next')}</a>`;
}
function jobHead(j, tab) {
  const t = [['', 'Job sheet'], ['kit', 'Kit'], ['crew', 'Crew'], ['handover', 'Handover'], ['safety', 'Safety pack']];
  return `<a class="bkd" href="#/jobs">${ic('back')}All jobs</a><h1>${esc(j.name)}</h1><p class="lead">${fdy(j.date)}${j.to > j.date && j.id !== 'J1' ? ' to ' + fd(j.to) : ''}. ${esc(j.venue)}</p>
  <nav class="seg np" aria-label="Job">${t.map(([k, n]) => `<a href="#/job/${j.id}${k ? '/' + k : ''}" class="${tab === k ? 'on' : ''}" ${tab === k ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav>`;
}
function vSheet(j) {
  const now = new Date().toTimeString().slice(0, 5), L = U.layers;
  const past = t => j.date < TODAY || (j.date === TODAY && t <= now && mins(t) >= mins(j.times[0][0]));
  const crewed = j.crew.filter(s => s.who && s.st !== 'no').sort((a, b) => a.call < b.call ? -1 : 1);
  const pickT = re => j.times.find(t => re.test(t[1])), key = [['Load in', pickT(/^load in/i)], ['Sound check', pickT(/sound check/i)], ['Doors', pickT(/doors|gates/i)], ['Finish', pickT(/finish/i)]].filter(x => x[1]);
  const tel = c => 'tel:' + c.phone.replace(/\s/g, '');
  const glance = `<section class="gl smonly"><div class="gt">${key.map(([n, t]) => `<div><b class="num">${t[0]}</b><span>${n}</span></div>`).join('')}</div>
    <div class="ga"><a href="https://www.google.com/maps/search/?api=1&query=Cork" target="_blank" rel="noopener">${ic('pin')}Directions</a><a href="${tel(j.contacts[0])}">${ic('tel')}Client</a><a href="${tel(j.contacts[1])}">${ic('tel')}Venue</a></div>
    <div class="gb"><button type="button" data-act="planBig" data-j="${j.id}" aria-label="Open the floor plan">${plan(j, { seats: 1 })}</button><ul>${crewed.map(s => `<li><span>${esc(mate(s.who).n)}</span><b class="num">${s.call}</b></li>`).join('')}${gaps(j) ? `<li style="color:var(--red-d)"><span>Still needed</span><b class="num">${gaps(j)}</b></li>` : ''}</ul></div></section>`;
  return jobHead(j, '') + glance + `<div class="two"><div class="stack">
    <section class="card"><h2>Times</h2><ul class="tm" style="margin-top:10px">${j.times.map(t => `<li class="${past(t[0]) ? 'past' : ''}"><b>${t[0]}</b><i></i><div>${esc(t[1])}${t[2] ? `<span>${esc(t[2])}</span>` : ''}</div></li>`).join('')}</ul></section>
    <section><div class="hd"><h2>Floor plan</h2>${act('planBig', { j: j.id }, 'Make it bigger', 'btn b4')}</div>
      <div class="plan">${plan(j, L)}</div>
      <div class="pick" style="margin-top:10px">${[['seats', j.plan === 'outdoor' ? 'Standing area' : 'Seating'], ['power', 'Power'], ['exits', 'Exits']].map(([k, n]) => act('layer', { k }, n, L[k] ? 'on' : '', `aria-pressed="${!!L[k]}"`)).join('')}</div>
    </section></div><div class="stack">
    <section class="card"><h2>Getting there</h2><p style="margin-top:10px"><b>${esc(j.venue)}</b><br>${j.addr.map(esc).join('<br>')}</p><div class="wrap" style="margin-top:14px"><a class="btn b2" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=Cork">${ic('pin')}Directions</a></div></section>
    <section class="card"><h2 style="margin-bottom:14px">Contacts</h2>${j.contacts.map(c => `<div class="li"><span class="g"><b>${esc(c.name)}</b><span class="s">${esc(c.role)}</span></span><a class="btn b2" href="tel:${c.phone.replace(/\s/g, '')}" aria-label="Ring the ${esc(c.role.toLowerCase())}">${ic('tel')}Ring</a></div>`).join('')}</section>
    <section class="card"><h2 style="margin-bottom:14px">Know before you go</h2><ul>${j.notes.map(n => `<li class="li"><span class="g">${esc(n)}</span></li>`).join('')}</ul></section>
    <section class="card"><h2 style="margin-bottom:14px">Crew</h2>${crewed.map(s => `<div class="li"><span class="g"><b>${esc(mate(s.who).n)}</b><span class="s">${esc(s.role)}</span></span><span class="num"><b>${s.call}</b><span class="s">to ${s.finish}</span></span></div>`).join('') || '<p>Nobody booked yet.</p>'}${gaps(j) ? `<a class="btn b2 wide" style="margin-top:14px" href="#/job/${j.id}/crew">Fill ${plural(gaps(j), 'gap')}</a>` : ''}</section>
    <section class="card"><h2 style="margin-bottom:14px">On the van</h2><dl class="kv">${kitLines(j.kit).map(s => `<dt>${esc(s.n)}</dt><dd class="num">${num(j.kit[s.id])}</dd>`).join('')}</dl><p class="mute sm" style="margin-top:14px">About ${num(weight(j.kit))} kg in total.</p></section>
  </div></div>`;
}
function vJobKit(j) {
  const idx = S.jobs.indexOf(j);
  return jobHead(j, 'kit') + `<p class="note" style="margin-bottom:16px">Change a number here and the job sheet, floor plan, kit diary and risk assessment all follow.</p>
  <div class="three">${CATS.map(c => `<section class="card"><h2 style="margin-bottom:12px">${c}</h2>${STOCK.filter(s => s.cat === c).map(s => { const n = j.kit[s.id] || 0, f = freeRange(s.id, j.date, j.to, j.id); return `<div class="li"><span class="g"><b>${esc(s.n)}</b><span class="s" ${n > f ? 'style="color:var(--red-d);font-weight:700"' : ''}>${n > f ? `Short ${num(n - f)}. ` : ''}${num(max0(f))} free that day</span></span>${step(`S.jobs.${idx}.kit.${s.id}`, n, s.qty, s.n)}</div>`; }).join('')}</section>`).join('')}</div>`;
}

/* floor plan drawn from the kit list */
function stageDim(n) { if (!n) return null; let best = [1, n]; for (let c = 1; c <= n; c++) if (n % c === 0) { const r = n / c, w = c * 2.4, d = r * 1.2, s = Math.abs(w / d - 1.5); if (s < Math.abs(best[0] * 2.4 / (best[1] * 1.2) - 1.5)) best = [c, r]; } return { c: best[0], r: best[1], w: best[0] * 2.4, d: best[1] * 1.2 }; }
function plan(j, L) {
  const st = stageDim(j.kit.DECK || 0) || { c: 0, r: 0, w: 0, d: 0 }, out = j.plan === 'outdoor', g = j.guests;
  const W = Math.max(st.w + 9, out ? 44 : g <= 200 ? 17 : 27), k = 700 / W, X = m => (m * k).toFixed(1), cx = W / 2, top = out ? 4 : 2.2, front = top + st.d;
  let o = '', H;
  const T = (x, y, t, s = 17, c = '#141012', a = 'middle', w = 600) => `<text x="${X(x)}" y="${X(y)}" font-size="${s}" font-weight="${w}" fill="${c}" text-anchor="${a}">${t}</text>`;
  let seats = '';
  if (j.plan === 'banquet') {
    const n = Math.ceil(g / 10), sp = 2.75, cols = Math.floor((W - 2) / sp), x0 = (W - (cols - 1) * sp) / 2; let y = front + 5.6, i = 0;
    while (i < n) { for (let c = 0; c < cols && i < n; c++, i++) { const x = x0 + c * sp; let ch = ''; for (let a = 0; a < 10; a++) { const t = a * Math.PI / 5; ch += `<circle cx="${X(x + Math.cos(t) * 1.05)}" cy="${X(y + Math.sin(t) * 1.05)}" r="${X(.2)}"/>`; } seats += `<g fill="#cdbfc0">${ch}</g><circle cx="${X(x)}" cy="${X(y)}" r="${X(.76)}" fill="#fff" stroke="#8d8284" stroke-width="1.6"/>`; } y += sp; }
    H = y + 1.6;
    o += `<rect x="${X(cx - 4)}" y="${X(front + .8)}" width="${X(8)}" height="${X(2.9)}" fill="#f8ebe8" stroke="#d2202f" stroke-dasharray="6 5"/>${T(cx, front + 2.5, 'Dance floor')}`;
  } else if (j.plan === 'theatre') {
    const n = j.kit.CHR || g, per = Math.min(Math.floor((W - 4) / .56), Math.max(10, Math.ceil(n / 8))), rows = Math.ceil(n / per), y0 = front + 2.6; let p = '';
    for (let i = 0; i < n; i++) { const r = Math.floor(i / per), c = i % per, half = per / 2, x = cx + (c - (per - 1) / 2) * .56 + (c < half ? -.75 : .75); p += `M${X(x - .19)} ${X(y0 + r * .95)}h${X(.38)}v${X(.42)}h-${X(.38)}z`; }
    seats = `<path d="${p}" fill="#a3989a"/>`; H = y0 + rows * .95 + 3.4;
  } else { H = front + 17; seats = `<rect x="${X(3)}" y="${X(front + 3)}" width="${X(W - 6)}" height="${X(12)}" rx="14" fill="#efe7e6"/>${T(cx, front + 8, num(g) + ' standing', 24)}`; o += `<path d="M${X(cx - st.w / 2 - 3)} ${X(front + 2)}H${X(cx + st.w / 2 + 3)}" stroke="#141012" stroke-width="5" stroke-dasharray="14 4"/>${T(cx, front + 1.5, 'Barrier', 15)}`; }
  const hh = H * k;
  let s = `<svg viewBox="0 0 700 ${hh.toFixed(0)}" role="img" aria-label="Floor plan for ${esc(j.name)}" font-family="Archivo,Arial,sans-serif"><rect width="700" height="${hh}" fill="#fff"/>`;
  s += out ? `<rect x="6" y="6" width="688" height="${hh - 12}" rx="10" fill="#f7f7f2" stroke="#8d8284" stroke-width="2.500" stroke-dasharray="10 7"/>` : `<rect x="7" y="7" width="686" height="${hh - 14}" fill="#fff" stroke="#141012" stroke-width="7"/>`;
  if (L.seats) s += seats;
  s += o;
  if (st.w) {
    const x = cx - st.w / 2; let gl = '';
    for (let c = 1; c < st.c; c++) gl += `M${X(x + c * 2.4)} ${X(top)}v${X(st.d)}`; for (let r = 1; r < st.r; r++) gl += `M${X(x)} ${X(top + r * 1.2)}h${X(st.w)}`;
    if (j.kit.DRP) { let d = `M${X(x - 2.2)} ${X(top - .5)}`; const nn = Math.round((st.w + 4.4) / .7); for (let i = 0; i < nn; i++) d += `q${X((st.w + 4.4) / nn / 2)} ${i % 2 ? X(.35) : '-' + X(.35)} ${X((st.w + 4.4) / nn)} 0`; s += `<path d="${d}" fill="none" stroke="#141012" stroke-width="3"/>`; }
    s += `<rect x="${X(x)}" y="${X(top)}" width="${X(st.w)}" height="${X(st.d)}" fill="#d2202f"/><path d="${gl}" stroke="#fff" stroke-opacity=".38" stroke-width="1.500"/>`;
    s += T(cx, top + st.d / 2 - 4 / k, 'Stage', 25, '#fff', 'middle', 800) + T(cx, top + st.d / 2 + 20 / k, `${st.w.toFixed(1)} x ${st.d.toFixed(1)} m`, 17, '#fff');
    if (j.kit.STEP) for (const sx of [x - .95, x + st.w].slice(0, Math.min(2, j.kit.STEP))) s += `<rect x="${X(sx)}" y="${X(front - 1.5)}" width="${X(.95)}" height="${X(1.2)}" fill="#f2a4a9" stroke="#141012" stroke-width="1.200"/>`;
    if (j.kit.SPK) for (const sx of [x - 2.5, x + st.w + 1.5]) s += `<rect x="${X(sx)}" y="${X(front - .7)}" width="${X(1)}" height="${X(1)}" fill="#141012"/><circle cx="${X(sx + .5)}" cy="${X(front - .2)}" r="${X(.3)}" fill="#fff"/>`;
    if (j.kit.SCR) for (const sx of [x - 3.6, x + st.w + 1.2].slice(0, Math.min(2, j.kit.SCR))) s += `<rect x="${X(sx)}" y="${X(top + .1)}" width="${X(2.4)}" height="${X(.28)}" fill="#141012"/>${T(sx + 1.2, top + 1.05, 'Screen', 14)}`;
  }
  if (j.kit.DSK) s += `<rect x="${X(cx) - 52}" y="${X(H) - 58}" width="104" height="32" rx="4" fill="#fff" stroke="#141012" stroke-width="2.500"/><text x="${X(cx)}" y="${X(H) - 37}" font-size="16" font-weight="700" fill="#141012" text-anchor="middle">Sound desk</text>`;
  const tag = (x, y, t, bgc, a) => { const w = t.length * 8.6 + 18, px = a === 'end' ? x - w : a === 'middle' ? x - w / 2 : x; return `<rect x="${px}" y="${y}" width="${w}" height="26" rx="13" fill="${bgc}"/><text x="${px + w / 2}" y="${y + 18}" font-size="15" font-weight="700" fill="#fff" text-anchor="middle">${t}</text>`; };
  if (L.exits) s += tag(16, hh - 46, 'Exit', '#17693b') + tag(684, hh - 46, 'Exit', '#17693b', 'end') + tag(684, 18, 'Load in', '#141012', 'end');
  if (L.power) s += tag(16, 18, out ? 'Generator' : 'Power', '#8a5200');
  return s + '</svg>';
}

/* ---------- repeat an event ---------- */
function vRepeat(id) {
  if (!id) return `<a class="bkd" href="#/jobs">${ic('back')}All jobs</a><h1>Repeat an event</h1><p class="lead">Pick one you have done. The kit list, crew, times and notes all come with it.</p><div class="card" style="margin-top:20px">${S.past.map(p => `<a class="li" href="#/repeat/${p.id}">${dateBox(p.date)}<span class="g"><b>${esc(p.name)}</b><span class="s">${esc(p.venue)}</span><span class="s">${num(p.guests)} guests, ${plural(p.notes.length, 'note')} from the crew</span></span>${ic('next')}</a>`).join('')}</div>`;
  const p = S.past.find(x => x.id === id); if (!p) return vLost();
  if (!U.rep || U.rep.id !== id) { U.rep = { id, date: addDays(p.date, 364), guests: p.guests, kit: { ...p.kit }, keep: p.notes.map(() => true), crew: true }; }
  const r = U.rep, up = kitLines({ ...p.kit, ...r.kit });
  const bad = up.filter(s => (r.kit[s.id] || 0) > freeRange(s.id, r.date, r.date));
  return `<a class="bkd" href="#/repeat">${ic('back')}Pick another</a><h1>${esc(p.name)}</h1><p class="lead">Last time was ${fdy(p.date)} with ${num(p.guests)} guests.</p>
  <div class="two" style="margin-top:20px"><div class="stack">
    <section class="card"><h2 style="margin-bottom:14px">This time</h2><div class="half"><label class="f">Date<input type="date" data-bind="U.rep.date" data-re="1" min="${TODAY}" value="${r.date}"></label><label class="f">Guests<input inputmode="numeric" data-guests="1" value="${r.guests}"></label></div><p class="mute sm" style="margin-top:10px">${fdy(r.date)}. ${r.date === addDays(p.date, 364) ? 'Same day of the week as last time.' : ''} Seating changes with the guest count.</p></section>
    <section class="card"><h2 style="margin-bottom:6px">Kit list</h2>${bad.length ? `<p class="note w" style="margin:10px 0 14px">Not enough of these on ${fd(r.date)}: ${bad.map(s => esc(s.n.toLowerCase())).join(', ')}.</p>` : `<p class="mute sm" style="margin-bottom:14px">All of it is free on ${fd(r.date)}.</p>`}
      ${up.map(s => { const was = p.kit[s.id] || 0, n = r.kit[s.id] || 0; return `<div class="li"><span class="g"><b>${esc(s.n)}</b><span class="s">${was === n ? 'Same as last time' : `Was ${num(was)}, ${n > was ? num(n - was) + ' more' : num(was - n) + ' less'}`}</span></span>${step('U.rep.kit.' + s.id, n, s.qty, s.n)}</div>`; }).join('')}</section>
  </div><div class="stack">
    <section class="card"><h2 style="margin-bottom:4px">What the crew wrote</h2><p class="mute sm">Untick anything that no longer matters.</p>${p.notes.map((n, i) => `<label class="tick"><input type="checkbox" data-check="U.rep.keep.${i}" ${r.keep[i] ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('')}${p.id === 'P1' && (r.kit.LEC || 0) < 2 ? act('lec', {}, 'Bring the second lectern', 'btn b2') : ''}</section>
    <section class="card"><h2 style="margin-bottom:4px">Crew</h2><label class="tick"><input type="checkbox" data-check="U.rep.crew" ${r.crew ? 'checked' : ''}><span>Ask the same ${p.crew.length} people</span></label><p class="mute sm">${p.crew.map(c => esc(mate(c[3]).n)).join(', ')}</p></section>
    ${act('repMake', {}, 'Make the new job', 'btn b1 wide')}${errBox()}
  </div></div>`;
}

/* ---------- hires, office side ---------- */
function vHires() {
  const grp = [['Late back', S.hires.filter(lateHire)], ['New requests', S.hires.filter(h => h.st === 'new')], ['Ready to collect', S.hires.filter(h => h.st === 'ready')], ['Out', S.hires.filter(h => h.st === 'out' && !lateHire(h))], ['Finished', S.hires.filter(h => h.st === 'back' || h.st === 'no')]];
  return `<h1>Dry hires</h1><p class="lead">Requests come in from the portal. Check the kit out when they collect, and back in when it returns.</p><div class="wrap" style="margin-top:16px"><a class="btn b2" href="#/c/hire">${ic('eye')}Open the customer portal</a></div>
  ${grp.filter(g => g[1].length).map(([t, l]) => `<div class="hd"><h2>${t}</h2><span class="chip">${l.length}</span></div><div class="card">${l.map(h => `<a class="li" href="#/hire/${h.id}"><span class="g"><b>${esc(h.cust.org)}</b><span class="s">${h.id}. ${fd(h.from)} to ${fd(h.to)}</span><span class="s">${kitLines(h.kit).map(s => num(h.kit[s.id]) + ' ' + esc(s.n.toLowerCase())).slice(0, 3).join(', ')}${kitLines(h.kit).length > 3 ? ' and more' : ''}</span></span>${hchip(h)}</a>`).join('')}</div>`).join('')}`;
}
const chargeOf = (h, live) => { if (!h.ret) return { rows: [], tot: 0 }; const rows = []; for (const s of kitLines(h.co.n)) { const miss = live && h.ret.back[s.id] == null ? 0 : h.co.n[s.id] - (h.ret.back[s.id] ?? 0), dam = h.ret.dam[s.id] || 0; if (miss > 0) rows.push({ s, what: `${num(miss)} missing`, sum: miss * s.repl, why: `${eur(s.repl)} each to replace` }); if (dam > 0) rows.push({ s, what: `${num(dam)} damaged`, sum: dam * (h.ret.fee[s.id] ?? dmg(s)), why: h.ret.why[s.id] || `${eur(h.ret.fee[s.id] ?? dmg(s))} each to repair` }); } return { rows, tot: sum(rows.map(r => r.sum)) }; };
const dmg = s => Math.max(5, Math.round(s.repl * .25 / 5) * 5);
function vHire(h) {
  const days = daysBetween(h.from, h.to) + 1, bad = h.st === 'new' ? kitLines(h.kit).filter(s => h.kit[s.id] > freeRange(s.id, h.from, h.to, h.id)) : [], ch = chargeOf(h);
  return `<a class="bkd" href="#/hires">${ic('back')}All hires</a><div class="wrap" style="margin-bottom:10px">${hchip(h)}</div><h1>${esc(h.cust.org)}</h1><p class="lead">Hire ${h.id}. ${fd(h.from)} to ${fd(h.to)}, ${plural(days, 'day')}.</p>
  <div class="two" style="margin-top:20px"><div class="stack">
    ${h.st === 'new' ? `<div class="note ${bad.length ? 'w' : 'g'}">${bad.length ? `Not enough on those dates: ${bad.map(s => esc(s.n.toLowerCase())).join(', ')}.` : 'All of this kit is free on those dates.'}</div><div class="row">${act('hOk', { h: h.id }, 'Accept', 'btn b1 g')}${act('hNo', { h: h.id }, 'Turn down', 'btn b2 g')}</div>` : ''}
    ${h.st === 'ready' ? `<a class="btn b1 wide" href="#/hire/${h.id}/out">${ic('qr')}Check out</a>` : ''}
    ${h.st === 'out' ? `<a class="btn b1 wide" href="#/hire/${h.id}/return">${ic('qr')}Check back in</a>` : ''}
    ${h.st === 'back' ? (ch.tot ? `<a class="btn b1 wide" href="#/hire/${h.id}/note">See the charge note, ${eur(ch.tot)}</a>` : '<div class="note g">Everything came back in good order. Nothing to charge.</div>') : ''}
    <section class="card"><h2 style="margin-bottom:14px">Kit</h2><dl class="kv">${kitLines(h.kit).map(s => `<dt>${esc(s.n)}</dt><dd class="num">${num(h.kit[s.id])}</dd>`).join('')}</dl><p class="mute sm" style="margin-top:14px">About ${num(weight(h.kit))} kg. ${vanFor(weight(h.kit))}.</p></section>
  </div><div class="stack">
    <section class="card"><h2 style="margin-bottom:14px">Customer</h2><dl class="kv"><dt>Name</dt><dd>${esc(h.cust.name)}</dd><dt>Phone</dt><dd>${esc(h.cust.phone)}</dd><dt>Email</dt><dd>${esc(h.cust.email)}</dd><dt>Collecting</dt><dd>${fd(h.from)}, ${h.slot}</dd></dl>${h.note ? `<p class="note" style="margin-top:14px">${esc(h.note)}</p>` : ''}</section>
    <section class="card"><h2 style="margin-bottom:14px">What happened</h2><ul class="tm">${[[h.signed, 'Asked for it and signed the terms', h.name], h.okAt && [h.okAt, 'Accepted'], h.co && [h.co.at, 'Checked out', 'Signed for by ' + h.co.name], h.ret && [h.ret.at, 'Checked back in', ch.tot ? 'Charges of ' + eur(ch.tot) : 'All in good order']].filter(Boolean).map(([t, a, b]) => `<li class="past" style="color:inherit"><b class="sm">${esc((t || '').slice(11, 16))}</b><i></i><div>${a}<span>${fd(t.slice(0, 10))}${b ? '. ' + esc(b) : ''}</span></div></li>`).join('')}</ul></section>
  </div></div>`;
}
function vOut(h) {
  if (h.st !== 'ready') return `<h1>Check out</h1><p class="lead">This hire is not waiting to be collected.</p><a class="btn b2" style="margin-top:20px" href="#/hire/${h.id}">Back to the hire</a>`;
  const i = S.hires.indexOf(h); h.dco = h.dco || { n: {}, got: [], photos: {}, name: '', sig: '' };
  const L = kitLines(h.kit), done = L.filter(s => (h.dco.n[s.id] || 0) >= h.kit[s.id]).length, all = done === L.length;
  return `<a class="bkd" href="#/hire/${h.id}">${ic('back')}Hire ${h.id}</a><h1>Check out</h1><p class="lead">${esc(h.cust.org)}. Scan each label as it goes on the van.</p>
  <div class="two" style="margin-top:18px"><div class="stack">${act('scan', { h: h.id, m: 'out' }, ic('qr') + 'Scan labels', 'btn b1 wide')}
    <section class="card">${L.map(s => { const n = h.dco.n[s.id] || 0, ok = n >= h.kit[s.id]; return `<div class="li" style="flex-wrap:wrap"><span class="ic" ${ok ? 'style="background:var(--ok-b);color:var(--ok)"' : ''}>${ic(ok ? 'tick' : 'box')}</span><span class="g"><b>${esc(s.n)}</b><span class="s">${ok ? 'All on' : `${num(h.kit[s.id] - n)} to go`} of ${num(h.kit[s.id])}</span></span>${step(`S.hires.${i}.dco.n.${s.id}`, n, h.kit[s.id], s.n)}<div style="flex-basis:100%">${photos(`S.hires.${i}.dco.photos.${s.id}`, s.n)}</div></div>`; }).join('')}</section></div>
  <div class="stack"><section class="card"><h2 style="margin-bottom:6px">Sign for it</h2><p class="mute sm" style="margin-bottom:14px">The customer signs that the kit left in good order.</p>${inp(`S.hires.${i}.dco.name`, 'Name', { a: 'autocomplete="off"' })}<label class="f">Signature</label>${sig(`S.hires.${i}.dco.sig`)}</section>
  ${all ? '' : `<div class="note w">${plural(L.length - done, 'line')} not full yet. You can still let it go short, and the customer only answers for what they took.</div>`}
  ${act('coDone', { h: h.id }, 'Hand it over', 'btn b1 wide')}${errBox()}</div></div>`;
}
function vRet(h) {
  if (h.st !== 'out') return `<h1>Check back in</h1><p class="lead">This hire is not out.</p><a class="btn b2" style="margin-top:20px" href="#/hire/${h.id}">Back to the hire</a>`;
  const i = S.hires.indexOf(h); h.dr = h.dr || { back: {}, dam: {}, fee: {}, photos: {}, why: {}, got: [] };
  const L = kitLines(h.co.n), d = h.dr, c = chargeOf({ co: h.co, ret: d }, 1), un = L.filter(s => d.back[s.id] == null).length;
  return `<a class="bkd" href="#/hire/${h.id}">${ic('back')}Hire ${h.id}</a><h1>Check back in</h1><p class="lead">${esc(h.cust.org)}. Count it in, and mark anything damaged.</p>
  <div class="wrap" style="margin-top:18px">${act('scan', { h: h.id, m: 'ret' }, ic('qr') + 'Scan labels', 'btn b1')}${act('allBack', { h: h.id }, 'It all came back', 'btn b2')}</div>
  <div class="three" style="margin-top:16px">${L.map(s => { const out = h.co.n[s.id], b = d.back[s.id] || 0, dm = d.dam[s.id] || 0, P = `S.hires.${i}.dr.`; return `<section class="card"><div class="row"><h3 class="g">${esc(s.n)}</h3><span class="chip ${d.back[s.id] == null ? '' : b === out ? (dm ? 'w' : 'g') : 'r'}">${d.back[s.id] == null ? 'Not counted' : b === out ? (dm ? dm + ' damaged' : 'All back') : num(out - b) + ' missing'}</span></div>
      <div class="li" style="padding-bottom:6px"><span class="g">Back, of ${num(out)}</span>${step(P + 'back.' + s.id, b, out, s.n + ' back')}</div><div class="li"><span class="g">Damaged</span>${step(P + 'dam.' + s.id, dm, b, s.n + ' damaged')}</div>
      ${dm ? `${inp(P + 'why.' + s.id, 'What is wrong with it', { ph: 'Leg bent, lead cut, screen cracked' })}<label class="f">Charge for each, €<input inputmode="decimal" data-money="${P}fee.${s.id}" value="${num(d.fee[s.id] ?? dmg(s))}"></label><div class="half" style="margin-top:14px"><div><b class="sm">When it went out</b>${h.co.photos[s.id]?.length ? photos(`S.hires.${i}.co.photos.${s.id}`, s.n, 1) : '<p class="mute sm" style="margin-top:8px">No photo taken</p>'}</div><div><b class="sm">Now</b>${photos(P + 'photos.' + s.id, 'Damage')}</div></div>` : ''}</section>`; }).join('')}</div>
  ${errBox()}<div class="stick"><div class="g"><b class="num">${c.tot ? eur(c.tot) + ' to charge' : un ? 'Count it in' : 'Nothing to charge'}</b><span>${un ? `${plural(un, 'line')} left to count` : c.rows.length ? c.rows.map(r => r.what).join(', ') : 'Counts are right and nothing is damaged'}</span></div>${act('retDone', { h: h.id }, 'Finish', 'btn b1')}</div>`;
}
function vNote(h) {
  const c = chargeOf(h);
  return `<a class="bkd np" href="#/hire/${h.id}">${ic('back')}Hire ${h.id}</a><div class="paper" style="max-width:760px"><img class="logo" src="../img/logo.png" alt="Red Penguin" width="132" height="73"><h2>Charge note</h2><p class="mute">${h.id}. ${esc(h.cust.org)}, ${esc(h.cust.name)}</p>
  <table><thead><tr><th>Item</th><th>What happened</th><th class="rt">Charge</th></tr></thead><tbody>${c.rows.map(r => `<tr><td><b>${esc(r.s.n)}</b></td><td>${esc(r.what)}<br><span class="mute sm">${esc(r.why)}</span></td><td class="rt">${eur(r.sum)}</td></tr>`).join('') || '<tr><td colspan="3">Nothing to charge.</td></tr>'}</tbody><tfoot><tr><td colspan="2">Total, ex VAT</td><td class="rt">${eur(c.tot)}</td></tr></tfoot></table>
  ${c.rows.filter(r => r.what.includes('damaged')).map(r => `<h3 style="margin-top:22px">${esc(r.s.n)}</h3><div class="half" style="margin-top:8px"><div><p class="sm mute">Going out, ${fd(h.co.at.slice(0, 10))}</p>${h.co.photos[r.s.id]?.length ? `<div class="phs">${h.co.photos[r.s.id].map(p => `<img src="${esc(pic(p))}" alt="Before">`).join('')}</div>` : '<p class="sm">No photo</p>'}</div><div><p class="sm mute">Coming back, ${fd(h.ret.at.slice(0, 10))}</p><div class="phs">${(h.ret.photos[r.s.id] || []).map(p => `<img src="${esc(pic(p))}" alt="After">`).join('') || '<p class="sm">No photo</p>'}</div></div></div>`).join('')}
  <p class="sm mute" style="margin-top:22px">${esc(h.co.name)} signed for the kit in good order on ${fst(h.co.at)}.</p>${h.co.sig ? `<img class="sigimg" src="${h.co.sig}" alt="Signature">` : ''}</div>
  <div class="wrap np" style="margin-top:16px">${act('print', {}, ic('print') + 'Print or save as PDF', 'btn b3')}${act('fake', { t: 'In the real one this goes to the customer by email.' }, 'Send to the customer', 'btn b2')}</div>`;
}

/* ---------- customer portal ---------- */
const HIRE_TERMS = ['Kit stays the property of Red Penguin.', 'You look after it from collection until it is checked back in.', 'Missing items are charged at the cost of replacing them. Damage is charged at the cost of repair.', 'Electrical kit goes out tested. Do not open it or change plugs.', 'Kit back late is charged by the day.', 'You need enough people and a van that suits the load. We can refuse to load an unsafe one.'];
const SLOTS = ['08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];
const blankPortal = () => ({ step: 1, from: D(6), to: D(8), kit: {}, cat: 'Staging', org: '', name: '', phone: '', email: '', note: '', ok: false, sig: '', slot: '', id: '' });
const pTot = p => sum(Object.entries(p.kit).map(([k, n]) => n * ITEM[k].rate)) * (daysBetween(p.from, p.to) + 1);
function vPortal() {
  const p = U.portal = U.portal || blankPortal(), n = sum(Object.values(p.kit)), days = daysBetween(p.from, p.to) + 1, kg = weight(p.kit);
  const head = t => `<div class="bar" role="img" aria-label="Step ${p.step} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= p.step ? 'on' : ''}"></i>`).join('')}</div><h1>${t}</h1>`;
  const nav = (label = 'Next', back = p.step > 1) => `${errBox()}<div class="row" style="margin-top:22px">${back ? act('pBack', {}, 'Back', 'btn b2') : ''}${act('pNext', {}, label, 'btn b1 g')}</div>`;
  if (p.step === 1) return head('When do you need it?') + `<p class="lead">Hire staging, sound, lights and drape, and collect it yourself from our store in Cork.</p><div class="card" style="margin-top:18px"><div class="half"><label class="f">Collect<input type="date" min="${D(1)}" data-bind="U.portal.from" data-re="1" value="${p.from}"></label><label class="f">Bring back<input type="date" min="${p.from}" data-bind="U.portal.to" data-re="1" value="${p.to}"></label></div><p class="mute sm" style="margin-top:12px">${days > 0 ? `${fd(p.from)} to ${fd(p.to)}, ${plural(days, 'day')}.` : ''}</p></div>` + nav('See what is free', false);
  if (p.step === 2) return head('Pick your kit') + `<p class="lead">Free from ${fd(p.from)} to ${fd(p.to)}.</p><div class="pick" style="margin:16px 0">${CATS.map(c => act('pCat', { c }, c, p.cat === c ? 'on' : '')).join('')}</div><div class="card">${STOCK.filter(s => s.cat === p.cat).map(s => { const f = max0(freeRange(s.id, p.from, p.to)); return `<div class="li"><span class="g"><b>${esc(s.n)}</b><span class="s num">${eur(s.rate)} a day. ${f ? num(f) + ' free' : 'None free those days'}</span></span>${step('U.portal.kit.' + s.id, p.kit[s.id] || 0, f, s.n)}</div>`; }).join('')}</div>${errBox()}
    <div class="stick"><div class="g"><b class="num">${n ? eur(pTot(p)) : 'Nothing picked yet'}</b><span>${n ? `${plural(n, 'item')}, about ${num(kg)} kg` : 'Example prices, ex VAT'}</span></div>${act('pBack', {}, 'Back', 'btn', 'style="color:#fff;padding:11px 8px"')}${act('pNext', {}, 'Next', 'btn b1')}</div>`;
  if (p.step === 3) return head('Who is it for?') + `<div class="card" style="margin-top:18px">${inp('U.portal.org', 'School, club or company', { a: 'autocomplete="organization"' })}${inp('U.portal.name', 'Your name', { a: 'autocomplete="name"' })}${inp('U.portal.phone', 'Mobile', { t: 'tel', a: 'autocomplete="tel"' })}${inp('U.portal.email', 'Email', { t: 'email', a: 'autocomplete="email"' })}<label class="f">Anything we should know <span class="mute" style="font-weight:400">(optional)</span><textarea data-bind="U.portal.note">${esc(p.note)}</textarea></label>${act('pFill', {}, 'Fill in example details', 'btn b4 sm')}</div>` + nav();
  if (p.step === 4) return head('The terms') + `<div class="card" style="margin-top:18px"><ol>${HIRE_TERMS.map((t, i) => `<li class="li" style="align-items:flex-start"><b class="num" style="color:var(--red-d)">${i + 1}</b><span class="g">${t}</span></li>`).join('')}</ol><p class="mute sm" style="margin-top:14px">These are example terms. Red Penguin's own go here.</p></div><div class="card"><label class="tick" style="padding-top:0"><input type="checkbox" data-check="U.portal.ok" ${p.ok ? 'checked' : ''}><span>I have read these and I agree to them for ${esc(p.org)}</span></label><label class="f">Sign here</label>${sig('U.portal.sig')}</div>` + nav();
  if (p.step === 5) { const taken = S.hires.filter(h => h.from === p.from && h.st !== 'no').map(h => h.slot); return head('Pick a time to collect') + `<p class="lead">${fd(p.from)}. ${vanFor(kg)}.</p><div class="card" style="margin-top:18px"><div class="slots">${SLOTS.map((s, i) => act('pSlot', { s }, s, p.slot === s ? 'on' : '', taken.includes(s) || (i * 7 + fromIso(p.from).getDate()) % 5 === 0 ? 'disabled' : '')).join('')}</div></div><div class="card"><h2 style="margin-bottom:14px">Your order</h2><dl class="kv">${kitLines(p.kit).map(s => `<dt>${esc(s.n)}</dt><dd class="num">${num(p.kit[s.id])}</dd>`).join('')}<dt>${plural(days, 'day')}, ex VAT</dt><dd class="num">${eur(pTot(p))}</dd></dl></div>` + nav('Send the request'); }
  return `<div class="card" style="text-align:center;padding:34px 20px;margin-top:10px"><span class="ic r" style="margin:0 auto 18px;width:64px;height:64px;border-radius:50%">${ic('tick')}</span><h1>We have it</h1><p class="lead" style="margin:12px auto 0">Your reference is <b style="color:var(--ink)">${p.id}</b>. We will confirm the price and the time before you travel.</p><dl class="kv" style="margin-top:22px;text-align:left"><dt>Collect</dt><dd>${fd(p.from)}, ${p.slot}</dd><dt>Bring back</dt><dd>${fd(p.to)}</dd><dt>To carry it</dt><dd>${vanFor(kg)}</dd></dl></div><div class="note" style="margin-top:16px">Now see the other side of it. The request has landed in the office with the kit already held in the diary.</div><div class="wrap" style="margin-top:14px"><a class="btn b1" href="#/hire/${p.id}">See it in the office</a>${act('pAgain', {}, 'Start another', 'btn b2')}</div>`;
}

/* ---------- kit diary, labels, one item ---------- */
function vKit(id, day) {
  const days = Array.from({ length: 14 }, (_, i) => D(i));
  let list = STOCK.filter(s => U.cat === 'All' || s.cat === U.cat); if (U.tight) list = list.filter(s => days.some(d => freeOn(s.id, d) < s.qty * .25));
  const sh = shorts();
  return `<h1>Kit diary</h1><p class="lead">How many of each are free, for the next two weeks. Jobs and dry hires both come off the same count.</p>
  ${sh.length ? `<div class="note w" style="margin-top:16px">${sh.map(x => `Short ${num(x.n)} ${esc(ITEM[x.id].n.toLowerCase())}${x.n > 1 ? 's' : ''} on ${fd(x.day)}.`).join(' ')} Tap the red box to see who has them.</div>` : '<div class="note g" style="margin-top:16px">Nothing is double booked in the next two weeks.</div>'}
  <div class="pick" style="margin:16px 0">${['All', ...CATS].map(c => act('cat', { c }, c, U.cat === c ? 'on' : '')).join('')}${act('tight', {}, 'Running low', U.tight ? 'on' : '', `aria-pressed="${U.tight}"`)}</div>
  <div class="scr" tabindex="0" role="region" aria-label="Kit free by day"><table class="di"><thead><tr><th>Item</th>${days.map(d => { const x = fromIso(d); return `<th class="${[0, 6].includes(x.getDay()) ? 'we' : ''}">${DAY[x.getDay()]}<b>${x.getDate()}</b></th>`; }).join('')}</tr></thead><tbody>${list.map(s => `<tr><td>${esc(s.n)}<small>${num(s.qty)} in all</small></td>${days.map(d => { const f = freeOn(s.id, d), c = f < 0 ? 'c3' : f < s.qty * .25 ? 'c2' : f < s.qty ? 'c1' : 'c0'; return `<td>${act('who', { i: s.id, d }, f < 0 ? '−' + -f : num(f), c, `aria-label="${esc(s.n)}, ${fd(d)}, ${f < 0 ? 'short ' + -f : f + ' free'}"`)}</td>`; }).join('')}</tr>`).join('') || '<tr><td>Nothing is running low</td></tr>'}</tbody></table></div>
  <div class="wrap sm" style="margin-top:12px"><span class="chip c1">Some out</span><span class="chip w">Running low</span><span class="chip r">Short</span></div>
  <div class="wrap" style="margin-top:20px"><a class="btn b2" href="#/labels">${ic('qr')}Print QR labels</a></div>`;
}
const qrSvg = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(); let p = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += `M${c + 2} ${r + 2}h1v1h-1z`; return `<svg viewBox="0 0 ${n + 4} ${n + 4}" shape-rendering="crispEdges" aria-hidden="true"><rect width="100%" height="100%" fill="#fff"/><path d="${p}" fill="#141012"/></svg>`; };
const units = s => Math.ceil(s.qty / (s.pack || 1));
function vLabels() {
  const s = ITEM[U.lab || 'SPK'], n = Math.min(12, units(s));
  return `<a class="bkd np" href="#/kit">${ic('back')}Kit diary</a><h1 class="np">QR labels</h1><p class="lead np">One for each piece, or one for each case or trolley where things travel together. Scan one with any phone camera and it opens that item.</p>
  <label class="f np" style="max-width:340px;margin:18px 0">Item<select data-bind="U.lab" data-re="1">${STOCK.map(x => `<option value="${x.id}" ${x === s ? 'selected' : ''}>${esc(x.n)}</option>`).join('')}</select></label>
  <div class="labs">${Array.from({ length: n }, (_, i) => { const c = s.id + '-' + pad(i + 1); return `<a class="lab" href="#/item/${c}">${qrSvg(link('#/item/' + c))}<b class="num">${c}</b><span>${esc(s.n)}${s.pack ? `, ${s.pack} in it` : ''}</span></a>`; }).join('')}</div>
  <div class="wrap np" style="margin-top:18px">${act('print', {}, ic('print') + 'Print this page', 'btn b3')}</div>${units(s) > n ? `<p class="mute sm np" style="margin-top:12px">Showing the first ${n} of ${units(s)}.</p>` : ''}`;
}
function vItem(code) {
  const s = ITEM[code.split('-')[0]], no = +code.split('-')[1]; if (!s || !(no >= 1 && no <= units(s))) return `<h1>No such label</h1><p class="lead">${esc(code)} is not in the store list.</p><a class="btn b2" style="margin-top:18px" href="#/labels">See the labels</a>`;
  const h = holds(s.id, TODAY), next = S.jobs.filter(j => j.kit[s.id] && j.date > TODAY).sort((a, b) => a.date < b.date ? -1 : 1);
  return `<a class="bkd" href="#/kit">${ic('back')}Kit diary</a><h1>${esc(s.n)}</h1><p class="lead">Label ${esc(code)}${s.pack ? `, a case of ${s.pack}` : ''}</p><div class="two" style="margin-top:20px"><div class="stack"><section class="card"><dl class="kv"><dt>In the store</dt><dd class="num">${num(s.qty)}</dd><dt>Free today</dt><dd class="num">${num(max0(freeOn(s.id, TODAY)))}</dd><dt>Weight</dt><dd class="num">${s.kg} kg each</dd><dt>Dry hire</dt><dd class="num">${eur(s.rate)} a day</dd>${s.el ? `<dt>Electrical test due</dt><dd>${fd(patDue(s.id))}</dd>` : ''}</dl></section></div><div class="stack"><section class="card"><h2 style="margin-bottom:14px">Out today</h2>${h.map(x => `<a class="li" href="${x.href}"><span class="g"><b>${esc(x.t)}</b><span class="s">${esc(x.s)}</span></span><b class="num">${num(x.n)}</b></a>`).join('') || '<p>None are out.</p>'}</section><section class="card"><h2 style="margin-bottom:14px">Booked next</h2>${next.map(j => `<a class="li" href="#/job/${j.id}/kit">${dateBox(j.date)}<span class="g"><b>${esc(j.name)}</b><span class="s">${esc(j.venue)}</span></span><b class="num">${num(j.kit[s.id])}</b></a>`).join('') || '<p>Nothing booked.</p>'}</section></div></div>`;
}

/* ---------- crew ---------- */
function vJobCrew(j) {
  const ask = j.crew.filter(s => s.who && s.st === 'asked').length;
  return jobHead(j, 'crew') + `<div class="two"><section class="card">${j.crew.map((s, i) => `<button type="button" class="li" data-act="slot" data-j="${j.id}" data-i="${i}"><span class="ic ${s.who && s.st !== 'no' ? '' : 'r'}">${ic(s.who && s.st !== 'no' ? 'crew' : 'plus')}</span><span class="g"><b>${s.who && s.st !== 'no' ? esc(mate(s.who).n) : 'Nobody yet'}</b><span class="s">${esc(s.role)}, <span class="num">${s.call} to ${s.finish}</span></span></span>${s.who ? `<span class="chip ${s.st === 'yes' ? 'g' : s.st === 'no' ? 'r' : 'w'}">${{ yes: 'Said yes', no: 'Said no', asked: 'Asked' }[s.st]}</span>` : '<span class="chip r">Needed</span>'}</button>`).join('')}</section>
  <div class="stack"><section class="card"><h2 style="margin-bottom:8px">Call times</h2><p class="mute">${ask ? `${plural(ask, 'person')} still to answer.`.replace('persons', 'people') : 'Everyone booked has answered.'} Each person gets their own time, the address and a yes or no button.</p><div style="margin-top:14px">${act('calls', { j: j.id }, 'See the messages', 'btn b3 wide')}</div></section><a class="card li" href="#/crew"><span class="ic">${ic('cal')}</span><span class="g"><b>Whole crew, week by week</b><span class="s">Who is on what, and how many hours</span></span>${ic('next')}</a></div></div>`;
}
function vCrew() {
  if (U.wk === null) { const f = S.jobs.filter(j => j.date >= TODAY && gaps(j)).sort((a, b) => a.date < b.date ? -1 : 1)[0]; U.wk = f ? Math.max(0, daysBetween(weekOf(TODAY), weekOf(f.date)) / 7) : 0; }
  const mon = addDays(weekOf(TODAY), U.wk * 7), days = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
  const js = S.jobs.filter(j => j.date >= mon && j.date <= days[6]).sort((a, b) => a.date < b.date ? -1 : 1), need = [];
  js.forEach(j => j.crew.forEach((s, i) => { if (!s.who || s.st === 'no') need.push({ j, s, i }); }));
  const hrs = c => { const h = hoursIn(c.id, mon); return { h, w: Math.min(100, h / 48 * 100) }; };
  const chip = (j, s, i, who) => act('slot', { j: j.id, i }, `${who ? '' : 'Need '}${who ? esc(j.name) : esc(s.role.toLowerCase())}<br><span class="num" style="font-weight:500">${s.call} to ${s.finish}</span>`, who ? s.st : 'need');
  return `<h1>Crew</h1><p class="lead">Fill the gaps. It warns you about clashes, days off, less than 11 hours of rest, and weeks over 48 hours.</p>
  <div class="row" style="margin:18px 0 14px">${act('wk', { d: -1 }, ic('back'), 'btn b2', 'aria-label="Week before" style="padding:0;width:48px"')}<b class="g" style="text-align:center">${fd(mon)} to ${fd(days[6])}</b>${act('wk', { d: 1 }, ic('next'), 'btn b2', 'aria-label="Week after" style="padding:0;width:48px"')}</div>
  <div class="note ${need.length ? 'w' : 'g'}">${need.length ? `${plural(need.length, 'gap')} to fill this week.` : js.length ? 'Every job this week has its crew.' : 'No jobs this week.'}</div>
  <div class="lgonly" style="margin-top:16px"><div class="scr"><table class="di ro"><thead><tr><th>Crew</th>${days.map(d => { const x = fromIso(d); return `<th ${d === TODAY ? 'style="color:var(--red-d)"' : ''}>${DAY[x.getDay()]}<b>${x.getDate()}</b></th>`; }).join('')}</tr></thead><tbody>
    ${need.length ? `<tr><td>Still needed</td>${days.map(d => `<td>${need.filter(n => n.j.date === d).map(n => chip(n.j, n.s, n.i, '')).join('')}</td>`).join('')}</tr>` : ''}
    ${S.crew.map(c => { const q = hrs(c); return `<tr><td><a href="#/c/crew/${c.id}">${esc(c.n)}</a><small class="num">${hr(q.h)}</small><div class="hrs"><i class="${q.h > 48 ? 'o' : ''}" style="width:${q.w}%"></i></div></td>${days.map(d => `<td>${js.filter(j => j.date === d).flatMap(j => j.crew.map((s, i) => s.who === c.id ? chip(j, s, i, c.id) : '')).join('')}${c.off.includes(d) ? '<span class="off">Off</span>' : ''}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div><div class="wrap" style="margin-top:12px"><span class="chip k">Said yes</span><span class="chip" style="background:#fff;box-shadow:inset 0 0 0 1.500px var(--ink)">Asked</span><span class="chip p" style="box-shadow:inset 0 0 0 1.500px var(--red)">Needed</span></div></div>
  <div class="smonly">${js.map(j => `<div class="hd"><h2>${fd(j.date)}</h2>${gaps(j) ? `<span class="chip w">${plural(gaps(j), 'gap')}</span>` : '<span class="chip g">Crewed</span>'}</div><section class="card"><a href="#/job/${j.id}/crew" style="font-weight:700;display:inline-block;margin-bottom:12px">${esc(j.name)}</a>${j.crew.map((s, i) => `<button type="button" class="li" data-act="slot" data-j="${j.id}" data-i="${i}"><span class="g"><b>${s.who && s.st !== 'no' ? esc(mate(s.who).n) : 'Nobody yet'}</b><span class="s">${esc(s.role)}, <span class="num">${s.call} to ${s.finish}</span></span></span>${s.who && s.st !== 'no' ? `<span class="chip ${s.st === 'yes' ? 'g' : 'w'}">${s.st === 'yes' ? 'Said yes' : 'Asked'}</span>` : '<span class="chip r">Needed</span>'}</button>`).join('')}</section>`).join('')}
  <div class="hd"><h2>Hours this week</h2></div><section class="card">${S.crew.map(c => { const q = hrs(c); return `<a class="li" href="#/c/crew/${c.id}"><span class="g"><b>${esc(c.n)}</b><div class="hrs"><i class="${q.h > 48 ? 'o' : ''}" style="width:${q.w}%"></i></div></span><b class="num">${hr(q.h)}</b></a>`; }).join('')}</section></div>`;
}
function vMate(c) {
  const l = shifts(c.id).filter(x => x.j.date >= TODAY), i = S.crew.indexOf(c);
  return `<h1>${esc(c.n)}</h1><p class="lead">What each of the crew sees on their own phone.</p><div class="hd"><h2>Your shifts</h2><span class="chip num">${hr(hoursIn(c.id, weekOf(TODAY)))} this week</span></div>${l.map(x => `<section class="card"><div class="row">${dateBox(x.j.date)}<div class="g"><h3>${esc(x.j.name)}</h3><p class="mute sm">${esc(x.j.venue)}</p></div>${x.s.st === 'yes' ? '<span class="chip g">You said yes</span>' : ''}</div><dl class="kv" style="margin-top:14px"><dt>Be there</dt><dd class="num">${x.s.call}</dd><dt>Finish</dt><dd class="num">${x.s.finish}</dd><dt>Job</dt><dd>${esc(x.s.role)}</dd></dl>${x.s.st === 'asked' ? `<div class="row" style="margin-top:16px">${act('yn', { j: x.j.id, i: x.i, v: 'yes' }, 'Yes, I can', 'btn b1 g')}${act('yn', { j: x.j.id, i: x.i, v: 'no' }, 'No', 'btn b2')}</div>` : `<a class="btn b2 wide" style="margin-top:16px" href="#/job/${x.j.id}">Open the job sheet</a>`}</section>`).join('') || '<div class="card">Nothing booked for you yet.</div>'}
  <div class="hd"><h2>Days you can't work</h2></div><section class="card"><p class="mute sm" style="margin-bottom:12px">Tap a day to block it. The office sees it straight away.</p><div class="slots">${Array.from({ length: 14 }, (_, k) => D(k + 1)).map(d => act('off', { c: i, d }, `<span class="sm">${fd(d).slice(0, 6)}</span>`, c.off.includes(d) ? 'on' : '', `aria-pressed="${c.off.includes(d)}"`)).join('')}</div></section>`;
}

/* ---------- handover ---------- */
function vHand(j) {
  const h = j.hand, P = `S.jobs.${S.jobs.indexOf(j)}.hand.`, done = handDone(j), dim = stageDim(j.kit.DECK || 0);
  if (!dim) return jobHead(j, 'handover') + '<div class="card">There is no staging on this job, so there is nothing to hand over.</div>';
  if (h.at) return jobHead(j, 'handover') + `<div class="paper" style="max-width:760px"><img class="logo" src="../img/logo.png" alt="Red Penguin" width="132" height="73"><h2>Stage handover</h2><p class="mute">Certificate ${j.id}-SH. ${fst(h.at)}</p><table><tbody><tr><td class="mute">Event</td><td><b>${esc(j.name)}</b><br>${esc(j.venue)}</td></tr><tr><td class="mute">Stage</td><td>${dim.w.toFixed(1)} x ${dim.d.toFixed(1)} m, ${num(j.kit.DECK)} decks</td></tr><tr><td class="mute">Weight limit</td><td>${esc(h.limit)}</td></tr></tbody></table>
    <table><thead><tr><th>Checked</th><th class="rt">Result</th></tr></thead><tbody>${CHECKS.map(([k, t]) => `<tr><td>${t}${h.c[k].note ? `<br><span class="mute sm">${esc(h.c[k].note)}</span>` : ''}</td><td class="rt"><b>${h.c[k].v === 'ok' ? 'OK' : 'Not needed'}</b></td></tr>`).join('')}</tbody></table>${photos(P + 'photos', 'Stage as handed over', 1)}
    <p style="margin-top:22px">I have been shown the stage and I am taking it over in good order.</p><img class="sigimg" src="${h.sig}" alt="Client signature"><p><b>${esc(h.name)}</b>, for the client</p></div>
    <div class="wrap np" style="margin-top:16px">${act('print', {}, ic('print') + 'Print or save as PDF', 'btn b3')}${act('unsign', { j: j.id }, 'Something changed, sign it again', 'btn b2')}</div>`;
  return jobHead(j, 'handover') + `<div class="two"><section class="card"><div class="row" style="margin-bottom:10px"><h2 class="g">Checks</h2><span class="chip num ${done === CHECKS.length ? 'g' : ''}">${done} of ${CHECKS.length}</span></div>${CHECKS.map(([k, t]) => { const c = h.c[k] || {}; return `<div class="ckl"><b>${t}</b><div class="tri">${[['ok', 'OK'], ['na', 'Not needed'], ['bad', 'Problem']].map(([v, n]) => act('ck', { j: j.id, k, v }, n, c.v === v ? 'on' : '', `aria-pressed="${c.v === v}"`)).join('')}</div>${c.v === 'bad' || c.note ? inp(P + `c.${k}.note`, 'What is wrong, or how you fixed it') : ''}</div>`; }).join('')}</section>
  <div class="stack"><section class="card"><h2>Photos</h2><p class="mute sm" style="margin-top:4px">At least one of the stage as you are leaving it.</p>${photos(P + 'photos', 'Finished stage')}</section>
  <section class="card"><h2 style="margin-bottom:14px">Client signs</h2>${inp(P + 'limit', 'Weight limit told to the client', { ph: 'As per the maker\'s sheet' })}${inp(P + 'name', 'Client\'s name', { a: 'autocomplete="off"' })}<label class="f">Signature</label>${sig(P + 'sig')}</section>${errBox()}${act('sign', { j: j.id }, 'Sign it over', 'btn b1 wide')}</div></div>`;
}

/* ---------- safety pack, written from the kit list ---------- */
const lvl = n => n >= 12 ? ['High', 'r'] : n >= 6 ? ['Medium', 'w'] : ['Low', 'g'];
function risks(j) {
  const k = j.kit, r = [];
  const add = (on, t, who, c, a, b) => on && r.push({ t, who, c, a, b });
  add(1, 'Lifting and carrying kit', 'Crew', ['Two people to every deck', 'Gloves and safety boots', 'Trolleys from the van to the room'], 12, 4);
  add(1, 'Vans moving while people unload', 'Crew, venue staff', ['One person guiding the van back', 'Hi-vis in the yard', 'Load in through the agreed door only'], 12, 4);
  add(k.DECK, 'Someone falling off the stage', 'Performers, crew', ['Guard rails on the back and sides', 'White tape on the front edge', 'Steps fixed, with handrails'], 12, 4);
  add(k.DECK, 'Stage moving or giving way', 'Performers, crew', ['Every leg locked and checked by the crew chief', 'Weight limit told to the client at handover', 'Nobody moves legs or rails after sign off'], 15, 5);
  add(elKit(j).length, 'Electric shock', 'Everyone', ['All kit tested and in date, records in this pack', 'RCD on every supply', 'Leads looked over before they go in'], 15, 5);
  add(k.EXT, 'Tripping on cables', 'Everyone', [k.CBL ? `${k.CBL} cable ramps on walkways` : 'Cables taped flat', 'Cables run around the edge of the room', 'Nothing across an exit'], 9, 3);
  add(k.MOV, 'A light falling', 'Everyone', ['Safety bond on every fixture', 'Nobody under the rig while it goes up'], 15, 5);
  add(k.MOV || k.PAR || k.DRP, 'Working at height', 'Crew', ['Right ladder or platform for the job', 'Someone at the foot of every ladder', 'No tools in pockets overhead'], 15, 5);
  add(k.DRP, 'Drape catching fire', 'Everyone', ['Flame retardant drape only', 'Kept clear of hot lights and exits'], 10, 5);
  add(k.SUB, 'Loud sound', 'Crew', ['Ear protection near the speakers', 'Level checked at the sound desk'], 9, 3);
  add((k.CHR || 0) > 200, 'Getting a full room out', 'Guests', ['Aisles as shown on the floor plan', 'Exits walked with the venue before doors'], 10, 5);
  add(j.out, 'Wind and rain', 'Everyone', ['Forecast checked at load in and at midday', 'Stop and lower limits agreed with the client', 'Covers on all electrics'], 15, 5);
  add(j.out, 'Crowd pushing at the front', 'Guests', ['Barrier along the front of the stage', 'Stewards supplied by the client'], 15, 5);
  return r;
}
const DOCS = j => [
  ['ra', 'warn', 'Risk assessment', `${risks(j).length} risks, taken from the kit list`],
  ['ms', 'sheet', 'Method statement', 'How we put it up and take it down'],
  ['ins', 'safe', 'Insurance', `In date until ${fd(D(122))} ${D(122).slice(0, 4)}`],
  ['pat', 'bolt', 'Electrical test records', patBad(j).length ? `${plural(patBad(j).length, 'item')} out of date by the event` : `${plural(sum(elKit(j).map(s => j.kit[s.id])), 'item')}, all in date`]
];
function docBody(k, j) {
  if (k === 'ra') return risks(j).map(r => { const a = lvl(r.a), b = lvl(r.b); return `<div class="haz"><h3>${r.t}</h3><p class="sm mute">Who could be hurt: ${r.who.toLowerCase()}</p><ul style="margin-top:8px">${r.c.map(c => `<li class="row sm" style="gap:8px;align-items:flex-start;padding:2px 0"><span style="color:var(--ok);margin-top:1px">${ic('tick')}</span>${c}</li>`).join('')}</ul><div class="row"><span class="chip ${a[1]}">${a[0]} before</span><span class="chip ${b[1]}">${b[0]} after</span></div></div>`; }).join('');
  if (k === 'ms') return `<ol class="steps">${j.times.map(t => `<li><b>${t[0]}</b><span>${esc(t[1])}${t[2] ? '. ' + esc(t[2]) : ''}</span></li>`).join('')}</ol><p class="sm mute" style="margin-top:14px">The crew chief is in charge on site. Nobody uses the stage until the handover is signed. It comes down in the reverse order.</p>`;
  if (k === 'ins') return `<dl class="kv"><dt>Public liability</dt><dd>€0,000,000</dd><dt>Employers' liability</dt><dd>€0,000,000</dd><dt>Insurer</dt><dd>Insurer name</dd><dt>Policy</dt><dd>00/0000</dd><dt>Runs out</dt><dd>${fdy(D(122))}</dd></dl><p class="note" style="margin-top:14px">The real certificate goes in here once, and every pack picks it up. It reminds you a month before it runs out.</p>`;
  return `<table style="width:100%;border-collapse:collapse;font-size:15px"><thead><tr style="text-align:left"><th style="padding:6px 0">Item</th><th>How many</th><th style="text-align:right">Test due</th></tr></thead><tbody>${elKit(j).map(s => { const bad = patDue(s.id) < j.date; return `<tr style="border-top:1px solid var(--line)"><td style="padding:10px 6px 10px 0">${esc(s.n)}</td><td class="num">${num(j.kit[s.id])}</td><td style="text-align:right;white-space:nowrap">${bad ? `<span class="chip r">${fd(patDue(s.id))}</span>` : fd(patDue(s.id))}</td></tr>`; }).join('')}</tbody></table>`;
}
const docList = j => DOCS(j).map(([k, i, t, s]) => `<details class="doc" data-doc="${k}" ${U.doc === k ? 'open' : ''}><summary><span class="ic">${ic(i)}</span><span class="g"><b>${t}</b><span class="sm mute" style="display:block">${esc(s)}</span></span>${ic('down')}</summary><div class="in">${docBody(k, j)}</div></details>`).join('');
function vSafe(j) {
  const p = j.pack, P = `S.jobs.${S.jobs.indexOf(j)}.pack.`, bad = patBad(j);
  return jobHead(j, 'safety') + `<div class="two"><div>${bad.length ? `<div class="note w" style="margin-bottom:14px">${bad.map(s => esc(s.n)).join(' and ')} will be out of test by ${fd(j.date)}. Test before it goes in the pack.<br>${bad.map(s => act('patOk', { s: s.id }, `Mark the ${esc(s.n.toLowerCase())}s as tested today`, 'btn b2', 'style="margin-top:12px"')).join('')}</div>` : ''}${docList(j)}</div>
  <div class="stack"><section class="card"><h2 style="margin-bottom:6px">Send it</h2>${p.ack ? `<div class="note g" style="margin-top:10px">${esc(p.ack.name)} at the venue opened it and confirmed on ${fst(p.ack.at)}.</div>` : p.sent ? `<div class="note" style="margin-top:10px">Sent ${relm(p.sent)}. The venue has not confirmed yet.</div>` : ''}<p class="mute sm" style="margin:10px 0 14px">The first draft comes from the kit list. Somebody who knows the job has to read it and put their name to it before it goes.</p>${inp(P + 'by', 'Checked by')}<div class="stack" style="margin-top:16px">${act('packSend', { j: j.id }, ic('link') + (p.sent ? 'Copy the link again' : 'Get the venue\'s link'), 'btn b1 wide')}<a class="btn b2 wide" href="#/c/pack/${j.id}">${ic('eye')}See what the venue sees</a></div>${errBox()}</section></div></div>`;
}
function vPack(j) {
  const p = j.pack;
  return `<h1>Safety pack</h1><p class="lead">${esc(j.name)}, ${fdy(j.date)}. ${esc(j.venue)}.</p>${p.sent ? `<p class="mute sm" style="margin-top:6px">Checked by ${esc(p.by)} at Red Penguin.</p>` : '<div class="note w" style="margin-top:16px">This has not been sent yet. The venue would not be able to open it.</div>'}<div style="margin-top:20px">${docList(j)}</div>
  <section class="card" style="margin-top:20px">${p.ack ? `<div class="row"><span class="ic" style="background:var(--ok-b);color:var(--ok)">${ic('tick')}</span><div class="g"><b>${esc(p.ack.name)} confirmed</b><p class="mute sm">${fst(p.ack.at)}</p></div></div>` : `<h2 style="margin-bottom:12px">Got it?</h2><label class="f">Your name<input data-bind="U.ackName" value="${esc(U.ackName || '')}" autocomplete="off"></label>${errBox()}${act('ack', { j: j.id }, 'I have received this pack', 'btn b1 wide', 'style="margin-top:14px"')}`}</section>`;
}
const vLost = () => `<h1>Not here</h1><p class="lead">That page is not in the demo, or it went when the demo started again.</p><a class="btn b1" style="margin-top:20px" href="#/">Back to the start</a>`;

/* ---------- routes ---------- */
const NAV = [['#/', 'home', 'Today'], ['#/jobs', 'cal', 'Jobs'], ['#/hires', 'bag', 'Hires'], ['#/kit', 'box', 'Kit'], ['#/crew', 'crew', 'Crew']];
function route() {
  const p = (location.hash || '#/').slice(2).split('/').map(decodeURIComponent), [a, b, c] = p;
  if (a === 'c') {
    if (b === 'hire') return { cust: 1, t: 'Dry hire', back: '#/hires', v: vPortal };
    if (b === 'pack' && job(c)) return { cust: 1, t: 'Venue safety pack', back: `#/job/${c}/safety`, v: () => vPack(job(c)) };
    if (b === 'crew' && mate(c)) return { cust: 1, t: 'Crew', back: '#/crew', v: () => vMate(mate(c)) };
    return { v: vLost, t: 'Not here' };
  }
  if (!a) return { v: vHome, t: 'Red Penguin', tab: '#/' };
  if (a === 'jobs') return { v: vJobs, t: 'Jobs', tab: '#/jobs' };
  if (a === 'repeat') return { v: () => vRepeat(b), t: 'Repeat an event', tab: '#/jobs', back: b ? '#/repeat' : '#/jobs' };
  if (a === 'job' && job(b)) { const f = { kit: vJobKit, crew: vJobCrew, handover: vHand, safety: vSafe }[c] || vSheet; return { v: () => f(job(b)), t: job(b).name, tab: '#/jobs', back: '#/jobs' }; }
  if (a === 'hires') return { v: vHires, t: 'Dry hires', tab: '#/hires' };
  if (a === 'hire' && hire(b)) { const f = { out: vOut, return: vRet, note: vNote }[c] || vHire; if (c === 'note' && !hire(b).ret) return { v: vLost, t: 'Not here' }; return { v: () => f(hire(b)), t: 'Hire ' + b, tab: '#/hires', back: c ? '#/hire/' + b : '#/hires' }; }
  if (a === 'kit') return { v: vKit, t: 'Kit diary', tab: '#/kit', open: b && ITEM[b] && c ? () => whoSheet(b, c) : null };
  if (a === 'labels') return { v: vLabels, t: 'QR labels', tab: '#/kit', back: '#/kit' };
  if (a === 'item' && b) return { v: () => vItem(b), t: b, tab: '#/kit', back: '#/kit' };
  if (a === 'crew') return { v: vCrew, t: 'Crew', tab: '#/crew' };
  return { v: vLost, t: 'Not here' };
}
let lastHash = null;
function keyOf(el) { return el && el !== document.body && el.dataset && (el.dataset.act || el.dataset.bind || el.dataset.num || el.dataset.check) ? JSON.stringify(el.dataset) : ''; }
function render() {
  const r = route(), m = $('#main'), fresh = lastHash !== location.hash, scr = $('.scr')?.scrollLeft || 0, seg = $('.seg')?.scrollLeft || 0;
  if (fresh) { if (lastHash !== null) U.err = ''; if ($('#dlg').open) closeSheet(); }
  const key = keyOf(document.activeElement);
  document.body.classList.toggle('cust', !!r.cust);
  document.title = r.t + ' | Red Penguin tools';
  $('#top').innerHTML = (r.back && !r.cust ? `<a class="bk" href="${r.back}" aria-label="Back">${ic('back')}</a>` : '<img src="../2/badge-white.png" alt="" width="34" height="34">') + `<b>${esc(r.t)}</b><span class="sp"></span>${r.cust ? `<a class="tl" href="${r.back}">Back to the office</a>` : ''}`;
  $('#tabs').innerHTML = NAV.map(([h, i, t]) => `<a href="${h}" class="${r.tab === h ? 'on' : ''}" ${r.tab === h ? 'aria-current="page"' : ''}>${ic(i)}${t}</a>`).join('');
  $('#side').innerHTML = `<a href="#/" style="padding:0;background:none"><img src="../2/logo-xl-light.png" alt="Red Penguin"></a>` + NAV.map(([h, i, t]) => `<a href="${h}" class="${r.tab === h ? 'on' : ''}" ${r.tab === h ? 'aria-current="page"' : ''}>${ic(i)}${t}</a>`).join('') + `<p>What other people see</p><a href="#/c/hire">${ic('bag')}Customer portal</a><a href="#/c/pack/J2">${ic('safe')}Venue safety pack</a><a href="#/c/crew/C10">${ic('crew')}Crew member</a>`;
  m.innerHTML = r.v();
  initSigs();
  if (fresh) { scrollTo(0, 0); if (lastHash !== null) m.focus({ preventScroll: true }); lastHash = location.hash; const on = $('.seg .on'); if (on) on.parentNode.scrollLeft = on.offsetLeft - 60; if (r.open) r.open(); }
  else { if ($('.scr')) $('.scr').scrollLeft = scr; if ($('.seg')) $('.seg').scrollLeft = seg; if (key) $$('[data-act],[data-bind],[data-num],[data-check]').find(e => keyOf(e) === key)?.focus({ preventScroll: true }); }
  if (U.sheet && $('#dlg').open) $('#dlgIn').innerHTML = U.sheet();
}
const commit = () => { save(); render(); };

/* ---------- sheet and toast ---------- */
let tt;
function toast(t, bad) { const e = $('#toast'); e.textContent = t; e.className = 'toast on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 3200); }
function openSheet(fn) { U.sheet = fn; $('#dlgIn').innerHTML = fn(); const d = $('#dlg'); if (!d.open) d.showModal(); d.scrollTop = 0; }
function closeSheet() { stopCam(); U.sheet = null; if ($('#dlg').open) $('#dlg').close(); }
const shead = t => `${act('close', {}, ic('x'), 'cl', 'aria-label="Close"')}<h2>${t}</h2>`;
$('#dlg').addEventListener('close', () => { stopCam(); U.sheet = null; });
$('#dlg').addEventListener('click', e => { if (e.target === $('#dlg')) closeSheet(); });

function whoSheet(id, d) { openSheet(() => { const h = holds(id, d), f = freeOn(id, d); return shead(esc(ITEM[id].n)) + `<p class="mute">${fdy(d)}</p><div class="note ${f < 0 ? 'w' : 'g'}" style="margin:14px 0">${f < 0 ? `Booked for ${num(ITEM[id].qty - f)} and there are only ${num(ITEM[id].qty)}. Short ${num(-f)}.` : `${num(f)} free out of ${num(ITEM[id].qty)}.`}</div>${h.map(x => `<a class="li" href="${x.href}"><span class="g"><b>${esc(x.t)}</b><span class="s">${esc(x.s)}</span></span><b class="num">${num(x.n)}</b>${ic('next')}</a>`).join('') || '<p>Nobody has any that day.</p>'}`; }); }
function slotSheet(jid, i) {
  openSheet(() => {
    const j = job(jid), s = j.crew[i], all = S.crew.map(c => fit(c.id, j, i)).filter(f => f.c.skills.includes(s.role) && f.c.id !== (s.st === 'no' ? '' : s.who));
    const good = all.filter(f => !f.stop.length).sort((a, b) => a.warn.length - b.warn.length || a.wk - b.wk), no = all.filter(f => f.stop.length);
    return shead(esc(s.role)) + `<p class="mute">${esc(j.name)}, ${fd(j.date)}, <span class="num">${s.call} to ${s.finish}</span></p>${s.who && s.st !== 'no' ? `<div class="row note" style="margin-top:14px"><span class="g"><b>${esc(mate(s.who).n)}</b><br>${s.st === 'yes' ? 'Said yes' : 'Asked, no answer yet'}</span>${act('unslot', { j: jid, i }, 'Take off', 'btn b2')}</div>` : ''}
    <div class="hd" style="margin-top:22px"><h2>Who can do it</h2></div>${good.map(f => `<div class="li"><span class="g"><b>${esc(f.c.n)}</b><span class="s">${f.warn.length ? `<span style="color:var(--warn);font-weight:600">${f.warn.join('. ')}</span>` : `${hr(f.wk)} that week with this`}</span></span>${act('assign', { j: jid, i, c: f.c.id }, 'Ask', 'btn ' + (f.warn.length ? 'b2' : 'b1'))}</div>`).join('') || '<p>Nobody with that skill is free. Try changing the times, or somebody from outside.</p>'}
    ${no.length ? `<div class="hd"><h2>Not free</h2></div>${no.map(f => `<div class="li"><span class="g"><b>${esc(f.c.n)}</b><span class="s">${f.stop.join('. ')}</span></span></div>`).join('')}` : ''}`;
  });
}

/* ---------- camera and QR ---------- */
let cam = null;
function stopCam() { if (cam) { cam.on = false; cam.stream?.getTracks().forEach(t => t.stop()); cam = null; } }
const loadJs = src => new Promise((ok, no) => { if (window.jsQR) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
function scanSheet(hid, mode) {
  U.scan = '';
  openSheet(() => {
    const h = hire(hid), d = mode === 'out' ? h.dco : h.dr, want = mode === 'out' ? h.kit : h.co.n, have = mode === 'out' ? d.n : d.back, L = kitLines(want);
    const left = sum(L.map(s => max0(want[s.id] - (have[s.id] || 0))));
    return shead('Scan labels') + `<div class="cam" id="cam"><p id="camT">${U.camOff || 'Starting the camera'}</p></div><div class="note ${left ? '' : 'g'}" role="status">${U.scan ? esc(U.scan) + '. ' : ''}${left ? num(left) + ' to go.' : 'That is everything.'}</div>
    ${left ? `<h3 style="margin:18px 0 10px">No labels to hand? Tap one to scan it</h3><div class="wrap">${L.filter(s => (have[s.id] || 0) < want[s.id]).map(s => act('sim', { h: hid, m: mode, s: s.id }, `${esc(s.n)}`, 'btn b2')).join('')}</div>` : act('close', {}, 'Done', 'btn b1 wide', 'style="margin-top:16px"')}`;
  });
  startCam(hid, mode);
}
async function startCam(hid, mode) {
  const me = cam = { on: true };
  const say = t => { U.camOff = t; const e = $('#camT'); if (e) e.textContent = t; };
  if (!navigator.mediaDevices?.getUserMedia) return say('No camera here. Use the buttons below.');
  try { me.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }); } catch { if (cam === me) say('The camera is off or blocked. Use the buttons below.'); return; }
  if (!me.on) { me.stream.getTracks().forEach(t => t.stop()); return; }
  U.camOff = '';
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = me.stream; me.v = v; await v.play().catch(() => { });
  let det = null; try { if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) det = new BarcodeDetector({ formats: ['qr_code'] }); } catch { }
  if (!det) await loadJs('lib/jsqr.js').catch(() => say('The scanner did not load. Use the buttons below.'));
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
  while (me.on) {
    const box = $('#cam'); if (box && v.parentNode !== box) { box.append(v); v.play().catch(() => { }); }
    let t = '';
    try { if (v.videoWidth) { if (det) t = (await det.detect(v))[0]?.rawValue || ''; else if (window.jsQR) { const k = Math.min(1, 640 / v.videoWidth); c.width = v.videoWidth * k; c.height = v.videoHeight * k; x.drawImage(v, 0, 0, c.width, c.height); t = jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data || ''; } } } catch { }
    if (t && me.on && t !== me.last) { me.last = t; setTimeout(() => { if (me.last === t) me.last = ''; }, 2500); scanned(hid, mode, t); }
    await new Promise(r => setTimeout(r, 180));
  }
}
function scanned(hid, mode, text) {
  const h = hire(hid), d = mode === 'out' ? h.dco : h.dr, want = mode === 'out' ? h.kit : h.co.n, have = mode === 'out' ? d.n : d.back;
  const code = (text.match(/([A-Z]{3,4}-\d{2,3})$/) || [])[1], s = code && ITEM[code.split('-')[0]];
  if (!s) U.scan = 'That is not one of our labels';
  else if (!want[s.id]) U.scan = `${code} is not on this hire`;
  else if (d.got.includes(code)) U.scan = `${code} is already scanned`;
  else if ((have[s.id] || 0) >= want[s.id]) U.scan = `You have all the ${s.n.toLowerCase()}s already`;
  else { d.got.push(code); have[s.id] = Math.min(want[s.id], (have[s.id] || 0) + (s.pack || 1)); U.scan = `${code}, ${s.n.toLowerCase()}, counted`; navigator.vibrate?.(40); }
  commit();
}

/* ---------- signatures ---------- */
function initSigs() {
  $$('canvas.sig').forEach(c => {
    const p = c.dataset.sig, w = c.clientWidth || 300, h = c.clientHeight || 170, dpr = Math.min(2, devicePixelRatio || 1); c.width = w * dpr; c.height = h * dpr;
    const x = c.getContext('2d'); x.scale(dpr, dpr); x.lineWidth = 2.600; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#141012';
    const old = getP(p); if (old) { const im = new Image(); im.onload = () => { const k = Math.min(w / im.width, h / im.height); x.drawImage(im, 0, 0, im.width * k, im.height * k); }; im.src = old; }
    let on = false, a, len = 0;
    const at = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    c.onpointerdown = e => { e.preventDefault(); on = true; a = at(e); try { c.setPointerCapture(e.pointerId); } catch { } };
    c.onpointermove = e => { if (!on) return; const b = at(e); x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); len += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; };
    c.onpointerup = c.onpointercancel = () => { if (!on) return; on = false; if (len > 25 || old) { setP(p, c.toDataURL('image/png')); if (p[0] === 'S') save(); } };
  });
}

/* ---------- photos ---------- */
function shrink(file) {
  return new Promise((ok, no) => { const u = URL.createObjectURL(file), im = new Image(); im.onload = () => { const k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); const d = c.toDataURL('image/jpeg', .62); c.width = c.height = 1; ok(d); }; im.onerror = () => { URL.revokeObjectURL(u); no(); }; im.src = u; });
}
function addPhoto(p) {
  const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*'; f.multiple = true; f.setAttribute('capture', 'environment');
  f.onchange = async () => { for (const x of f.files) { try { const d = await shrink(x); setP(p, [...(getP(p) || []), d]); } catch { toast('That file is not a photo this phone can open.', true); } } commit(); };
  f.click();
}

/* ---------- what the buttons do ---------- */
const clampNum = (v, a, b) => Math.max(a, Math.min(b, Math.round(Number(String(v).replace(/[^\d.]/g, '')) || 0)));
function setNum(p, v) { setP(p, v); if (p[0] === 'S') { const m = p.match(/^S\.hires\.(\d+)\.dr\.back\.(\w+)$/); if (m) { const d = S.hires[m[1]].dr; if ((d.dam[m[2]] || 0) > v) d.dam[m[2]] = v; } } commit(); }
const A = {
  st: d => setNum(d.p, clampNum((Number(getP(d.p)) || 0) + +d.d, +d.n, +d.m)),
  close: closeSheet,
  print: () => window.print(),
  fake: d => toast(d.t),
  reset: () => { if (!confirm('Put the demo back to how it started? Anything you added on this device goes.')) return; S = seed(); U.portal = U.rep = U.wk = null; save(); location.hash = '#/'; render(); toast('Back to the start'); },
  layer: d => { U.layers[d.k] = U.layers[d.k] ? 0 : 1; render(); },
  planBig: d => openSheet(() => shead('Floor plan') + `<div style="overflow:auto;margin-top:14px"><div style="min-width:620px">${plan(job(d.j), { seats: 1, power: 1, exits: 1 })}</div></div>`),
  phAdd: d => addPhoto(d.p),
  phEx: d => { setP(d.p, [...(getP(d.p) || []), 'ex:' + d.t]); commit(); },
  phDel: d => { const l = getP(d.p); l.splice(+d.i, 1); commit(); },
  sigClear: d => { setP(d.p, ''); if (d.p[0] === 'S') save(); render(); },
  cat: d => { U.cat = d.c; render(); }, tight: () => { U.tight = !U.tight; render(); },
  who: d => whoSheet(d.i, d.d),
  wk: d => { U.wk += +d.d; render(); },
  slot: d => slotSheet(d.j, +d.i),
  assign: d => { const s = job(d.j).crew[+d.i]; s.who = d.c; s.st = 'asked'; closeSheet(); commit(); toast('Asked ' + mate(d.c).n); },
  unslot: d => { const s = job(d.j).crew[+d.i]; s.who = ''; s.st = ''; commit(); },
  yn: d => { job(d.j).crew[+d.i].st = d.v; commit(); toast(d.v === 'yes' ? 'The office can see you said yes' : 'The office can see there is a gap'); },
  off: d => { const c = S.crew[+d.c], i = c.off.indexOf(d.d); i < 0 ? c.off.push(d.d) : c.off.splice(i, 1); commit(); },
  calls: d => openSheet(() => { const j = job(d.j); return shead('Call times') + `<p class="mute" style="margin-bottom:14px">One message each, with their own time.</p>${j.crew.filter(s => s.who && s.st !== 'no').map(s => `<div class="note" style="margin-top:10px"><b>${esc(mate(s.who).n)}</b><br>${esc(j.name)}, ${fd(j.date)}. Be at ${esc(j.venue)} for ${s.call}, finish about ${s.finish}. You are on as ${esc(s.role.toLowerCase())}. <a href="#/c/crew/${s.who}">Say yes or no</a></div>`).join('')}${act('fake', { t: 'In the real one these go by text or WhatsApp.' }, 'Send them', 'btn b1 wide', 'style="margin-top:18px"')}`; }),
  /* hires */
  hOk: d => { const h = hire(d.h); h.st = 'ready'; h.okAt = stamp(); commit(); toast('Accepted. They collect ' + relm(h.from)); },
  hNo: d => { if (!confirm('Turn this request down?')) return; hire(d.h).st = 'no'; commit(); },
  scan: d => scanSheet(d.h, d.m),
  sim: d => { const h = hire(d.h), got = (d.m === 'out' ? h.dco : h.dr).got; let n = 1; while (got.includes(d.s + '-' + pad(n))) n++; scanned(d.h, d.m, d.s + '-' + pad(n)); },
  coDone: d => { const h = hire(d.h), c = h.dco; if (!sum(Object.values(c.n))) return fail('Nothing is checked out yet. Scan the labels or use the plus buttons.'); if (!c.name.trim()) return fail('Put in the name of the person collecting.'); if (!c.sig) return fail('Get their signature before the kit goes.'); h.co = { n: Object.fromEntries(Object.entries(c.n).filter(x => x[1])), photos: c.photos, at: stamp(), name: c.name.trim(), sig: c.sig }; delete h.dco; h.st = 'out'; save(); location.hash = '#/hire/' + h.id; toast('Checked out to ' + h.cust.org); },
  allBack: d => { const h = hire(d.h); h.dr.back = { ...h.co.n }; commit(); },
  retDone: d => { const h = hire(d.h), r = h.dr, no = kitLines(h.co.n).find(s => r.dam[s.id] && !(r.photos[s.id] || []).length); if (no) return fail(`Take a photo of the damage to the ${no.n.toLowerCase()}. It goes on the charge note.`); const c = chargeOf({ co: h.co, ret: r }), miss = sum(kitLines(h.co.n).map(s => h.co.n[s.id] - (r.back[s.id] || 0))); if (miss && !confirm(`${num(miss)} not counted back in. Charge for ${miss === 1 ? 'it' : 'them'} as missing?`)) return; h.ret = { back: r.back, dam: r.dam, fee: r.fee, photos: r.photos, why: r.why, at: stamp() }; delete h.dr; h.st = 'back'; save(); location.hash = `#/hire/${h.id}` + (c.tot ? '/note' : ''); toast(c.tot ? 'Back in. The charge note is ready' : 'All back in good order'); },
  /* portal */
  pCat: d => { U.portal.cat = d.c; render(); }, pSlot: d => { U.portal.slot = d.s; U.err = ''; render(); }, pAgain: () => { U.portal = null; render(); scrollTo(0, 0); },
  pBack: () => { U.portal.step--; U.err = ''; render(); scrollTo(0, 0); },
  pFill: () => { Object.assign(U.portal, { org: 'Sample School', name: 'Name Surname', phone: '021 000 0000', email: 'name@example.com' }); render(); },
  pNext: () => {
    const p = U.portal; U.err = '';
    if (p.step === 1) { if (!p.from || !p.to) return fail('Pick both dates.'); if (p.from <= TODAY) return fail('Pick a collection day from tomorrow on.'); if (p.to < p.from) return fail('The return day is before the collection day.'); for (const k in p.kit) p.kit[k] = Math.min(p.kit[k], max0(freeRange(k, p.from, p.to))); }
    if (p.step === 2 && !sum(Object.values(p.kit))) return fail('Pick at least one thing.');
    if (p.step === 3) { if (!p.org.trim() || !p.name.trim()) return fail('We need a name and who it is for.'); if (p.phone.replace(/\D/g, '').length < 7) return fail('That phone number looks too short.'); if (!/^\S+@\S+\.\S+$/.test(p.email)) return fail('Check the email address.'); }
    if (p.step === 4) { if (!p.ok) return fail('Tick the box to say you agree.'); if (!p.sig) return fail('Sign in the box with your finger or mouse.'); }
    if (p.step === 5) { if (!p.slot) return fail('Pick a time.'); p.id = 'H' + S.next++; S.hires.unshift({ id: p.id, st: 'new', cust: { org: p.org.trim(), name: p.name.trim(), phone: p.phone, email: p.email }, from: p.from, to: p.to, slot: p.slot, kit: Object.fromEntries(Object.entries(p.kit).filter(x => x[1])), signed: stamp(), name: p.name.trim(), sig: p.sig, note: p.note.trim() }); save(); }
    p.step++; render(); scrollTo(0, 0);
  },
  /* repeat */
  lec: () => { U.rep.kit.LEC = 2; render(); },
  repMake: () => {
    const r = U.rep, p = S.past.find(x => x.id === r.id); if (!r.date || r.date < TODAY) return fail('Pick a date from today on.'); if (!r.guests) return fail('Put in how many guests.');
    const id = 'J' + S.nextJob++;
    S.jobs.push({ id, name: p.name, venue: p.venue, addr: p.addr, date: r.date, to: r.date, guests: r.guests, plan: p.plan, contacts: p.contacts, times: p.times, kit: Object.fromEntries(Object.entries(r.kit).filter(x => x[1])), notes: p.notes.filter((_, i) => r.keep[i]), crew: p.crew.map(([role, call, finish, who]) => { const s = slot(role, call, finish); s.want = who; return s; }), hand: { c: {}, photos: [], limit: '', name: '', sig: '' }, pack: { by: '', sent: '', ack: null } });
    const j = job(id); let miss = 0; if (r.crew) j.crew.forEach((s, i) => { if (fit(s.want, j, i).stop.length) miss++; else { s.who = s.want; s.st = 'asked'; } }); j.crew.forEach(s => delete s.want);
    U.rep = null; save(); location.hash = '#/job/' + id; toast(miss ? `Made. ${miss} of last year's crew are not free` : 'Made, with last year\'s kit, crew and notes');
  },
  /* handover and pack */
  ck: d => { const c = job(d.j).hand.c; c[d.k] = { ...(c[d.k] || {}), v: d.v }; commit(); },
  sign: d => { const j = job(d.j), h = j.hand, bad = CHECKS.filter(([k]) => h.c[k]?.v === 'bad'), left = CHECKS.length - handDone(j) - bad.length; if (bad.length) return fail(`Fix this before the client takes it over: ${bad[0][1].toLowerCase()}.`); if (left) return fail(`${plural(left, 'check')} still to do.`); if (!h.photos.length) return fail('Take a photo of the finished stage.'); if (!h.limit.trim()) return fail('Put in the weight limit you told the client.'); if (!h.name.trim()) return fail('Put in the client\'s name.'); if (!h.sig) return fail('The client has to sign in the box.'); h.at = stamp(); U.err = ''; commit(); scrollTo(0, 0); toast('Signed over'); },
  patOk: d => { S.pat = { ...(S.pat || {}), [d.s]: TODAY }; U.err = ''; commit(); toast('Test date saved. It is good for a year'); },
  unsign: d => { if (!confirm('This cancels the signature. The client has to sign again.')) return; const h = job(d.j).hand; delete h.at; h.sig = ''; commit(); },
  packSend: async d => { const j = job(d.j), bad = patBad(j); if (bad.length) return fail(`${bad[0].n} is out of test by the event. Sort that first.`); if (!j.pack.by.trim()) return fail('Put in who checked it. Somebody has to read it before the venue does.'); if (!j.pack.sent) j.pack.sent = TODAY; U.err = ''; commit(); try { await navigator.clipboard.writeText(link('#/c/pack/' + j.id)); toast('Link copied. In this demo it only opens on this device'); } catch { toast('Ready to send. Tap below to see what the venue sees'); } },
  ack: d => { if (!(U.ackName || '').trim()) return fail('Put in your name first.'); job(d.j).pack.ack = { name: U.ackName.trim(), at: stamp() }; U.ackName = ''; U.err = ''; commit(); toast('Thanks. Red Penguin can see you have it'); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && A[b.dataset.act]) A[b.dataset.act](b.dataset, b); });
document.addEventListener('input', e => { const t = e.target; if (t.dataset.bind && !t.dataset.re) { setP(t.dataset.bind, t.value); if (t.dataset.bind[0] === 'S') save(); } });
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.bind && d.re) { if (t.type === 'date' && !t.value) { render(); return; } setP(d.bind, t.value); if (d.bind === 'U.portal.from' && U.portal.to < t.value) U.portal.to = t.value; U.err = ''; render(); }
  else if (d.num) setNum(d.num, clampNum(t.value, +d.n, +d.m));
  else if (d.check) { setP(d.check, t.checked); U.err = ''; }
  else if (d.money) { setP(d.money, Math.round((parseFloat(t.value.replace(/[^\d.]/g, '')) || 0) * 100) / 100); commit(); }
  else if (d.guests) { const r = U.rep, p = S.past.find(x => x.id === r.id), g = clampNum(t.value, 1, 5000), k = g / p.guests; r.guests = g; for (const s of STOCK) if (s.scale && p.kit[s.id]) r.kit[s.id] = Math.min(s.qty, Math.ceil(p.kit[s.id] * k)); render(); }
});
document.addEventListener('toggle', e => { if (e.target.matches?.('details.doc')) { if (e.target.open) U.doc = e.target.dataset.doc; else if (U.doc === e.target.dataset.doc) U.doc = ''; } }, true);
addEventListener('hashchange', render);
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; if ($('canvas.sig')) initSigs(); } });
render();
