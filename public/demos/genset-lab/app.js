/* Genset Lab demo. Views are drawn as HTML strings; anything typed or uploaded goes through esc(). */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const main = $('#main'), header = $('#header'), dialog = $('#dialog');
const LOGO = '<svg width="32" height="32" viewBox="0 0 40 40" aria-hidden="true" fill="#00a870"><path d="M9.3 13.48c2.65-.2 6.05 1.44 8.58 7.42 2.97 7.02 7.82 10.63 13.17 10.21a11.2 11.2 0 0 0 3.87-1.04A18 18 0 0 1 2.02 19.07c2.04-3.57 4.82-5.4 7.28-5.59Z"/><path d="M20 2a18 18 0 0 1 17.98 18.93c-2.04 3.56-4.82 5.4-7.28 5.59-2.65.2-6.05-1.43-8.58-7.42C19.15 12.09 14.3 8.48 8.95 8.9c-1.35.1-2.64.46-3.87 1.03A18 18 0 0 1 20 2Z"/></svg>';

const ROLES = {
  admin: { name: 'Nadia Putri', label: 'Administrator', email: 'nadia.putri@gensetlab.id', pages: ['dashboard', 'playback', 'history', 'class', 'users', 'device'] },
  dosen: { name: 'Prof. Hendra Wirawan', short: 'Prof. Wirawan', label: 'Dosen', email: 'hendra.wirawan@gensetlab.id', pages: ['dashboard', 'playback', 'history', 'class', 'users'] },
  mahasiswa: { name: 'Galih Nugraha', label: 'Mahasiswa', email: 'galih.nugraha@gensetlab.id', pages: ['dashboard', 'playback', 'history'] },
};
const LABEL = { dashboard: 'Dashboard', playback: 'Playback', history: 'History', class: 'Class', users: 'Users', device: 'Device' };
const DEMO_PASSWORD = 'genset-demo';

const S = {
  role: 'admin', page: 'dashboard', classCode: null, unread: true,
  on: true, tripped: false, lost: false, lostAt: '', targetRpm: 1450, targetBrake: 2.4,
  rpm: 1450, brake: 2.4, temp: 82, glow: 1, t: 0, now: null,
  rec: null, tab: { history: 'play', detail: 'log' }, list: {}, allStudents: false,
};
S.rec = { started: -522, samples: null };          /* the design opens mid-recording, at 08:42 */
const role = () => ROLES[S.role];
const parseWhen = w => { const [d, h] = w.split('T'), [y, m, dd] = d.split('-').map(Number); return { d, h, text: `${dd} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]} ${y}` }; };
const whenText = w => { const p = parseWhen(w); return p.h ? `${p.text}, ${p.h}` : p.text; };
const localNow = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}`; };
const person = n => `<span class="person"><span class="avatar">${esc(initials(n))}</span>${esc(n)}</span>`;
const badge = s => `<span class="badge ${s === 'Active' ? 'ok' : ''}">${esc(s)}</span>`;

function toast(text, action, fn) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.append(text);
  if (action) { const b = document.createElement('button'); b.textContent = action; b.onclick = () => { el.remove(); fn(); }; el.append(b); }
  const box = $('#toasts');
  box.replaceChildren(el);
  setTimeout(() => el.remove(), action ? 8000 : 4000);
}

/* ---------- Header ---------- */
let openPop = null;
function drawHeader() {
  const r = role(), canRecord = S.role !== 'mahasiswa';
  header.hidden = S.page === 'sign-in';
  header.innerHTML = `
    <button class="brand" data-go="dashboard" aria-label="Genset Lab, open dashboard">${LOGO}<span><b>Genset Lab</b><small>Generator training</small></span></button>
    <nav aria-label="Main">${r.pages.map(p => `<button data-go="${p}" ${p === S.page ? 'aria-current="page"' : ''}>${icon(p)}${LABEL[p]}</button>`).join('')}</nav>
    <div class="status">
      ${canRecord ? '<button class="rec" id="rec"></button>' : ''}
      <div class="pop-wrap"><button class="round" data-pop="notes" aria-expanded="false" aria-label="Notifications">${icon('bell', 20)}${S.unread ? '<span class="dot"></span>' : ''}</button></div>
      <div class="pop-wrap"><button class="account" data-pop="account" aria-expanded="false" aria-label="Account: ${r.name}, ${r.label}"><span class="avatar">${initials(r.name)}</span><span><span>${r.short || r.name}</span><small>${r.label}</small></span>${icon('down', 16)}</button></div>
    </div>`;
  openPop = null;
  drawRec();
  const cur = $('nav [aria-current]', header), nav = $('nav', header);
  if (cur) nav.scrollLeft = cur.offsetLeft - nav.clientWidth / 2 + cur.offsetWidth / 2;
}
function drawRec() {
  const b = $('#rec'); if (!b) return;
  const secs = S.rec ? Math.floor(S.t - S.rec.started) : 0;
  b.classList.toggle('on', !!S.rec);
  b.title = S.rec ? 'Stop and save the recording' : 'Start recording'; b.setAttribute('aria-label', b.title);
  const html = S.rec ? `${icon('stop', 16)}<span class="word">Recording</span><b>${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}</b>` : `${icon('stop', 16)}<span>Not recording</span>`;
  if (b.innerHTML !== html) b.innerHTML = html;
}
const POPS = {
  notes: () => `<div class="pop notes"><h2>Notifications</h2><ul>
    <li>Recording #128 is ready to replay<small>18 Dec 2026, 13:52</small></li>
    <li>Emergency stop relay is due for its monthly test<small>17 Dec 2026, 08:00</small></li>
    <li>Galih Nugraha saved a playback with remarks<small>16 Dec 2026, 15:31</small></li></ul></div>`,
  account: () => `<div class="pop menu"><p>View the demo as</p>${Object.entries(ROLES).map(([k, r]) => `<button data-role="${k}"><span class="avatar">${initials(r.name)}</span><span>${r.label}</span>${k === S.role ? icon('check', 18) : ''}</button>`).join('')}
    <hr><button data-act="lose">${icon('offline', 18)}<span>${S.lost ? 'Reconnect the generator' : 'Simulate lost connection'}</span></button><button data-act="signout">${icon('logout', 18)}<span>Sign out</span></button></div>`,
  params: () => {
    const groups = {};
    for (const [k, p] of Object.entries(PARAMS)) (groups[p.group] ??= []).push(k);
    return `<div class="pop params"><div class="card-head"><span id="param-count">Parameters, ${P.shown.length} of 17</span><span><button data-params="all">Select all</button><button data-params="reset">Reset</button></span></div>
      <div class="cols">${Object.entries(groups).map(([g, ks]) => `<fieldset><legend>${g}</legend>${ks.map(k => `<label><input type="checkbox" id="param-${k}" value="${k}" ${P.shown.includes(k) ? 'checked' : ''}>${PARAMS[k].name}${PARAMS[k].unit ? ` (${PARAMS[k].unit})` : ''}</label>`).join('')}</fieldset>`).join('')}</div></div>`;
  },
};
function closePop(refocus) {
  if (!openPop) return;
  const b = openPop; openPop = null;
  b.setAttribute('aria-expanded', 'false'); $('.pop', b.parentElement)?.remove();
  if (refocus) b.focus();
}
function togglePop(b) {
  const same = b === openPop; closePop(); if (same) return;
  b.insertAdjacentHTML('afterend', POPS[b.dataset.pop]()); b.setAttribute('aria-expanded', 'true'); openPop = b;
  if (b.dataset.pop === 'notes') { S.unread = false; $('.dot', b)?.remove(); }
}

/* ---------- Dashboard ---------- */
const GAUGES = [['rpm', 'Engine speed', 'rpm', 1800, 1400, 1520, 0], ['torque', 'Torque', 'Nm', 1200, 800, 1000, 0], ['power', 'Power', 'kW', 160, 80, 145, 1], ['volt', 'Voltage', 'V', 500, 380, 420, 1], ['current', 'Current', 'A', 300, 100, 240, 0], ['temp', 'Temperature', '°C', 120, 70, 95, 0]];
const arcPath = (r, a, b) => { const p = f => `${(92 - r * Math.cos(Math.PI * f)).toFixed(2)} ${(92 - r * Math.sin(Math.PI * f)).toFixed(2)}`; return `M${p(a)}A${r} ${r} 0 0 1 ${p(b)}`; };
/* Callouts in the 712 x 546 stage. path runs from the reading to its part. */
const CALLOUTS = [
  { k: 'temp', name: 'Temperature', x: -1.2, y: 11.2, path: 'M4.8 51.2V63.2L44.4 198.7', at: [44.4, 198.7] },
  { k: 'rpm', name: 'Engine speed', x: 181.2, y: 11.2, path: 'M187.2 51.2V63.2L226.8 249.3', at: [226.8, 249.3] },
  { k: 'nox', name: 'NOx', x: 439.6, y: -4, path: 'M445.6 36V48L382.6 56.8', at: [382.6, 56.8] },
  { k: 'torque', name: 'Torque', x: 318, y: 510, path: 'M324 506V494L382.6 279.7', at: [382.6, 279.7] },
  { k: 'power', name: 'Active power', x: 584, y: 510, path: 'M590 506V494L576.4 279.7', at: [576.4, 279.7] }];
const reading = (k, unit) => `<span><span class="v" data-v="${k}"></span>${unit ? `<span class="u">${unit}</span>` : ''}</span>`;
const metric = k => { const p = PARAMS[k]; return `<div class="tile metric" data-r="${k}"><span class="k">${p.name}</span>${reading(k, p.unit)}<small>Normal ${p.range.map(n => fmt(n, n % 1 ? 1 : 0)).join(' to ')}</small></div>`; };
const rowOf = (k, name) => `<div class="row"><span>${name || PARAMS[k].name}</span>${reading(k, PARAMS[k].unit)}</div>`;
const slider = (id, name, min, max, step, lo, hi) => `<div class="slider"><div class="head"><label for="${id}">${name}</label><div class="num"><input type="number" id="${id}-n" aria-label="${name} value" min="${min}" max="${max}" step="${step}"><span><button tabindex="-1" data-step="${id}:1" aria-label="Increase ${name}"><svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 5l4-4 4 4"/></svg></button><button tabindex="-1" data-step="${id}:-1" aria-label="Decrease ${name}"><svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1l4 4 4-4"/></svg></button></span></div></div><input type="range" id="${id}" min="${min}" max="${max}" step="${step}"><div class="limits"><span>${lo}</span><span>${hi}</span></div></div>`;

function drawDashboard() {
  const admin = S.role === 'admin';
  main.innerHTML = `<h1 class="sr">Dashboard</h1><div class="dash" id="dash"><div id="banner"></div>
  <div class="machine ${admin ? '' : 'view'}">
    ${admin ? `<section class="card control"><div class="card-head"><h2>Engine control</h2>${icon('filter', 20)}</div>
      ${slider('rpm', 'RPM control', 1000, 1500, 10, '1,000', '1,500')}${slider('brake', 'Current brake', 0, 3, 0.1, '0.0', '3%')}
      <div class="pair"><div class="tile"><span class="k">Current RPM</span><span class="v" data-v="rpm"></span></div><div class="tile"><span class="k">Current brake</span><span class="v" data-v="brake"></span></div></div>
      <button class="btn" id="power"></button>
      <button class="emergency" id="emergency"><i></i><span><b>Emergency</b><small>Immediate shutdown</small></span></button></section>` : ''}
    <section class="unit"><div class="title"><div><h2 class="big">Generator Unit</h2><span id="state"></span></div><p>Runtime 2,386 hrs. Last maintenance 12 days ago.</p></div>
      <div class="stage"><div class="both"><img class="grey" src="genset.webp" alt="Cutaway of a diesel engine coupled to a generator" width="1536" height="1024"><img class="live" src="genset.webp" alt="" width="1536" height="1024"></div>
        <svg class="lines" viewBox="0 0 712 546" aria-hidden="true">${CALLOUTS.map(c => `<path d="${c.path}"/><circle cx="${c.at[0]}" cy="${c.at[1]}" r="3.4"/>`).join('')}</svg>
        ${CALLOUTS.map(c => `<div class="callout" data-r="${c.k}" style="left:${c.x / 7.12}%;${c.y > 270 ? `top:${c.y / 5.46}%` : `bottom:${(510 - c.y) / 5.46}%`}"><small>${c.name}</small><span data-v="${c.k}" data-unit="1"></span></div>`).join('')}</div></section>
    <div class="output"><section class="card"><div class="card-head"><h2>Power and performance</h2>${icon('gauge', 20)}</div><div class="grid">${['shaft', 'rpm', 'bmep', 'fuel'].map(metric).join('')}</div></section>
      <section class="card electric"><div class="card-head"><h2>Electrical output</h2>${icon('bolt', 20)}</div><div class="rows">${['volt', 'power', 'apparent', 'reactive', 'pf'].map(k => rowOf(k)).join('')}</div></section></div>
  </div>
  <section class="card gauges" aria-label="Live gauges">${GAUGES.map(([k, name, unit, max, lo, hi]) => `<div class="gauge" data-r="${k}"><svg viewBox="0 0 184 98" aria-hidden="true"><path class="scale" d="${arcPath(84.6, 0, 1)}"/><path class="norm" d="${arcPath(84.6, lo / max, hi / max)}"/><path class="track" d="${arcPath(72.7, 0, 1)}"/><path class="arc" pathLength="100" stroke-dasharray="0 200" d="${arcPath(72.7, 0, 1)}"/></svg><div class="mid"><span data-v="${k}"></span><small>${unit}</small></div><div class="ends"><span>0</span><span>${fmt(max)}</span></div><h3>${name}</h3></div>`).join('')}</section>
  <div class="bottom"><section class="card"><div class="card-head"><h2>Gas analyzer</h2>${icon('gas', 20)}</div><div class="gas">${rowOf('co2')}${rowOf('co')}${rowOf('opacity', 'Opacity')}${rowOf('o2')}${rowOf('nox')}${rowOf('voleff')}</div></section>
    <section class="card"><div class="card-head"><h2>Thermal performance</h2>${icon('flame', 20)}</div><div class="pair">${metric('heat')}${metric('torque')}</div></section></div></div>`;
  cache = null; uiKey = '';
  syncControls(); paint(true);
}

function syncControls() {
  for (const [id, v] of [['rpm', S.targetRpm], ['brake', S.targetBrake]]) {
    const r = $('#' + id), n = $(`#${id}-n`); if (!r) return;
    r.value = v; r.style.setProperty('--p', `${(v - r.min) / (r.max - r.min) * 100}%`);
    if (document.activeElement !== n) n.value = id === 'brake' ? v.toFixed(1) : v;
    r.disabled = n.disabled = S.lost;
  }
}
function setTarget(id, v) {
  if (S.lost || !Number.isFinite(v)) return syncControls();
  if (id === 'rpm') S.targetRpm = clamp(Math.round(v / 10) * 10, 1000, 1500);
  else S.targetBrake = clamp(Math.round(v * 10) / 10, 0, 3);
  syncControls();
}

/* The parts of the dashboard that change with state rather than with every frame. */
let uiKey = '';
function paintState(warn) {
  const key = [S.on, S.tripped, S.lost, warn, S.role, S.rpm < 30].join(); if (key === uiKey) return; uiKey = key;
  const live = S.on && !S.lost;
  $('#dash').classList.toggle('live-on', live); $('#dash').classList.toggle('off', !live);
  $('#state').innerHTML = S.lost ? '<span class="badge bad">No signal</span>' : S.tripped ? '<span class="badge bad">Emergency stop</span>' : !S.on ? `<span class="badge">${S.rpm < 30 ? 'Engine off' : 'Stopping'}</span>` : warn === 'start' ? '<span class="badge ok">Starting</span>' : warn ? '<span class="badge warn">Outside normal range</span>' : '<span class="badge ok">Operational</span>';
  $('#banner').innerHTML = S.lost ? `<div class="banner" role="alert">${icon('offline', 18)}<p>Lost connection to the generator. Values stopped updating at ${S.lostAt}. Check the lab network, then reconnect.</p><button class="btn line" data-act="lose">Reconnect</button></div>`
    : S.tripped ? `<div class="banner" role="alert">${icon('alert', 18)}<p>Emergency stop is active. ${S.role === 'admin' ? 'Make sure the area is clear, then reset it to start the engine again.' : 'An administrator has to reset it before the engine can start.'}</p>${S.role === 'admin' ? '<button class="btn line" data-act="reset">Reset</button>' : ''}</div>` : '';
  $('#banner').hidden = !$('#banner').innerHTML;
  const b = $('#power');
  if (b) { b.className = `btn ${S.on ? 'ink' : 'go'}`; b.disabled = S.lost || S.tripped; b.innerHTML = S.on ? `${icon('stop', 18)}Stop engine` : `${icon('play', 18)}Start engine`; $('#emergency').classList.toggle('hit', S.tripped); }
}

let cache = null, lastText = 0;
function paint(force) {
  if (S.page !== 'dashboard') return;
  const n = S.now, live = S.on && !S.lost, up = live && Math.abs(S.rpm - S.targetRpm) < 25 && Math.abs(S.brake - S.targetBrake) < 0.1;
  cache ??= { arcs: GAUGES.map(g => $(`.gauge[data-r="${g[0]}"] .arc`)), vals: $$('[data-v]'), ranges: $$('[data-r]'), img: $('.stage .live') };
  cache.arcs.forEach((a, i) => a.setAttribute('stroke-dasharray', `${S.lost ? 0 : clamp(n[GAUGES[i][0]] / GAUGES[i][3], 0, 1) * 100} 200`));
  cache.img.style.setProperty('--e', `${(S.lost ? 0 : S.glow) * 116}%`);
  if (!force && S.t - lastText < 0.2) return; lastText = S.t;
  for (const el of cache.vals) {
    const k = el.dataset.v, g = GAUGES.find(x => x[0] === k);
    let s = k === 'brake' ? (S.rpm < 30 ? '0%' : n.brake.toFixed(1) + '%') : k in PARAMS ? fmtParam(k, n[k]) : fmt(n[k], g?.[6]);
    if (el.dataset.unit) s = S.lost ? 'No data' : `${s} ${PARAMS[k]?.unit ?? '°C'}`; else if (S.lost) s = '–';
    if (el.textContent !== s) el.textContent = s;
  }
  let any = false;
  for (const el of cache.ranges) {
    const k = el.dataset.r, g = GAUGES.find(x => x[0] === k), [lo, hi] = el.classList.contains('metric') ? PARAMS[k].range : g ? [g[4], g[5]] : [-Infinity, Infinity];
    /* Compare what is printed, so 139.0 never reads as below 139. */
    const v = +n[k].toFixed(PARAMS[k]?.dp ?? 0), out = up && k !== 'temp' && (v < lo || v > hi);
    el.classList.toggle('out', out); any ||= out;
  }
  paintState(live && !up ? 'start' : any);
}

/* ---------- Engine ---------- */
function step(dt) {
  S.t += dt;
  if (S.lost) return;
  const ease = tau => 1 - Math.exp(-dt / tau);
  S.rpm += ((S.on ? S.targetRpm : 0) - S.rpm) * ease(S.on ? 0.9 : S.tripped ? 0.35 : 1.3);
  S.brake += ((S.on && S.rpm > 850 ? S.targetBrake : 0) - S.brake) * ease(S.on ? 0.7 : 0.4);
  if (!S.on && S.rpm < 6) S.rpm = 0;
  if (S.brake < 0.004) S.brake = 0;
  const torque = brakeTorque(S.brake, S.rpm);
  S.temp += ((S.on ? 62 + 20 * torque / 940 * S.rpm / 1450 : 31) - S.temp) * ease(S.on ? 5 : 14);
  S.glow += ((S.on ? 1 : 0) - S.glow) * ease(S.on ? 0.8 : 0.45);
  S.now = { ...derive({ rpm: S.rpm, torque, temp: S.temp, t: S.t }), brake: S.brake };
  S.now.temp += wobble(S.t, 11) * 0.2;
  if (S.rec?.samples && S.t - S.rec.started >= S.rec.samples.length) S.rec.samples.push(S.now);
}
function startEngine() { S.on = true; paint(true); toast('Engine started'); }
function stopEngine(emergency) {
  const was = S.on; S.on = false; if (emergency) S.tripped = true;
  const saved = S.rec && stopRecording(true); paint(true);
  if (emergency) toast(was ? 'Emergency stop. Engine is shutting down.' : 'Emergency stop is active');
  else if (!saved) toast('Engine stopped');
}
function startRecording() {
  if (S.lost) return toast('Reconnect the generator before recording');
  if (!S.on) return S.role === 'admin' ? toast('Start the engine before recording', 'Start engine', () => { if (S.tripped) return toast('Reset the emergency stop first'); if (S.on) return; go('dashboard'); startEngine(); }) : toast('The engine is off. An administrator has to start it.');
  S.rec = { started: S.t, samples: [S.now] }; drawRec(); toast('Recording started');
}
function stopRecording() {
  const r = S.rec; if (!r) return; S.rec = null;
  const dur = Math.max(1, Math.floor(S.t - r.started)), no = Math.max(...RECORDINGS.map(x => x.no)) + 1;
  /* The run already in progress at page load has no captured start, so it gets a sample profile. */
  const rec = { no, id: `R-${no}`, name: `Recording #${no}`, when: localNow(), by: role().name, dur: r.samples ? r.samples.length - 1 || 1 : dur };
  if (r.samples) { if (r.samples.length < 2) r.samples.push(r.samples[0]); rec.samples = r.samples; rec.dur = r.samples.length - 1; }
  RECORDINGS.unshift(rec); drawRec();
  if (S.page === 'history' || S.page === 'playback') draw();
  toast(`${rec.name} saved, ${mmss(rec.dur)}`, 'Replay', () => { loadRecording(rec, 0, true); go('playback'); });
  return true;
}

/* ---------- Playback ---------- */
const P = { rec: RECORDINGS.find(r => r.no === 125), pick: null, source: 'recording', pos: 252, playing: false, speed: 10, shown: [...DEFAULT_PARAMS], lanes: [] };
function loadRecording(rec, pos = 0, play = false) { P.rec = rec; P.pick = null; P.source = rec.uploaded ? 'upload' : 'recording'; P.pos = pos; P.playing = play; }
const uploads = [];
function drawPlayback() {
  const pool = P.source === 'upload' ? uploads : RECORDINGS;
  main.innerHTML = `<div class="page-head"><div><h1>Performance playback</h1><p>Replay a recorded run and compare parameters on one timeline.</p></div>
    <div class="actions"><button class="btn line" data-act="upload">${icon('upload')}Upload file</button><div class="pop-wrap"><button class="btn line" data-pop="params" aria-expanded="false">${icon('filter')}<span id="param-label">Parameters${P.rec ? `, ${P.shown.length} of 17` : ''}</span></button></div></div></div>
    <section class="card source"><img src="genset.webp" alt="" width="168" height="112"><div class="who"><div><h2>Generator Unit</h2>${S.lost ? '<span class="badge bad">No signal</span>' : S.on ? '<span class="badge ok">Operational</span>' : '<span class="badge">Engine off</span>'}</div><p>Runtime 2,386 hrs. Last maintenance 12 days ago.</p></div>
      <form id="load"><label class="f" style="width:200px">Source<select id="source"><option value="recording">Recording history</option><option value="upload" ${P.source === 'upload' ? 'selected' : ''}>Uploaded files</option></select></label>
      <label class="f" style="width:260px">Recording<select id="pick">${pool.length ? pool.map(r => `<option value="${r.no}" ${(P.pick ?? P.rec?.no) === r.no ? 'selected' : ''}>${esc(r.name)}, ${parseWhen(r.when).text}</option>`).join('') : '<option value="">No uploaded files yet</option>'}</select></label>
      <button class="btn ink" ${pool.length ? '' : 'disabled'}>Load recording</button></form></section>
    <section class="card player" id="player" aria-label="Playback"></section>`;
  drawPlayer();
}
function drawPlayer() {
  const el = $('#player');
  if (!P.rec) { el.innerHTML = `<div class="empty"><span>${icon('playback', 24)}</span><h2>No recording loaded</h2><p>Choose a recording above, or upload a file, to replay it here.</p><button class="btn line" data-act="upload">Upload file</button></div>`; return; }
  const data = samplesFor(P.rec), dur = P.rec.dur, last = data.length - 1;
  P.pos = clamp(P.pos, 0, dur);
  P.lanes = P.shown.filter(k => k in data[0]).map(k => {
    let [lo, hi] = PARAMS[k].lane; const vs = data.map(d => d[k]), a = Math.min(...vs), b = Math.max(...vs);
    const unit = (hi - lo) / 10; if (a < lo) lo = Math.max(0, Math.floor(a / unit) * unit); if (b > hi) hi = Math.ceil(b / unit) * unit;
    const d = 'M' + vs.map((v, i) => `${(i / last * 1000).toFixed(1)} ${(80 - (v - lo) / (hi - lo) * 72).toFixed(1)}`).join('L');
    return { k, lo, hi, d };
  });
  const gap = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find(g => dur / g <= 11) || 1200, ticks = [];
  for (let t = 0; t <= dur; t += gap) ticks.push(t);
  const dp = (k, v) => fmt(v, PARAMS[k].dp && v % 1 > 0.001 ? Math.min(2, PARAMS[k].dp) : 0);
  el.innerHTML = `${P.lanes.length ? `<div class="lanes">${P.lanes.map((l, i) => `<div class="lane"><div class="k">${PARAMS[l.k].group === 'Gas analyzer' ? 'Gas analyzer – ' : ''}${PARAMS[l.k].name}<span><span class="v" data-l="${i}"></span><span class="u">${PARAMS[l.k].unit}</span></span></div><svg viewBox="0 0 1000 88" preserveAspectRatio="none" aria-hidden="true"><path class="rest" d="${l.d}"/><path class="done" d="${l.d}"/></svg><div class="ends"><span>${dp(l.k, l.hi)}</span><span>${dp(l.k, l.lo)}</span></div></div>`).join('')}
      <div class="plot" id="plot">${ticks.map(t => `<i style="left:${t / dur * 100}%"></i>`).join('')}${ticks.filter((t, i) => innerWidth > 640 || i % 2 === 0).map(t => `<b style="left:${t / dur * 100}%">${mmss(t)}</b>`).join('')}<div class="head-line"><span></span></div></div></div>` : `<div class="empty"><h2>No parameters selected</h2><p>Choose at least one in Parameters to draw its line.</p></div>`}
    <div class="transport"><button class="play main" data-act="play"></button><button class="play" data-act="rewind" aria-label="Stop and go back to the start">${icon('stop', 18)}</button><span id="pos"></span><input type="range" id="seek" min="0" max="${dur}" step="any" aria-label="Position"><span class="total">${mmss(dur)}</span><label class="speed">Speed<select id="speed">${[1, 5, 10, 30].map(s => `<option value="${s}" ${s === P.speed ? 'selected' : ''}>${s}x</option>`).join('')}</select></label></div>`;
  /* Grid lines sit under the curves, the playhead above them. */
  paintPlayer(true);
}
let playKey = null;
function paintPlayer(force) {
  const seek = $('#seek'); if (!seek || !P.rec) return;
  const data = samplesFor(P.rec), dur = P.rec.dur, f = P.pos / dur, now = data[Math.round(f * (data.length - 1))];
  seek.value = P.pos; seek.style.setProperty('--p', `${f * 100}%`); seek.setAttribute('aria-valuetext', mmss(P.pos)); $('#pos').textContent = mmss(P.pos);
  $$('.lane .done').forEach(p => p.style.clipPath = `inset(-20px ${100 - f * 100}% -20px 0)`);
  $$('[data-l]').forEach((el, i) => el.textContent = fmtParam(P.lanes[i].k, now[P.lanes[i].k]));
  const h = $('.head-line'); if (h) { h.style.left = `${f * 100}%`; h.firstChild.textContent = mmss(P.pos); }
  if (force || playKey !== P.playing) { playKey = P.playing; const b = $('[data-act=play]'); b.innerHTML = icon(P.playing ? 'pause' : 'play', 20); b.setAttribute('aria-label', P.playing ? 'Pause' : 'Play'); }
}

const csvCell = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v;
const toCsv = rows => rows.map(r => r.map(csvCell).join(',')).join('\n');
function recordingCsv(rec) { const ks = Object.keys(PARAMS), d = samplesFor(rec); return toCsv([['time', ...ks], ...d.map((s, i) => [i, ...ks.map(k => +s[k].toFixed(3))])]); }
let downloads = null;
window.claude?.use?.('downloads').then(d => downloads = d).catch(() => {});
async function saveCsv(filename, text) {
  if (downloads) { try { await downloads.save({ filename, data: text }); return toast(`${filename} saved`); } catch (e) { if (/declin|cancel|denied/i.test(`${e?.code} ${e?.message}`)) return; } }
  showDialog(`<h2>Export ${esc(filename)}</h2><p>Copy the data and paste it into a spreadsheet, or save it as a .csv file.</p><label class="f" style="margin-top:16px">CSV data<textarea readonly id="csv" style="height:200px"></textarea></label><div class="end"><button class="btn line" data-close>Close</button><button class="btn ink" id="copy">Copy data</button></div>`);
  $('#csv').value = text;
  $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(text); dialog.close(); toast('Data copied'); } catch { $('#csv').select(); toast('Press Ctrl or Cmd + C to copy'); } };
}
$('#file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const rows = (await f.text()).trim().split(/\r?\n/).map(l => l.split(',')), head = rows.shift().map(h => h.trim()), ks = head.filter(h => h in PARAMS);
  const samples = rows.slice(0, 20000).map(r => Object.fromEntries(ks.map(k => [k, parseFloat(r[head.indexOf(k)])]))).filter(s => ks.every(k => Number.isFinite(s[k])));
  if (!ks.length || samples.length < 2) return showDialog(`<h2>This file can't be replayed</h2><p>Use a CSV with one row per second and at least one of these column names: ${Object.keys(PARAMS).join(', ')}. A file exported from History works.</p><div class="end"><button class="btn ink" data-close>Close</button></div>`, 'small');
  const rec = { no: -1 - uploads.length, name: f.name, when: localNow(), by: role().name, dur: samples.length - 1, samples, uploaded: true };
  uploads.unshift(rec); loadRecording(rec);
  if (!P.shown.some(k => ks.includes(k))) P.shown = ks.slice(0, 6);
  draw(); toast(`${f.name} loaded`);
};

/* ---------- Lists ---------- */
const PER_PAGE = 8;
const listState = id => S.list[id] ??= { page: 1, q: '', by: '', cls: '', from: '', to: '' };
const has = (q, ...vs) => !q || vs.some(v => String(v).toLowerCase().includes(q.toLowerCase().trim()));
const inDates = (l, w) => (!l.from || w.slice(0, 10) >= l.from) && (!l.to || w.slice(0, 10) <= l.to);
const act = (ic, a, i, label, cls = '') => `<button class="ico ${cls}" data-act="${a}" data-i="${i}" aria-label="${esc(label)}" title="${esc(label)}">${icon(ic)}</button>`;
const crud = (kind, x, i) => S.role === 'admin' ? `<div class="acts">${act('eye', 'view-' + kind, i, `View ${x.name}`)}${act('edit', 'edit-' + kind, i, `Edit ${x.name}`)}${act('trash', 'del-' + kind, i, `Delete ${x.name}`, 'del')}</div>` : `<div class="acts">${act('eye', 'view-' + kind, i, `View ${x.name}`)}</div>`;
const LISTS = {
  play: {
    data: PLAYBACKS, dates: 1, by: ['Performed by', 'All students', () => STUDENTS], find: 'Search by title or student',
    match: (x, l) => inDates(l, x.when) && (!l.by || x.by === l.by) && has(l.q, x.title, x.by),
    cols: ['Date and time', 'Experiment title', 'Performed by', 'Remarks', 'Actions'],
    row: (x, i) => `<td style="font-weight:400">${whenText(x.when)}</td><td>${x.title}</td><td>${person(x.by)}</td><td class="soft wrap">${x.remarks}</td><td><div class="acts">${act('eye', 'replay', i, `Replay ${x.title}`)}${act('download', 'save-play', i, `Download ${x.title}`)}</div></td>`,
  },
  rec: {
    data: RECORDINGS, dates: 1, by: ['Recorded by', 'All lecturers', () => [...new Set(RECORDINGS.map(r => r.by))]], find: 'Search by ID or name',
    match: (x, l) => inDates(l, x.when) && (!l.by || x.by === l.by) && has(l.q, x.id, x.name),
    cols: ['ID', 'Date and time', 'Recording name', 'Recorded by', '>Duration'],
    row: (x, i) => `<td>${x.id}</td><td style="font-weight:400">${whenText(x.when)}</td><td><button class="linkish" data-act="replay-rec" data-i="${i}">${x.name}</button></td><td>${person(x.by)}</td><td class="r" style="font-weight:400">${mmss(x.dur)}</td>`,
  },
  class: {
    data: CLASSES, by: ['Lecturer', 'All lecturers', () => LECTURERS], cls: 1, find: 'Search by class code or name',
    match: (x, l) => (!l.by || x.lecturer === l.by) && (!l.cls || x.code === l.cls) && has(l.q, x.code, x.name),
    cols: ['Code', 'Class name', 'Lecturer', 'Semester / year', 'Schedule', '>Students', 'Actions'],
    row: (x, i) => `<td>${esc(x.code)}</td><td>${esc(x.name)}</td><td>${person(x.lecturer)}</td><td style="font-weight:400">${x.sem} / ${x.year}</td><td style="font-weight:400">${esc(x.time)}</td><td class="r" style="font-weight:400">${x.students}</td><td><div class="acts">${act('eye', 'open-class', i, `Open ${x.name}`)}${act('edit', 'edit-class', i, `Edit ${x.name}`)}</div></td>`,
  },
  users: {
    data: USERS, find: 'Search by username, full name or email', match: (x, l) => has(l.q, x.username, x.name, x.email),
    cols: ['No', 'Full name', 'Username', 'Role', 'Email', 'Status', 'Actions'],
    row: (x, i) => `<td class="soft">${i + 1}</td><td>${person(x.name)}</td><td style="font-weight:400">${esc(x.username)}</td><td style="font-weight:400">${x.role}</td><td class="soft">${esc(x.email)}</td><td>${badge(x.status)}</td><td>${crud('user', x, i)}</td>`,
  },
  device: {
    data: DEVICES, find: 'Search by ID or device name', match: (x, l) => has(l.q, x.id, x.name),
    cols: ['ID', 'Device name', 'Installed', 'Notes', 'Status', 'Actions'],
    row: (x, i) => `<td class="soft">${x.id}</td><td>${esc(x.name)}</td><td style="font-weight:400">${parseWhen(x.installed).text}</td><td class="soft wrap">${esc(x.notes)}</td><td>${badge(x.status)}</td><td>${crud('device', x, i)}</td>`,
  },
};
function listHtml(id, tabs = '') {
  const L = LISTS[id], l = listState(id), opt = (v, cur, t = v) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(t)}</option>`;
  const date = (k, t) => `<label class="f date">${t}<input type="date" id="f-${k}" data-f="${k}" value="${l[k]}"></label>`;
  return `<section class="card list" data-list="${id}">${tabs}<div class="filters">${L.dates ? date('from', 'From') + date('to', 'To') : ''}
    ${L.by ? `<label class="f">${L.by[0]}<select id="f-by" data-f="by">${opt('', l.by, L.by[1])}${L.by[2]().map(n => opt(n, l.by)).join('')}</select></label>` : ''}
    ${L.cls ? `<label class="f">Class<select id="f-cls" data-f="cls">${opt('', l.cls, 'All classes')}${CLASSES.map(c => opt(c.code, l.cls, `${c.code} ${c.name}`)).join('')}</select></label>` : ''}
    <label class="f find">Search<span>${icon('search')}<input type="search" id="f-q" data-f="q" placeholder="${L.find}" value="${esc(l.q)}" autocomplete="off"></span></label></div><div id="rows">${rowsHtml(id)}</div></section>`;
}
function rowsHtml(id) {
  const L = LISTS[id], l = listState(id), hits = L.data.map((x, i) => [x, i]).filter(([x]) => L.match(x, l)), pages = Math.max(1, Math.ceil(hits.length / PER_PAGE));
  l.page = clamp(l.page, 1, pages);
  if (!hits.length) return `<div class="empty"><span>${icon('search', 24)}</span><h2>No results</h2><p>Nothing matches these filters. Try a different word, or clear them.</p><button class="btn line" data-act="clear">Clear filters</button></div>`;
  const from = (l.page - 1) * PER_PAGE, part = hits.slice(from, from + PER_PAGE), step = (p, ic, t) => `<button data-page="${p}" ${p < 1 || p > pages ? 'disabled' : ''} aria-label="${t}">${icon(ic, 16)}</button>`;
  return `<div class="scroll" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${L.cols.map(c => `<th scope="col" ${c[0] === '>' ? 'class="r"' : ''}>${c.replace('>', '')}</th>`).join('')}</tr></thead><tbody>${part.map(([x, i]) => `<tr>${L.row(x, i)}</tr>`).join('')}</tbody></table></div>
    <div class="foot"><span>Showing ${from + 1} to ${from + part.length} of ${hits.length}</span><div class="pages">${step(l.page - 1, 'left', 'Previous page')}${Array.from({ length: pages }, (_, p) => `<button data-page="${p + 1}" ${p + 1 === l.page ? 'aria-current="page"' : ''}>${p + 1}</button>`).join('')}${step(l.page + 1, 'right', 'Next page')}</div></div>`;
}
const redrawRows = () => { const s = $('[data-list]'); if (s) $('#rows').innerHTML = rowsHtml(s.dataset.list); };
const tabsHtml = (group, items) => `<div class="tabs" role="tablist">${items.map(([k, t]) => `<button role="tab" aria-selected="${S.tab[group] === k}" data-tab="${group}:${k}">${t}</button>`).join('')}</div>`;
const pageHead = (h, p, actions = '') => `<div class="page-head"><div><h1>${h}</h1><p>${p}</p></div><div class="actions">${actions}</div></div>`;

const PAGES = {
  dashboard: drawDashboard, playback: drawPlayback,
  history() {
    const rec = S.tab.history === 'rec';
    main.innerHTML = pageHead(rec ? 'Recording history' : 'Playback history', rec ? 'Every generator run recorded in the lab.' : 'Saved playback sessions with their remarks.', `<button class="btn ink" data-act="export">${icon('download')}Export all</button>`)
      + listHtml(S.tab.history, tabsHtml('history', [['play', 'Playback history'], ['rec', 'Recording history']]));
  },
  class() {
    if (S.classCode) return drawClass();
    main.innerHTML = pageHead('Class management', 'Classes, their lecturers and lab schedule.', `<button class="btn ink" data-act="add-class">${icon('plus')}Add class</button>`) + listHtml('class');
  },
  users() { main.innerHTML = pageHead('Users management', 'Everyone who can sign in, with role and status.', S.role === 'admin' ? `<button class="btn ink" data-act="add-user">${icon('plus')}Add user</button>` : '') + listHtml('users'); },
  device() { main.innerHTML = pageHead('Device management', 'Installed devices and their maintenance notes.', `<button class="btn ink" data-act="add-device">${icon('plus')}Add device</button>`) + listHtml('device'); },
  'sign-in'() {
    main.innerHTML = `<div class="signin"><div class="left"><div class="brand">${LOGO}<span><b>Genset Lab</b><small>Generator training</small></span></div>
      <form id="signin" novalidate autocomplete="off"><div><h1>Sign in to the lab</h1><p>Watch the generator live, replay recordings and review experiments.</p></div>
      <label class="f">Demo account<select id="demo-role">${Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${k === S.role ? 'selected' : ''}>${r.label}, ${r.name}</option>`).join('')}</select></label>
      <div class="f"><label for="demo-code">Password</label><span class="pw"><input id="demo-code" type="password" autocomplete="off" value="${DEMO_PASSWORD}"><button type="button" data-act="peek" aria-label="Show password">${icon('eye')}</button></span><em id="pw-err" role="alert"></em></div>
      <button class="btn ink">Sign in</button><p>This is a demo with fictional accounts. The password is already filled in.</p></form></div><div class="pic" role="img" aria-label="Cutaway of the generator"></div></div>`;
  },
};
function drawClass() {
  const c = CLASSES.find(x => x.code === S.classCode); if (!c) { S.classCode = null; return PAGES.class(); }
  const roster = rosterFor(c), leads = c.leads ??= [c.lecturer, LECTURERS.slice(0, 3).find((n, i) => n !== c.lecturer && (c.code !== 'GL-101' || i === 2))];
  const stat = (t, ic, v, s) => `<div class="card"><div class="card-head"><span style="color:var(--secondary)">${t}</span>${icon(ic, 18)}</div><b>${v}</b><small>${s}</small></div>`;
  const li = (n, kind) => `<li><span class="avatar">${esc(initials(n))}</span><span>${esc(n)}<small>${esc(mailOf(n))}</small></span>${kind ? `<button class="ico" style="background:none" data-act="del-student" data-i="${roster.indexOf(n)}" aria-label="Remove ${esc(n)}" title="Remove from class">${icon('x', 16)}</button>` : ''}</li>`;
  const people = S.tab.detail === 'people', log = c.isNew ? [] : PLAYBACKS.slice(0, 6);
  main.innerHTML = `<button class="back" data-act="classes">${icon('back')}Back to class list</button>
    ${pageHead(esc(c.name), `${esc(c.code)}, semester ${c.sem} / ${c.year}, ${esc(c.time)}`, people ? `<button class="btn line" data-act="add-student">${icon('plus')}Add students</button>${S.role === 'admin' ? `<button class="btn ink" data-act="add-lead">${icon('plus')}Add lecturer</button>` : ''}` : '')}
    <div class="stats">${stat('Total students', 'class', c.students, 'Registered in this class')}${stat('Experiments done', 'check', c.isNew ? 0 : 18, 'Completed and saved')}${stat('Active lecturers', 'users', leads.length, 'Responsible for this class')}${stat('Recent activities', 'history', log.length, 'Latest experiment logs')}</div>
    <div class="leads">${leads.map((n, i) => `<div class="card lead"><span class="avatar">${initials(n)}</span><div><h2>${n}</h2><p>Dosen</p></div><div><span>(+62) 812 0000 000${LECTURERS.indexOf(n) === 0 ? 1 : LECTURERS.indexOf(n) === 2 ? 2 : LECTURERS.indexOf(n) === 1 ? 3 : 4}</span><small>${mailOf(n)}</small></div></div>`).join('')}</div>
    <section class="card list">${tabsHtml('detail', [['log', 'Activity log'], ['people', 'Related users']])}${people
      ? `<div class="people"><h3>Lecturers</h3><ul>${leads.map(n => li(n)).join('')}</ul><div class="card-head"><h3>Students</h3>${c.students > 4 ? `<button data-act="all-students">${S.allStudents ? 'Show fewer' : `View all ${c.students}`}${icon('right', 16)}</button>` : ''}</div><ul>${(S.allStudents ? roster : roster.slice(0, 4)).map(n => li(n, 1)).join('')}</ul></div>`
      : !log.length ? '<div class="empty"><h2>No activity yet</h2><p>Experiments saved by this class will show up here.</p></div>' : `<div class="scroll" tabindex="0" role="region" aria-label="Activity log"><table><thead><tr>${['Date and time', 'Experiment title', 'Performed by', 'Remarks', 'Report'].map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${log.map((x, i) => `<tr><td style="font-weight:400">${whenText(x.when)}</td><td>${x.title}</td><td>${person(x.by)}</td><td class="soft wrap">${x.remarks}</td><td>${act('download', 'save-play', i, `Download ${x.title}`)}</td></tr>`).join('')}</tbody></table></div>`}</section>`;
}

/* ---------- Dialogs ---------- */
function showDialog(html, cls = '') { dialog.className = cls; dialog.innerHTML = html; if (!dialog.open) dialog.showModal(); }
dialog.addEventListener('click', e => { if (e.target === dialog && !$('form', dialog) || e.target.closest('[data-close]')) dialog.close(); });
const FORMS = {
  class: { data: CLASSES, title: 'class', fields: [['code', 'Class code', 'e.g. GL-125'], ['name', 'Class name', 'e.g. Fuel Injection'], ['lecturer', 'Lecturer', 'Choose lecturer', LECTURERS, 1], ['sem', 'Semester', 'Choose semester', ['1', '2', '3', '4', '5', '6', '7', '8']], ['year', 'Year', 'Choose year', ['2026', '2027']], ['time', 'Schedule', 'e.g. Mon 09:00–11:00', null, 1]], make: x => ({ students: 0, roster: [], isNew: true, ...x }), key: ['code', 'This class code is already in use.'] },
  user: { data: USERS, title: 'user', fields: [['username', 'Username', 'e.g. galih.n'], ['name', 'Full name', 'e.g. Galih Nugraha'], ['email', 'Email', 'name@gensetlab.id', null, 1], ['role', 'Role', 'Choose role', ['Dosen', 'Mahasiswa']], ['status', 'Status', 'Choose status', ['Active', 'Inactive']]], make: x => x, key: ['username', 'This username is already in use.'] },
  device: { data: DEVICES, title: 'device', fields: [['name', 'Device name', 'e.g. Genset 80 kW', null, 1], ['status', 'Status', 'Choose status', ['Active', 'Inactive'], 1], ['notes', 'Notes', 'Location, purpose or maintenance notes', 'area', 1]], make: x => ({ id: `DV-${String(DEVICES.length + 1).padStart(2, '0')}`, installed: localNow().slice(0, 10), ...x }) },
};
function editForm(kind, i) {
  const F = FORMS[kind], old = i == null ? null : F.data[i], label = old ? 'Save changes' : `Add ${kind}`;
  showDialog(`<div class="card-head"><h2>${old ? 'Edit' : 'Create'} ${kind}</h2><button class="ico" data-close aria-label="Close">${icon('x')}</button></div><form novalidate><div class="fields">${F.fields.map(([k, t, ph, opts, wide]) => {
    const v = old?.[k] ?? '', a = `id="d-${k}" name="${k}" aria-describedby="e-${k}"`;
    return `<div class="f ${wide ? 'wide' : ''}"><label for="d-${k}">${t}</label>${opts === 'area' ? `<textarea ${a} placeholder="${ph}">${esc(v)}</textarea>` : opts ? `<select ${a}><option value="">${ph}</option>${opts.map(o => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<input ${a} placeholder="${ph}" value="${esc(v)}" autocomplete="off">`}<em id="e-${k}"></em></div>`;
  }).join('')}</div><div class="end"><button type="button" class="btn line" data-close>Cancel</button><button class="btn ink">${label}</button></div></form>`);
  $('form', dialog).onsubmit = e => {
    e.preventDefault(); const x = {}; let bad = null;
    for (const [k, t, , opts] of F.fields) {
      const el = e.target.elements[k]; x[k] = el.value.trim();
      let err = opts === 'area' || x[k] ? '' : Array.isArray(opts) ? `Choose a ${t.toLowerCase()}.` : `Enter the ${t.toLowerCase()}.`;
      if (!err && k === 'email' && !/^\S+@\S+\.\S+$/.test(x[k])) err = 'Enter an email like name@gensetlab.id.';
      if (!err && F.key?.[0] === k && F.data.some(o => o !== old && o[k].toLowerCase() === x[k].toLowerCase())) err = F.key[1];
      $('#e-' + k).textContent = err; el.setAttribute('aria-invalid', !!err); if (err) bad ??= el;
    }
    if (bad) return bad.focus();
    if (old) { if (kind === 'class' && x.lecturer !== old.lecturer) delete old.leads; Object.assign(old, x); }
    else { F.data.push(F.make(x)); const id = kind === 'user' ? 'users' : kind; S.list[id] = null; delete S.list[id]; listState(id).page = 999; }
    dialog.close(); draw(); toast(old ? `${x.name} updated` : `${x.name} added`);
  };
}
function viewItem(kind, x) {
  const rows = kind === 'user' ? [['Username', x.username], ['Role', x.role], ['Email', x.email], ['Status', x.status]] : [['ID', x.id], ['Installed', parseWhen(x.installed).text], ['Status', x.status], ['Notes', x.notes || 'No notes']];
  showDialog(`<div class="card-head"><h2>${esc(x.name)}</h2><button class="ico" data-close aria-label="Close">${icon('x')}</button></div><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`, 'small');
}
function confirmDelete(name, kind, body, fn) {
  showDialog(`<span class="warn-ico">${icon('alert', 22)}</span><h2>${kind === 'student' ? 'Remove' : 'Delete'} ${esc(name)}?</h2><p>${body}</p><div class="end"><button class="btn line" data-close autofocus>Cancel</button><button class="btn danger" id="yes">${kind === 'student' ? 'Remove student' : `Delete ${kind}`}</button></div>`, 'small');
  $('#yes').onclick = () => { fn(); dialog.close(); draw(); toast(`${name} ${kind === 'student' ? 'removed from the class' : 'deleted'}`); };
}
function addPeople(c, kind) {
  const pool = USERS.filter(u => kind === 'lead' ? u.role === 'Dosen' && !c.leads.includes(u.name) : u.role === 'Mahasiswa' && !rosterFor(c).includes(u.name)).map(u => u.name), what = kind === 'lead' ? 'lecturer' : 'students';
  if (!pool.length) return showDialog(`<h2>Everyone is already here</h2><p>All ${kind === 'lead' ? 'lecturers' : 'students'} with an account are in this class. Add a new account in Users first.</p><div class="end"><button class="btn ink" data-close>Close</button></div>`, 'small');
  showDialog(`<h2>Add ${what}</h2><p>Choose who joins ${esc(c.name)}.</p><form><div class="params" style="width:auto;padding:12px 0 0">${pool.map((n, i) => `<label style="min-height:40px"><input type="checkbox" value="${i}">${esc(n)}</label>`).join('')}</div><div class="end"><button type="button" class="btn line" data-close>Cancel</button><button class="btn ink">Add ${what}</button></div></form>`, 'small');
  $('form', dialog).onsubmit = e => {
    e.preventDefault(); const add = $$('input:checked', dialog).map(x => pool[x.value]); if (!add.length) return toast('Choose at least one person');
    if (kind === 'lead') c.leads.push(...add); else { c.roster.push(...add); c.students = c.roster.length; }
    dialog.close(); draw(); toast(`${add.length === 1 ? add[0] : add.length + ' people'} added to the class`);
  };
}

/* ---------- Actions ---------- */
const replay = no => { loadRecording(RECORDINGS.find(r => r.no === no), 0, true); go('playback'); };
const ACTIONS = {
  lose() {
    if (S.lost) { S.lost = false; toast('Generator reconnected'); }
    else { S.lost = true; S.lostAt = localNow().slice(11); if (S.rec) stopRecording(); go('dashboard'); }
    if (S.page === 'dashboard') { syncControls(); paint(true); } else draw();
  },
  reset() { S.tripped = false; paint(true); toast('Emergency stop reset. The engine can start again.'); },
  signout: () => go('sign-in'),
  peek(b) { const i = $('#demo-code'), show = i.type === 'password'; i.type = show ? 'text' : 'password'; b.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); },
  upload: () => $('#file').click(),
  play() { if (!P.playing && P.pos >= P.rec.dur) P.pos = 0; P.playing = !P.playing; paintPlayer(); },
  rewind() { P.playing = false; P.pos = 0; paintPlayer(); },
  clear() { const id = $('[data-list]').dataset.list; delete S.list[id]; draw(); $('#f-q').focus(); },
  replay: (_, i) => replay(PLAYBACKS[i].no), 'replay-rec': (_, i) => replay(RECORDINGS[i].no),
  'save-play'(_, i) { const p = PLAYBACKS[i]; saveCsv(`genset-lab-recording-${p.no}.csv`, recordingCsv(RECORDINGS.find(r => r.no === p.no))); },
  export() { S.tab.history === 'rec' ? saveCsv('genset-lab-recordings.csv', toCsv([['id', 'date', 'name', 'recorded_by', 'duration'], ...RECORDINGS.map(r => [r.id, r.when.replace('T', ' '), r.name, r.by, mmss(r.dur)])])) : saveCsv('genset-lab-playbacks.csv', toCsv([['date', 'title', 'performed_by', 'remarks', 'recording'], ...PLAYBACKS.map(p => [p.when.replace('T', ' '), p.title, p.by, p.remarks, 'R-' + p.no])])); },
  classes() { S.classCode = null; draw(true); }, 'open-class'(_, i) { S.classCode = CLASSES[i].code; S.tab.detail = 'log'; S.allStudents = false; draw(true); },
  'all-students'() { S.allStudents = !S.allStudents; draw(); },
  'add-student': () => addPeople(CLASSES.find(c => c.code === S.classCode), 'student'), 'add-lead': () => addPeople(CLASSES.find(c => c.code === S.classCode), 'lead'),
  'del-student'(_, i) { const c = CLASSES.find(x => x.code === S.classCode); confirmDelete(c.roster[i], 'student', 'They lose access to this class. Their account and saved experiments stay.', () => { c.roster.splice(i, 1); c.students = c.roster.length; }); },
  'del-user': (_, i) => confirmDelete(USERS[i].name, 'user', 'Their data will be permanently removed. This action cannot be undone.', () => USERS.splice(i, 1)),
  'del-device': (_, i) => confirmDelete(DEVICES[i].name, 'device', 'The device and its notes will be permanently removed. This action cannot be undone.', () => DEVICES.splice(i, 1)),
  'view-user': (_, i) => viewItem('user', USERS[i]), 'view-device': (_, i) => viewItem('device', DEVICES[i]),
};
for (const k of ['class', 'user', 'device']) { ACTIONS['add-' + k] = () => editForm(k); ACTIONS['edit-' + k] = (_, i) => editForm(k, i); }

document.addEventListener('click', e => {
  const b = e.target.closest('button'), d = b?.dataset || {};
  if (openPop && !e.target.closest('.pop') && b !== openPop) closePop();
  if (!b) return;
  if (d.pop) return togglePop(b);
  if (d.go) return go(d.go);
  if (d.role) { S.role = d.role; closePop(); if (!role().pages.includes(S.page)) return go('dashboard'); draw(); return toast(`Now viewing as ${role().label}`); }
  if (d.act) { if (!d.act.startsWith('peek')) closePop(); return ACTIONS[d.act](b, +d.i); }
  if (d.page) { listState($('[data-list]').dataset.list).page = +d.page; return redrawRows(); }
  if (d.tab) { const [g, k] = d.tab.split(':'); S.tab[g] = k; draw(); return $(`[data-tab="${d.tab}"]`).focus(); }
  if (d.step) { const [id, s] = d.step.split(':'); return setTarget(id, id === 'rpm' ? S.targetRpm + s * 10 : S.targetBrake + s * 0.1); }
  if (d.params) { P.shown = d.params === 'all' ? Object.keys(PARAMS) : [...DEFAULT_PARAMS]; $$('.params input').forEach(i => i.checked = P.shown.includes(i.value)); return paramsChanged(); }
  if (b.id === 'power') return S.on ? stopEngine() : startEngine();
  if (b.id === 'emergency') return S.tripped || stopEngine(true);
  if (b.id === 'rec') return S.rec ? stopRecording() : startRecording();
});
function paramsChanged() { const t = `Parameters, ${P.shown.length} of 17`; $('#param-count').textContent = t; $('#param-label').textContent = t; drawPlayer(); }
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'rpm' || t.id === 'brake') return setTarget(t.id, +t.value);
  if (t.id === 'seek') { P.pos = +t.value; return paintPlayer(); }
  if (t.dataset.f) { const l = listState($('[data-list]').dataset.list); l[t.dataset.f] = t.value; l.page = 1; redrawRows(); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.id === 'rpm-n' || t.id === 'brake-n') { const id = t.id.slice(0, -2); setTarget(id, parseFloat(t.value)); t.value = id === 'brake' ? S.targetBrake.toFixed(1) : S.targetRpm; }
  if (t.id === 'speed') P.speed = +t.value;
  if (t.id === 'source') { P.source = t.value; P.pick = null; draw(); $('#source').focus(); }
  if (t.id === 'pick') P.pick = +t.value;
  if (t.closest('.pop.params')) { P.shown = Object.keys(PARAMS).filter(k => $('#param-' + k).checked); paramsChanged(); }
});
document.addEventListener('submit', e => {
  if (e.target.id === 'load') { e.preventDefault(); const no = +$('#pick').value, rec = [...uploads, ...RECORDINGS].find(r => r.no === no); if (rec) { loadRecording(rec); draw(); toast(`${rec.name} loaded`); } }
  if (e.target.id === 'signin') {
    e.preventDefault(); const pw = $('#demo-code');
    if (pw.value !== DEMO_PASSWORD) { pw.setAttribute('aria-invalid', 'true'); $('#pw-err').textContent = `Wrong password. The demo password is ${DEMO_PASSWORD}.`; return pw.focus(); }
    S.role = $('#demo-role').value; go('dashboard');
  }
});
/* Drag anywhere on the chart to move the playhead. */
let drag = false;
const seekAt = e => { const r = $('#plot').getBoundingClientRect(); P.pos = clamp((e.clientX - r.left) / r.width, 0, 1) * P.rec.dur; paintPlayer(); };
document.addEventListener('pointerdown', e => { if (e.target.closest('#plot')) { drag = true; seekAt(e); } });
document.addEventListener('pointermove', e => { if (drag && $('#plot')) seekAt(e); });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => drag = false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closePop(true);
  if (e.key === ' ' && S.page === 'playback' && P.rec && !dialog.open && !e.target.closest('button,input,select,textarea')) { e.preventDefault(); ACTIONS.play(); }
});

/* ---------- Routing and loop ---------- */
function draw(top) { closePop(); drawHeader(); PAGES[S.page](); document.title = `${LABEL[S.page] || 'Sign in'} · Genset Lab`; if (top) { scrollTo(0, 0); main.focus({ preventScroll: true }); } }
function go(page) {
  if (page === 'class') S.classCode = null;
  if (page !== 'playback' && S.page === 'playback') P.playing = false;
  S.page = page; /* The demo sits inside a case study, so its pages stay out of the visitor's back button. */
  if (location.hash.slice(1) !== page) history.replaceState(null, '', '#' + page); draw(true);
}
const fromHash = () => { const h = location.hash.slice(1); return h === 'sign-in' || role().pages.includes(h) ? h : 'dashboard'; };
addEventListener('hashchange', () => { const p = fromHash(); if (p !== S.page) { if (S.page === 'playback') P.playing = false; S.page = p; S.classCode = null; draw(true); } });

let prev = performance.now(), clock = 0, raf = 0, seen = true;
function frame(t) {
  const dt = Math.min(1, (t - prev) / 1000); prev = t;
  for (let left = dt; left > 0; left -= 0.05) step(Math.min(left, 0.05));
  paint();
  if (S.t - clock > 0.25) { clock = S.t; drawRec(); }
  if (P.playing && P.rec) { P.pos = Math.min(P.rec.dur, P.pos + dt * P.speed); if (P.pos >= P.rec.dur) P.playing = false; if (S.page === 'playback') paintPlayer(); }
  if (seen) raf = requestAnimationFrame(frame);
}
/* Rest while the demo is scrolled out of sight. */
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting === seen) return;
  seen = entry.isIntersecting; cancelAnimationFrame(raf);
  if (seen) { prev = performance.now(); raf = requestAnimationFrame(frame); }
}).observe(document.documentElement);

/* Keep the viewer's place when a new version of the page arrives. */
const KEEP = ['role', 'on', 'tripped', 'targetRpm', 'targetBrake', 'tab', 'classCode'];
const hot = window.claude?.hot;
function start(old) {
  if (old?.s) { for (const k of KEEP) if (k in old.s) S[k] = old.s[k]; for (const [k, list] of [['users', USERS], ['classes', CLASSES], ['devices', DEVICES]]) if (Array.isArray(old[k])) list.splice(0, list.length, ...old[k]); if (!S.on) { S.rpm = S.brake = S.glow = 0; S.temp = 31; S.rec = null; } }
  S.page = fromHash(); step(0.001); draw(); raf = requestAnimationFrame(frame);
}
hot?.snapshot?.(() => ({ s: Object.fromEntries(KEEP.map(k => [k, S[k]])), users: USERS, classes: CLASSES, devices: DEVICES }));
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
