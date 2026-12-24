/* Ground Fault Monitor demo. Views are HTML strings; anything typed or uploaded goes through esc(). */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const app = $('#app'), dialog = $('#dialog'), drawer = $('#drawer');
const PASSWORD = 'fleet-demo';
let DB = makeDb();
let S = { role: 'workshop', crew: 'NG', skip: 0, fired: false, lost: false, lists: {}, range: 'all', span: 12, period: 'month', year: 2026, leak: 'both', live: { depot: '', place: '', n: 6 }, chip: { locos: 'all', reports: 'all' }, q: '', nLocos: 20, draft: null, back: 'm-home' };
let t0 = performance.now(), page = {}, mounts = [], loaded = new Set();

/* ---------- Time, numbers, lookups ---------- */
const clock = () => START + S.skip + (performance.now() - t0);
const p2 = n => String(n).padStart(2, '0');
const hm = t => { const d = new Date(t); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const day = t => { const d = new Date(t); return `${MON[d.getMonth()]} ${d.getDate()}`; };
const full = t => { const d = new Date(t); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${hm(t)}`; };
const isToday = t => day(t) === day(clock());
const ago = t => { const m = Math.max(0, Math.floor((clock() - t) / MIN)); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} d ago`; };
const span = ms => { const m = Math.max(1, Math.round(ms / MIN)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; };
const agoEl = t => `<span data-ago="${t}">${ago(t)}</span>`;
const n0 = n => Math.round(n).toLocaleString('en-US');
const nk = n => n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : n0(n);
const sum = a => a.reduce((x, y) => x + y, 0);
const cap = s => s[0].toUpperCase() + s.slice(1);
const loco = n => DB.locos.find(l => l.name === n);
const event = id => DB.events.find(e => e.id === id);
const openEvent = n => DB.events.find(e => e.loco === n && e.stage < 4);
const place = c => DB.depots.find(d => d.code === c)?.place || PLACES[c] || c;
const crewName = c => (DB.depots.find(d => d.code === c)?.name || TOWN[c] || c) + ' Depot';
const depotOpts = () => DB.depots.map(d => [d.code, d.name]);
const ICON = { normal: 'ok', grounded: 'alert', offline: 'offline' };
const badge = (s, ic) => `<span class="badge ${s}">${ic ? icon(ICON[s], 12) : ''}${cap(s)}</span>`;
const active = a => a ? `<span class="badge normal">${icon('ok', 12)}Active</span>` : '<span class="badge">Inactive</span>';
const amps = l => l.status === 'offline' ? 'No signal' : `${l.amp.toFixed(1)} A`;
const ampEl = l => `<b class="num ${l.status === 'grounded' ? 'red' : l.status === 'offline' ? 'mute' : ''}" data-amp="${esc(l.name)}">${amps(l)}</b>`;
const worst = l => sum(l.tm) ? l.tm.indexOf(Math.max(...l.tm)) : -1;
const btn = (label, a, v = '', cls = '', ic) => `<button class="btn ${cls}" data-a="${a}" data-v="${esc(v)}">${ic ? icon(ic) : ''}${label}</button>`;
const options = (list, v) => list.map(([k, l]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('');
const select = (id, label, all, opts, v) => `<label class="f">${label}<select class="in ${v ? '' : 'any'}" id="${id}">${all ? `<option value="">${all}</option>` : ''}${options(opts, v)}</select></label>`;
const addLog = (who, code, text) => DB.log.unshift({ at: clock(), who, code, text });
const me = () => S.role === 'depot' ? CREW[S.crew] || 'Depot crew' : S.role === 'head' ? 'Head Office' : 'Workshop';
const inbox = () => S.role === 'depot' ? DB.inbox.filter(m => m.to === S.crew) : DB.inbox;
/* The demo opens inside a page of the portfolio, so its screens stay out of the visitor's back button. */
const go = h => { if (location.hash !== '#' + h) history.replaceState(null, '', '#' + h); if (dialog.open) dialog.close(); if (drawer.open) drawer.close(); draw(); };

/* ---------- Toasts, dialogs ---------- */
function toast(html, { action, fn, hold } = {}) {
  const box = $('.ptoasts') || $('#toasts'), el = document.createElement('div');
  el.className = 'toast'; el.innerHTML = `<div style="flex:1">${html}</div>${action ? `<button class="btn">${action}</button>` : ''}<button class="act" aria-label="Dismiss">${icon('x')}</button>`;
  if (action) $('.btn', el).onclick = () => { el.remove(); fn(); };
  $('.act', el).onclick = () => el.remove();
  box.replaceChildren(el); if (!hold) setTimeout(() => el.remove(), action ? 8000 : 4000);
  return el;
}
function show(title, body, foot, small) {
  dialog.className = small ? 'small' : '';
  dialog.innerHTML = `<div class="dh"><h2 id="dt">${title}</h2><button class="act" data-close aria-label="Close">${icon('x')}</button></div><div class="db">${body}</div>${foot ? `<div class="df">${foot}</div>` : ''}`;
  dialog.setAttribute('aria-labelledby', 'dt'); if (!dialog.open) dialog.showModal();
}
function slide(html) { drawer.innerHTML = `<div class="dr">${html}</div>`; if (!drawer.open) drawer.showModal(); drawer.scrollTop = 0; }
for (const d of [dialog, drawer]) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
let downloads = null; window.claude?.use?.('downloads').then(d => downloads = d).catch(() => {});
async function save(filename, text) {
  if (downloads) try { await downloads.save({ filename, data: text }); return toast(`${esc(filename)} saved`); } catch (e) { if (/declin|cancel|denied/i.test(`${e?.code} ${e?.message}`)) return; }
  show('Copy the report', `<label class="f">${esc(filename)}<textarea class="in" id="rep" readonly style="height:260px"></textarea></label>`, '<button class="btn line" data-close>Close</button><button class="btn" id="cp">Copy text</button>');
  $('#rep').value = text;
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(text); dialog.close(); toast('Report copied'); } catch { $('#rep').select(); toast('Press Ctrl or Cmd + C to copy'); } };
}

/* ---------- Charts ---------- */
const bars = (vals, labels, { part, zeros, all } = {}) => { const m = Math.max(...vals, 1), hi = vals.indexOf(m); return `<div class="bars ${vals.length > 8 ? 'many' : ''}" role="img" aria-label="${esc(labels.map((l, i) => `${l} ${n0(vals[i])}`).join(', '))}">${vals.map((v, i) => `<div class="${i === part ? 'part' : ''} ${v || !zeros ? '' : 'zero'} ${all || i === hi || i === part ? 'show' : ''}"><div class="col"><span>${nk(v)}</span><i style="height:${v / m * 84}%"></i></div><div class="lbl">${labels[i]}</div></div>`).join('')}</div>`; };
function niceMax(v) { const p = 10 ** Math.floor(Math.log10(v || 1)); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map(x => x * p).find(x => x >= v) || 10 * p; }
function lines(box, series, labels, { h = 170, max, min = 0, ticks = 2, area, unit = '', dots, fmt = nk } = {}) {
  max = max ?? niceMax(Math.max(4, ...series.flatMap(s => s.v)));
  const paint = () => {
    const w = box.clientWidth; if (!w) return;
    const L = 36, R = 10, T = 10, B = 24, X = i => L + i * (w - L - R) / Math.max(1, labels.length - 1), Y = v => T + (max - v) / (max - min) * (h - T - B), skip = w < 420 && labels.length > 7 ? 2 : 1;
    box.innerHTML = `<svg height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(series.map(s => `${s.n}: ${s.v.map((v, i) => `${labels[i]} ${fmt(v)}`).join(', ')}`).join('. '))}">${Array.from({ length: ticks + 1 }, (_, i) => min + (max - min) * i / ticks).map(v => `<line x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#efeff1"/><text x="${L - 7}" y="${Y(v) + 4}" text-anchor="end">${fmt(v)}</text>`).join('')}${labels.map((l, i) => i % skip ? '' : `<text x="${X(i)}" y="${h - 4}" text-anchor="${l.length > 4 && i === labels.length - 1 ? 'end' : 'middle'}">${l}</text>`).join('')}${area ? `<path d="M${X(0)} ${Y(0)}${series[0].v.map((v, i) => `L${X(i)} ${Y(v)}`).join('')}L${X(labels.length - 1)} ${Y(0)}Z" fill="#18181b" opacity=".07"/>` : ''}${series.map(s => `<path d="M${s.v.map((v, i) => `${X(i)} ${Y(v)}`).join('L')}" fill="none" stroke="${s.c}" stroke-width="${s.thin ? 1.5 : 2}" ${s.dash ? 'stroke-dasharray="4 4"' : ''} stroke-linejoin="round" stroke-linecap="round"/>${dots && !s.dash ? s.v.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="#fff" stroke="${s.c}" stroke-width="2"/>`).join('') : ''}`).join('')}<g class="x"></g></svg><div class="tip" hidden></div>`;
    const tip = $('.tip', box), g = $('.x', box);
    box.onpointermove = e => {
      const i = Math.max(0, Math.min(labels.length - 1, Math.round((e.clientX - box.getBoundingClientRect().left - L) / (w - L - R) * (labels.length - 1))));
      g.innerHTML = `<line x1="${X(i)}" x2="${X(i)}" y1="${T}" y2="${h - B}" stroke="#d4d4d8"/>` + series.map(s => `<circle cx="${X(i)}" cy="${Y(s.v[i])}" r="3.5" fill="#fff" stroke="${s.c}" stroke-width="2"/>`).join('');
      tip.hidden = false; tip.innerHTML = `${labels[i]}${series.map(s => `<span><i class="dot" style="background:${s.tip || s.c}"></i>${esc(s.n)}<b>${fmt(s.v[i])}${unit}</b></span>`).join('')}`;
      tip.style.left = Math.max(0, Math.min(w - tip.offsetWidth, X(i) + (X(i) > w / 2 ? -tip.offsetWidth - 10 : 10))) + 'px';
    };
    box.onpointerleave = () => { tip.hidden = true; g.innerHTML = ''; };
  };
  const ro = new ResizeObserver(paint); ro.observe(box); mounts.push(() => ro.disconnect());
}

/* ---------- Map ---------- */
const MW = 1124, MH = 481.7, OFF = 80;
const pinStatus = c => { const l = DB.locos.filter(x => x.place === c), off = l.filter(x => x.status === 'offline').length; return l.some(x => x.status === 'grounded') ? 'grounded' : off > l.length / 2 ? 'offline' : 'normal'; };
const mapBox = (h, { key, hint, zoom = true, cls = '' } = {}) => `<div class="map ${cls}" id="map" style="height:${h}px"><div class="world"><svg viewBox="0 ${-OFF} ${MW} ${MH}" fill="none">${RAILS.map(([d, a, b]) => `<path d="${d}" stroke="#52525b" stroke-width="${a}" stroke-linecap="round"/><path d="${d}" stroke="#fff" stroke-width="${b}" stroke-dasharray="4.4 4.4"/>`).join('')}<g fill="#fff" stroke="#52525b" stroke-width="2"><circle cx="577" cy="75.5" r="3"/><circle cx="45" cy="73" r="3"/></g></svg>${[['Harbor Bay', 585, 69], ['Cape Lorn', 39, 80], ['Arven Range', 371, 113], ['Mount Sela', 854, 108], ['South Strait', 618, 277, 1], ['North Sea', 450, 17, 1]].map(([t, x, y, sea]) => `<span class="place ${sea ? 'sea' : ''}" style="left:${x / MW * 100}%;top:${(y + OFF) / MH * 100}%">${t}</span>`).join('')}<div id="spots"></div></div>
  ${zoom ? `<div class="zoom"><div><button data-z="1" aria-label="Zoom in">${icon('plus')}</button><button data-z="-1" aria-label="Zoom out">${icon('minus')}</button></div><div><button data-z="0" aria-label="Reset the map">${icon('locate')}</button></div></div>` : ''}
  ${key ? '<div class="key"><span><i class="dot normal"></i>Normal</span><span><i class="dot grounded"></i>Grounded</span><span><i class="dot"></i>Offline</span><span><hr>Rail route</span></div>' : ''}${hint ? '<div class="hint">Drag to explore, pinch to zoom</div>' : ''}</div>`;
function initMap({ cx = MW / 2, cy = 230, z = 1, spots, pinch }) {
  const el = $('#map'); if (!el) return;
  const world = $('.world', el); let s, x, y; const pts = new Map(); let moved = 0, dist = 0;
  if (pinch) el.style.touchAction = 'none';
  $('#spots').innerHTML = spots.map(p => `<div class="spot ${p.side} ${p.on ? 'on' : ''}" style="left:${p.x / MW * 100}%;top:${(p.y + OFF) / MH * 100}%"><button class="pinb" data-a="pin" data-v="${esc(p.v)}" aria-label="${esc(p.label)}, ${p.st}"><i class="${p.st}"></i></button><span class="pinl">${esc(p.label)}</span></div>`).join('');
  const min = () => Math.max(el.clientWidth / MW, el.clientHeight / MH);
  const put = () => { const w = el.clientWidth, h = el.clientHeight; s = Math.max(min(), Math.min(5, s)); x = Math.min(0, Math.max(w - MW * s, x)); y = Math.min(0, Math.max(h - MH * s, y)); Object.assign(world.style, { left: x + 'px', top: y + 'px', width: MW * s + 'px', height: MH * s + 'px' }); };
  const home = () => { s = min() * z; x = el.clientWidth / 2 - cx * s; y = el.clientHeight / 2 - cy * s; put(); };
  const zoomAt = (f, px, py) => { const o = s; s = Math.max(min(), Math.min(5, s * f)); x = px - (px - x) * s / o; y = py - (py - y) * s / o; put(); };
  const at = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  el.onpointerdown = e => { if (e.target.closest('.zoom')) return; pts.set(e.pointerId, at(e)); moved = 0; dist = 0; };
  el.onpointermove = e => {
    if (!pts.has(e.pointerId)) return;
    const a = pts.get(e.pointerId), b = at(e); moved += Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (moved < 5) return; el.setPointerCapture(e.pointerId); el.classList.add('moved'); pts.set(e.pointerId, b);
    if (pts.size === 2) { const [p, q] = [...pts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dist) zoomAt(d / dist, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); dist = d; }
    else { x += b[0] - a[0]; y += b[1] - a[1]; put(); }
  };
  el.onpointerup = el.onpointercancel = e => { pts.delete(e.pointerId); dist = 0; };
  el.addEventListener('click', e => { if (moved > 5) { e.stopPropagation(); moved = 0; return; } const b = e.target.closest('[data-z]'); if (b) { el.classList.add('moved'); +b.dataset.z ? zoomAt(+b.dataset.z > 0 ? 1.5 : 1 / 1.5, el.clientWidth / 2, el.clientHeight / 2) : home(); } }, true);
  el.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey && !pinch) return; e.preventDefault(); zoomAt(Math.exp(-e.deltaY / 300), ...at(e)); }, { passive: false });
  const ro = new ResizeObserver(home); ro.observe(el); mounts.push(() => ro.disconnect());
}
const spotsAll = on => Object.entries(PINS).filter(([c]) => DB.depots.some(d => d.code === c)).map(([c, [x, y, side]]) => ({ x, y, side: side === 'l' ? 'l' : 'r', label: TOWN[c], v: c, st: pinStatus(c), on: c === on }));

/* ---------- Locomotive with traction motor rings ---------- */
const WHEEL = [13.75, 23.6, 33.7, 65.3, 75.6, 85.8];
const train = (vals, hot, act, dim = () => false, extra = '') => `<div class="train">${extra}${WHEEL.map((x, i) => i > 4 ? `<span class="ring none" style="left:${x}%"></span>` : `<button class="ring ${i === hot ? 'hot pulse' : ''} ${dim(i) ? 'off' : ''}" style="left:${x}%" data-a="${act}" data-v="${i + 1}" aria-label="TM${i + 1}, ${n0(vals[i])} ground events"></button>`).join('')}</div>`;
const tms = (vals, hot, act, dim = () => false) => `<div class="tms num">${WHEEL.map((x, i) => i > 4 ? `<span style="left:${x}%" class="off">TM6<b>–</b></span>` : `<button class="${i === hot ? 'hot' : ''} ${dim(i) ? 'off' : ''}" style="left:${x}%" data-a="${act}" data-v="${i + 1}">TM${i + 1}<b><span class="lg">${n0(vals[i])}</span><span class="sm">${nk(vals[i])}</span></b></button>`).join('')}</div>`;

/* ---------- Desktop shell ---------- */
const NAV = [['Overview', [['dashboard', 'Dashboard', 'dashboard'], ['live-monitoring', 'Live Monitoring', 'live'], ['analytics', 'Analytics', 'analytics']]], ['Management', [['depot', 'Depot', 'depot'], ['locomotive', 'Locomotive', 'loco'], ['sensor', 'Sensor', 'sensor'], ['analyzer', 'Analyzer', 'analyzer'], ['activity-log', 'User Activity Log', 'log'], ['user-management', 'User Management', 'users']]]];
const brand = (s, sub) => `<div class="brand">${LOGO(s)}<div><b>Ground Fault Monitor</b><small>${sub}</small></div></div>`;
const ROLE = { workshop: ['NG', 'Northgate Workshop', 'Workshop role'], head: ['HO', 'Head Office', 'Head office role'], depot: ['NG', 'Northgate Depot', 'Depot role, phone app'] };
const nav = cur => `<aside class="side">${brand(30, 'Locomotive fleet')}<nav aria-label="Main">${NAV.map(([g, l]) => `<p>${g}</p>${l.map(([h, t, i]) => `<button data-a="go" data-v="${h}" ${h === cur ? 'aria-current="page"' : ''}>${icon(i)}${t}</button>`).join('')}`).join('')}</nav>
  <div class="who"><div class="pop menu" id="menu" hidden>${Object.entries(ROLE).map(([k, [a, n, r]]) => `<button data-a="role" data-v="${k}"><span class="ava">${a}</span><span><b>${n}</b><small>${r}</small></span>${k === S.role ? icon('check') : ''}</button>`).join('')}<hr><button data-a="newfault">${icon('alert')}<span>Trigger a ground fault</span></button><button data-a="cut">${icon('offline')}<span>${S.lost ? 'Restore' : 'Cut'} the live connection</span></button><button data-a="reset">${icon('log')}<span>Reset demo data</span></button><hr><button data-a="logout">${icon('out')}<span>Log out</span></button></div>
  <button data-a="menu" aria-expanded="false" aria-controls="menu"><span class="ava">${ROLE[S.role][0]}</span><span><b>${ROLE[S.role][1]}</b><small>${ROLE[S.role][2]}</small></span>${icon('updown', 14)}</button></div></aside>`;
const bell = () => `<div class="bellwrap"><button class="bell" data-a="bell" aria-expanded="false" aria-label="Notifications">${icon('bell', 18)}${inbox().some(m => m.unread) ? '<i></i>' : ''}</button><div class="pop inbox" id="inbox" hidden></div></div>`;
const inboxHtml = () => `<header><h2>Notifications</h2><button data-a="readall">Mark all as read</button></header><ul>${inbox().slice(0, 5).map(m => `<li><button class="${m.unread ? 'un' : ''}" data-a="msg" data-v="${m.id}"><span class="tile ${m.kind}">${icon(ICON[m.kind])}</span><span><b>${esc(m.title)}</b><small>${esc(m.sub)}, ${ago(m.at)}</small></span></button></li>`).join('')}</ul><button class="all" data-a="allevents">View all events</button>`;
const head = (title, sub, right = '', crumb = '', under = '') => `<header class="head"><div>${crumb ? `<div class="crumb"><button data-a="go" data-v="${crumb[0]}">${crumb[1]}</button>${icon('right', 12)}<b>${esc(crumb[2])}</b></div>` : ''}<h1 tabindex="-1">${title}</h1>${sub ? `<p class="sub">${sub}</p>` : ''}${under}</div><div>${bell()}${right}</div></header>`;
const shell = (cur, html) => `<div class="shell"><div class="topbar">${LOGO(28)}<b>Ground Fault Monitor</b><button data-a="nav" aria-label="Open menu">${icon('menu', 20)}</button></div>${nav(cur)}<main id="main">${html}</main></div>`;

/* ---------- Dashboard ---------- */
const feedRow = f => { const e = f.ev && event(f.ev), l = loco(f.loco), sev = f.kind !== 'grounded' ? f.kind : f.amp >= 8 ? 'high' : 'mid', done = e?.stage === 4; return `<button class="ev ${done ? 'normal' : sev}" data-a="feed" data-v="${f.ev || f.loco}"><span><b>${esc(f.loco)}</b><b class="num ${done ? '' : sev === 'high' ? 'red' : f.kind === 'offline' ? 'mute' : ''}">${f.kind === 'offline' ? 'No signal' : (done ? e.amp : f.amp).toFixed(1) + ' A'}</b></span><small>${esc(l ? place(l.place) : '')}, ${hm(f.at)} ${day(f.at)}</small>${done ? '<span class="badge normal" style="display:inline-flex">Resolved</span>' : badge(f.kind)}${e && !done && e.stage ? `<span class="badge">${['', 'Acknowledged', 'Assigned', 'In repair'][e.stage]}</span>` : ''}</button>`; };
const monthsAll = () => MON.map((_, m) => sum(DB.locos.map(l => l.months[m])));
function spanData() {
  const m = monthsAll(), n = S.span;
  if (n > 1) return { v: m.slice(-n), l: MON.slice(-n), part: n - 1, sub: `Per month, last ${n} months` };
  const nov = m[10] / 30, dec = m[11] / 9;
  return { v: [nov * 6.3, nov * 7.9, nov * 5 + dec * 2, dec * 7], l: ['Nov 12–18', 'Nov 19–25', 'Nov 26–Dec 2', 'Dec 3–9'], part: 3, sub: 'Per week, last 4 weeks' };
}
const spanCell = () => { const d = spanData(); return `<div class="top"><div><h2>Ground Events</h2><p class="sub s">${d.sub}</p></div><div class="seg" role="group" aria-label="Time span">${[1, 3, 6, 12].map(n => `<button data-a="span" data-v="${n}" aria-pressed="${n === S.span}">${n} Month${n > 1 ? 's' : ''}</button>`).join('')}</div></div>${bars(d.v, d.l, { part: d.part, all: d.v.length < 5 })}`; };
const heroCell = () => { const v = TMS.map((_, t) => sum(DB.locos.map(l => l.tm[t]))), inR = i => S.range === 'all' || (S.range === 'a' ? i < 3 : i > 2), best = v.map((x, i) => inR(i) ? x : -1), hot = best.indexOf(Math.max(...best));
  return `<div class="top"><div><h2>Ground Distribution By Traction Motor</h2><p class="sub s">Click a wheel to open the TM ground details</p></div><label class="sub">Range <select id="range">${options([['all', 'TM1–TM5'], ['a', 'TM1–TM3'], ['b', 'TM4–TM5']], S.range)}</select></label></div>${train(v, hot, 'tm', i => !inR(i), `<span class="most"><i class="dot grounded"></i>Most faults: TM${hot + 1}</span>`)}${tms(v, hot, 'tm', i => !inR(i))}`; };
const COLORS = ['#18181b', '#71717a', '#3e63dd', '#f76b15', '#8e4ec6'];
function dashboard() {
  const total = sum(DB.locos.map(l => sum(l.months))), by = s => DB.locos.filter(l => l.status === s).length, N = DB.locos.length;
  const top = [...DB.locos].sort((a, b) => sum(b.months) - sum(a.months)).slice(0, 6), others = total - sum(top.map(l => sum(l.months))), m = Math.max(others, sum(top[0].months));
  app.innerHTML = shell('dashboard', `${head(S.role === 'head' ? 'Head Office Dashboard' : 'Workshop Dashboard', 'Analyze locomotive performance and trends')}<div class="dash"><div>
    <section class="hero" id="hero">${heroCell()}</section>
    <div class="row2" style="grid-template-columns:2fr 3fr"><section class="cell"><h2>Total Ground Event &amp; Status Summary</h2><p class="sub s">All locomotives, all depots, 2026</p><div class="big num"><b>${n0(total)}</b><span class="sub">ground events</span></div><p class="sub s" style="margin-bottom:7px">Locomotives by current status, ${N} in total</p><div class="bar">${[['normal', '--green'], ['grounded', '--red'], ['offline', '--z300']].map(([s, c]) => `<i style="flex:${by(s)};background:var(${c})"></i>`).join('')}</div><ul class="stat num" style="margin-top:10px">${['normal', 'grounded', 'offline'].map(s => `<li><button data-a="status" data-v="${s}"><i class="dot ${s}"></i><span>${cap(s)}</span><b>${by(s)}</b><small>${Math.round(by(s) / N * 100)}%</small></button></li>`).join('')}</ul></section>
    <section class="cell" id="spanc">${spanCell()}</section></div>
    <div class="row2" style="grid-template-columns:3fr 2fr"><section class="cell"><div class="top"><div><h2>Ground Event Data Trend</h2><p class="sub s">Top 5 locomotives, per month</p></div><button class="link" data-a="go" data-v="analytics">View details</button></div><div class="chart" id="trend"></div><div class="legend">${top.slice(0, 5).map((l, i) => `<button data-a="detail" data-v="${esc(l.name)}"><i class="dot" style="background:${COLORS[i]}"></i>${esc(l.name)}</button>`).join('')}</div></section>
    <section class="cell"><div class="top"><div><h2>Ground Event Distribution</h2><p class="sub s">Top locomotives by events</p></div><button class="link" data-a="go" data-v="analytics">View details</button></div><div class="dist num"><button data-a="go" data-v="analytics"><span class="mute">Others</span><b>${nk(others)}</b><div><i style="width:${others / m * 100}%;background:var(--z300)"></i></div></button>${top.map(l => `<button data-a="detail" data-v="${esc(l.name)}"><span>${esc(l.name)}</span><b>${nk(sum(l.months))}</b><div><i style="width:${sum(l.months) / m * 100}%"></i></div></button>`).join('')}</div></section></div>
  </div><section class="feed"><div class="top"><div><h2>Last Ground Events</h2><p class="sub s">Latest readings from sensors</p></div><button class="link" data-a="allevents">View all</button></div>${DB.feed.slice(0, 9).map(feedRow).join('')}</section></div>`);
  lines($('#trend'), top.slice(0, 5).map((l, i) => ({ n: l.name, v: l.months, c: COLORS[i], tip: i ? COLORS[i] : '#fff', thin: i })), MON, { h: 180 });
}

/* ---------- Live monitoring ---------- */
const liveList = () => DB.locos.filter(l => (!S.live.depot || l.depot === S.live.depot) && (!S.live.place || l.place === S.live.place)).sort((a, b) => ({ grounded: 0, normal: 1, offline: 2 })[a.status] - ({ grounded: 0, normal: 1, offline: 2 })[b.status] || b.amp - a.amp);
const liveCards = () => { const l = liveList(); return l.length ? `<div class="cards">${l.slice(0, S.live.n).map(x => `<article class="card"><div class="top"><div><h2>${esc(x.name)}</h2><p class="sub s">${esc(x.depot)}</p></div>${badge(x.status)}</div><dl><div class="kv"><dt>Location</dt><dd>${esc(place(x.place))}</dd></div><div class="kv"><dt>Leakage</dt><dd>${ampEl(x)}</dd></div><div class="kv"><dt>Last update</dt><dd>${agoEl(x.seen)}</dd></div></dl><button class="link" data-a="locod" data-v="${esc(x.name)}" aria-label="View details for ${esc(x.name)}">View details</button></article>`).join('')}</div>${l.length > S.live.n ? btn(`Show 12 more of ${l.length - S.live.n}`, 'morelive', '', 'line more') : ''}` : `<div class="empty"><span class="tile">${icon('loco')}</span><h2>No locomotives here</h2><p class="sub">Pick another depot or location.</p><div>${btn('Clear filters', 'pin', '', 'line')}</div></div>`; };
function live() {
  app.innerHTML = shell('live-monitoring', `${head('Live Monitoring', 'Track your locomotives here in real time', `<span class="livetag"><i class="dot ${S.lost ? 'warn' : 'normal'}"></i>${S.lost ? `Paused, last update ${hm(S.lostAt)}` : 'Live, updated every minute'}</span>`)}<div class="body">
    ${S.lost ? `<div class="banner" role="alert">${icon('offline', 18)}<div><b>Live data paused</b>We lost the connection to the sensor server at ${hm(S.lostAt)}. Showing the last readings we received.</div>${btn('Retry now', 'retry', '', 'line')}</div>` : ''}
    ${mapBox(300, { key: true, cls: S.lost ? 'lost' : '' })}<div class="filters" style="margin-top:16px">${select('lv-depot', 'Select Depot', 'All Depot', depotOpts(), S.live.depot)}${select('lv-place', 'Select Location', 'All Location', DB.depots.map(d => [d.code, d.place]), S.live.place)}</div><div id="cards">${liveCards()}</div></div>`);
  initMap({ spots: spotsAll(S.live.place) });
}
function locoDrawer(n) {
  const l = loco(n); if (!l) return;
  const note = DB.notes.find(x => x.loco === n), evs = DB.events.filter(e => e.loco === n), hist = evs.flatMap(e => [...(e.stage === 4 ? [{ k: 'normal', t: `Resolved by ${crewName(e.depot)}`, at: e.t[4], a: e.amp, id: e.id }] : []), { k: 'grounded', t: `Fault detected on ${e.tm}`, at: e.at, a: e.first, id: e.id }]);
  if (l.status === 'offline') hist.unshift({ k: 'offline', t: 'Offline, no data', at: l.seen, a: 0 });
  slide(`<div style="display:flex;justify-content:space-between"><div><p class="sub s">Locomotive Detail</p><h1>${esc(n)}</h1></div><button class="close" data-close aria-label="Close">${icon('x')}</button></div><div style="display:flex;gap:8px;align-items:center;margin-top:6px">${badge(l.status, 1)}<span class="sub s">${full(l.seen)}</span></div>
    <div class="read"><p class="sub s">Measurement Summary</p><b class="num ${l.status === 'grounded' ? 'red' : l.status === 'offline' ? 'mute' : ''}">${l.amp.toFixed(1)} A</b><span class="sub s">${l.status === 'offline' ? 'No data from sensor' : l.status === 'grounded' ? 'Above the 5 A limit' : 'Within the normal range'}</span></div>
    <h2>Details</h2><dl>${[['Locomotive Name', n], ['Locomotive ID', l.id], ['Sensor ID', l.sensor], ['Depot', l.depot], ['Installation Place', place(l.place)]].map(([a, b]) => `<div class="kv" style="font-size:13px"><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
    <h2>Recent Ground Events</h2>${hist.length ? `<ul class="hist">${hist.slice(0, 4).map(h => `<li><span class="${h.k === 'grounded' ? 'red' : h.k === 'normal' ? 'green' : 'mute'}">${icon(ICON[h.k])}</span><div><b>${esc(h.t)}</b><small>${full(h.at)}</small></div>${h.id ? `<button class="link" data-a="openev" data-v="${h.id}">${h.a.toFixed(1)} A</button>` : '<b>0.0 A</b>'}</li>`).join('')}</ul>` : '<p class="sub">No ground events in the last 30 days.</p>'}
    <h2 style="display:flex;justify-content:space-between">Last Notes${note ? `<span class="sub s" style="font-weight:400">${full(note.at)}, ${esc(note.depot)}</span>` : ''}</h2>${note ? `<p class="sub">${esc(note.text)}</p><button class="link" style="margin:8px 0 20px -8px;display:flex;align-items:center;gap:6px;align-self:start" data-a="notes" data-v="${esc(n)}">View all notes ${icon('arrow', 13)}</button>` : '<p class="sub" style="margin-bottom:20px">No notes from the depot yet.</p>'}
    ${btn('View Analytics', 'detail', n, 'wide', 'analytics')}`);
}

/* ---------- Tables ---------- */
const act = (ic, a, v, label, del) => `<button class="act ${del ? 'del' : ''}" data-a="${a}" data-v="${esc(v)}" aria-label="${esc(label)}">${icon(ic)}</button>`;
const STAT = { k: 'st', label: 'Status', all: 'All Status', opts: () => [['1', 'Active'], ['0', 'Inactive']], test: (r, v) => +r.active === +v };
const DEP = { k: 'depot', label: 'Depot', all: 'All Depot', opts: depotOpts, test: (r, v) => r.depot === v };
const fStat = { k: 'active', label: 'Status', ph: 'Choose status here...', opts: () => [['1', 'Active'], ['0', 'Inactive']] }, fDep = { k: 'depot', label: 'Depot', ph: 'Choose depot here...', opts: () => DB.depots.map(d => [d.code, `${d.code}, ${d.place}`]) };
const digits = v => /^\d{8,16}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Use 8 to 16 digits.';
const free = (list, k, v, row, what) => DB[list].some(x => x !== row && String(x[k]).toLowerCase() === v.toLowerCase()) ? `${what} already exists.` : '';
const L = {
  depot: { t: 'Depot', sub: 'Overview of depots under Workshop management', db: 'depots', noun: 'depots', pick: 1, ph: 'Search by username, location...', hay: r => `${r.name} ${r.code} ${r.place}`, name: r => r.name,
    f: [{ k: 'loc', label: 'Location Depot', all: 'All Location', opts: () => DB.depots.map(d => [d.code, d.place]), test: (r, v) => r.code === v }, STAT],
    cols: [['Username', r => `<b>${esc(r.name)}</b>`], ['Initial Depot', r => esc(r.code)], ['Location Depot', r => esc(r.place)], ['Locomotives', r => DB.locos.filter(l => l.depot === r.code).length], ['Status', r => active(r.active)]],
    form: [{ k: 'name', label: 'Username', ph: 'Type depot username here...', check: (v, r) => free('depots', 'name', v, r, 'This depot') }, { k: 'code', label: 'Initial Depot', ph: 'Type initial depot here...', check: (v, r) => /^[a-z]{2,3}$/i.test(v) ? free('depots', 'code', v, r, 'This initial') : 'Use 2 or 3 letters.' }, { k: 'place', label: 'Location Depot', ph: 'Type depot location here...', full: 1 }] },
  locomotive: { t: 'Locomotive', sub: 'Detailed locomotive data for Workshop operations', db: 'locos', noun: 'locomotives', ph: 'Search by depot, loco...', hay: r => `${r.name} ${r.depot} ${place(r.depot)}`, name: r => r.name, f: [DEP, STAT],
    cols: [['Locomotive Name', r => `<button class="name" data-a="detail" data-v="${esc(r.name)}">${esc(r.name)}</button>`], ['Depot', r => esc(r.depot)], ['Locomotive ID', r => r.id], ['Analyzer ID', r => esc(r.analyzer)], ['Sensor ID', r => esc(r.sensor)], ['Status', r => active(r.active)]],
    form: [{ k: 'name', label: 'Locomotive Name', ph: 'LK-000', full: 1, check: (v, r) => /^LK-\d{3}$/i.test(v) ? free('locos', 'name', v, r, 'This locomotive') : 'Use LK- and three digits, such as LK-118.' }, { k: 'analyzer', label: 'Analyzer ID', ph: 'Choose analyzer here...', opts: () => DB.analyzers.map(a => [a.id, `${a.id}, ${a.name}`]) }, { k: 'sensor', label: 'Sensor ID', ph: 'Choose sensor here...', opts: () => DB.sensors.map(a => [a.id, a.id]) }, fDep, fStat] },
  sensor: { t: 'Sensor', sub: 'Locomotive sensors for Workshop', db: 'sensors', noun: 'sensors', ph: 'Search by IMEI, GSM...', hay: r => `${r.id} ${r.imei} ${r.gsm}`, name: r => `Sensor ${r.id}`, f: [DEP, STAT],
    cols: [['Sensor ID', r => `<b>${r.id}</b>`], ['IMEI', r => esc(r.imei)], ['Sensor GSM', r => esc(r.gsm)], ['Depot', r => esc(r.depot)], ['Status', r => active(r.active)]], form: [{ k: 'imei', label: 'IMEI', ph: 'Type IMEI here...', check: v => /^\d{15}$/.test(v) ? '' : 'An IMEI has 15 digits.' }, { k: 'gsm', label: 'Sensor GSM', ph: 'Type GSM number here...', check: digits }, fDep, fStat] },
  analyzer: { t: 'Analyzer', sub: 'Analyzer tools for Workshop locomotive diagnostics', db: 'analyzers', noun: 'analyzers', ph: 'Search by analyzer name...', hay: r => `${r.id} ${r.name}`, name: r => r.name, f: [DEP, STAT],
    cols: [['Analyzer ID', r => r.id], ['Analyzer Name', r => `<b>${esc(r.name)}</b>`], ['Depot', r => esc(r.depot)], ['Status', r => active(r.active)]], form: [{ k: 'name', label: 'Analyzer Name', ph: 'Type analyzer name here...', check: (v, r) => free('analyzers', 'name', v, r, 'This analyzer') }, fDep, { ...fStat, full: 1 }] },
  'user-management': { t: 'User Management', one: 'User', sub: 'User access and permissions control within Workshop', db: 'users', noun: 'users', pick: 1, ph: 'Search by username, email...', hay: r => `${r.name} ${r.email} ${r.role}`, name: r => r.name,
    f: [{ k: 'role', label: 'Roles', all: 'All Roles', opts: () => ['Admin', 'Editor', 'Depot crew'].map(x => [x, x]), test: (r, v) => r.role === v }, DEP], cols: [['Username', r => `<b>${esc(r.name)}</b>`], ['Email', r => esc(r.email)], ['Roles', r => `<span class="badge">${esc(r.role)}</span>`], ['No Whatsapp', r => esc(r.wa)]],
    form: [{ k: 'name', label: 'Username', ph: 'Type username here...', check: (v, r) => free('users', 'name', v, r, 'This username') }, { k: 'email', label: 'Email', ph: 'you@fleet.example', check: v => /^\S+@\S+\.\S+$/.test(v) ? '' : 'Type a full email address.' }, { k: 'role', label: 'Roles', ph: 'Choose roles here...', opts: () => ['Admin', 'Editor', 'Depot crew'].map(x => [x, x]) }, fDep, { k: 'wa', label: 'No Whatsapp', ph: 'Type WhatsApp number here...', full: 1, check: digits }] },
  'activity-log': { t: 'User Activity Log', sub: 'Record of user activities within the Workshop system', db: 'log', noun: 'activities', cols: [['Username', r => `<b>${esc(r.code)}</b>`], ['Activity', r => `${esc(r.who)} ${esc(r.text)}`], ['Timestamp', r => full(r.at)]] },
  analytics: { t: 'Analytics', sub: 'Workshop ground analytics', db: 'locos', noun: 'locomotives', noNo: 1, view: 1, ph: 'Search by depot, loco', hay: r => `${r.name} ${r.depot} ${place(r.place)}`, f: [DEP, { k: 'place', label: 'Installation Place', all: 'All Place', opts: () => DB.depots.map(d => [d.code, d.place]), test: (r, v) => r.place === v }, { k: 'st', label: 'Status', all: 'All Status', opts: () => ['normal', 'grounded', 'offline'].map(s => [s, cap(s)]), test: (r, v) => r.status === v }],
    cols: [['Locomotive Name', r => `<button class="name" data-a="detail" data-v="${esc(r.name)}">${esc(r.name)}</button>`], ['Sensor ID', r => esc(r.sensor)], ['Installation Place', r => esc(place(r.place))], ['Depot', r => esc(r.depot)], ['Status', r => badge(r.status, 1)], ['Total Ground Event', r => `<b class="num">${n0(sum(r.months))}</b>`]] },
  tm: { noun: 'locomotives', db: 'locos', ph: 'Search by depot, loco', hay: r => `${r.name} ${r.depot} ${place(r.depot)}`, f: [DEP, { k: 'st', label: 'Status', all: 'All Status', opts: () => ['normal', 'grounded', 'offline'].map(s => [s, cap(s)]), test: (r, v) => r.status === v }], rows: () => [...DB.locos].sort((a, b) => b.tm[page.n - 1] - a.tm[page.n - 1]),
    cols: [['Locomotive Name', r => `<button class="name" data-a="detail" data-v="${esc(r.name)}">${esc(r.name)}</button>`], ['Location Depot', r => esc(place(r.depot))], ['Frequent TM Fault', r => { const t = sum(r.tm) || 1; return r.tm.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(([v, i]) => `TM${i + 1} (${Math.round(v / t * 100)}%)`).join(', '); }], ['TM Fault Count', r => `<b class="num">${n0(r.tm[page.n - 1])}</b>`]] },
};
const st = k => S.lists[k] ||= { q: '', f: {}, page: 1, per: 10, pick: [] };
const rowsOf = k => { const c = L[k], s = st(k); return (c.rows?.() || DB[c.db]).filter(r => (!s.q || c.hay(r).toLowerCase().includes(s.q.toLowerCase())) && (c.f || []).every(f => !s.f[f.k] || f.test(r, s.f[f.k]))); };
function tableHtml(k, wait) {
  const c = L[k], s = st(k), rows = rowsOf(k), all = DB[c.db].length, pages = Math.max(1, Math.ceil(rows.length / s.per)); s.page = Math.min(s.page, pages);
  const from = (s.page - 1) * s.per, cut = rows.slice(from, from + s.per), acts = c.form || c.view, ths = [...(c.pick ? [`<input type="checkbox" data-pickall aria-label="Select all rows on this page" ${cut.length && cut.every(r => s.pick.includes(r.id)) ? 'checked' : ''}>`] : []), ...(c.noNo ? [] : ['No']), ...c.cols.map(x => x[0]), ...(acts ? ['Action'] : [])];
  const filtered = s.q || Object.values(s.f).some(Boolean), nums = [...new Set([1, s.page - 1, s.page, s.page + 1, ...(s.page < 3 ? [2, 3] : []), pages])].filter(n => n > 0 && n <= pages).sort((a, b) => a - b);
  if (!wait && !rows.length) return `<div class="empty"><span class="tile">${icon('search')}</span><h2>No ${c.noun} match${s.q ? ` “${esc(s.q)}”` : ' these filters'}</h2><p class="sub">Check the ${s.q ? 'spelling' : 'filters'}, or clear the filters to see all ${c.noun}.</p><div>${btn('Clear filters', 'clear', k, 'line')}${c.form ? btn(`Add ${c.one || c.t}`, 'add', k) : ''}</div></div>`;
  return `<div class="scroll" tabindex="0" role="region" aria-label="${esc(c.t || 'Locomotives')} table"><table><thead><tr>${ths.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${wait ? Array(6).fill(`<tr>${ths.map(() => '<td><span class="sk"></span></td>').join('')}</tr>`).join('') : cut.map((r, i) => `<tr>${c.pick ? `<td style="width:56px"><input type="checkbox" data-pick="${r.id}" aria-label="Select ${esc(c.name(r))}" ${s.pick.includes(r.id) ? 'checked' : ''}></td>` : ''}${c.noNo ? '' : `<td style="width:64px">${from + i + 1}</td>`}${c.cols.map(x => `<td>${x[1](r)}</td>`).join('')}${c.form ? `<td><div class="acts">${act('edit', 'edit', `${k}|${r.id}`, `Edit ${c.name(r)}`)}${act('trash', 'del', `${k}|${r.id}`, `Delete ${c.name(r)}`, 1)}</div></td>` : c.view ? `<td><div class="acts">${act('eye', 'detail', r.name, `Open analytics for ${r.name}`)}</div></td>` : ''}</tr>`).join('')}</tbody></table></div>
  <div class="foot"><div>${s.pick.length ? `${s.pick.length} of ${all} selected ${btn('Delete selected', 'delmany', k, 'line')}` : `Showing ${cut.length} of ${rows.length}${filtered ? ` matching` : ''} ${c.noun}`}</div><div><label>Rows per page <select id="per">${options([[5, 5], [10, 10], [25, 25]], s.per)}</select></label><button class="pg" data-a="page" data-v="${s.page - 1}" aria-label="Previous page" ${s.page < 2 ? 'disabled' : ''}>${icon('left', 14)}</button>${nums.map((n, i) => `${i && n - nums[i - 1] > 1 ? '<span>…</span>' : ''}<button class="pg" data-a="page" data-v="${n}" ${n === s.page ? 'aria-current="page"' : ''}>${n}</button>`).join('')}<button class="pg" data-a="page" data-v="${s.page + 1}" aria-label="Next page" ${s.page >= pages ? 'disabled' : ''}>${icon('right', 14)}</button></div></div>`;
}
const paintTable = () => { const t = $('#tbl'); if (t) t.innerHTML = tableHtml(page.list); };
function listPage(k, header) {
  const c = L[k], s = st(k);
  const wait = !loaded.has(k); loaded.add(k); page.list = k;
  app.innerHTML = shell(k === 'tm' ? 'dashboard' : k, `${header || head(c.t, c.sub, c.form ? btn(`Add ${c.one || c.t}`, 'add', k, '', 'plus') : k === 'analytics' ? btn('Upload Data Log', 'upload', '', '', 'upload') : '')}<div class="body">${c.f ? `<div class="filters">${c.f.map(f => select('f-' + f.k, f.label, f.all, f.opts(), s.f[f.k])).join('')}<label class="f find">Search${icon('search', 15)}<input class="in" id="q" type="search" placeholder="${c.ph}" value="${esc(s.q)}"></label></div>` : ''}<div class="table" id="tbl" aria-live="polite">${tableHtml(k, wait)}</div></div>`);
  if (wait) setTimeout(() => page.list === k && paintTable(), 420);
}
function formDialog(k, row) {
  const c = L[k], val = f => row ? (f.k === 'active' ? +row.active : row[f.k]) : '';
  show(`${row ? 'Edit' : 'Add'} ${c.one || c.t}`, `<form id="form" class="grid2" novalidate>${c.form.map(f => `<div class="${f.full ? 'full' : ''}"><label class="f">${f.label}${f.opts ? `<select class="in ${row ? '' : 'any'}" id="i-${f.k}"><option value="">${f.ph}</option>${options(f.opts(), val(f))}</select>` : `<input class="in" id="i-${f.k}" placeholder="${f.ph}" value="${esc(val(f))}" autocomplete="off">`}</label><small class="err f" id="e-${f.k}"></small></div>`).join('')}</form>`, `<button class="btn line" data-close>Cancel</button><button class="btn" form="form">${row ? 'Save changes' : `Add ${c.one || c.t}`}</button>`);
  $('#form').onsubmit = e => {
    e.preventDefault(); const out = {}; let bad;
    for (const f of c.form) { const el = $('#i-' + f.k), v = el.value.trim(), err = !v ? `${f.opts ? 'Choose' : 'Type'} the ${f.label.toLowerCase()}.` : f.check?.(v, row) || ''; $('#e-' + f.k).textContent = err; el.setAttribute('aria-invalid', !!err); el.setAttribute('aria-describedby', 'e-' + f.k); if (err) bad ||= el; out[f.k] = f.k === 'active' ? v === '1' : ['analyzer', 'sensor'].includes(f.k) ? +v : f.k === 'code' || k === 'locomotive' && f.k === 'name' ? v.toUpperCase() : v; }
    if (bad) return bad.focus();
    if (row) {
      if (k === 'depot' && row.code !== out.code) for (const t of ['locos', 'sensors', 'analyzers', 'users', 'events', 'notes']) DB[t].forEach(x => { if (x.depot === row.code) x.depot = out.code; if (x.place === row.code) x.place = out.code; });
      if (k === 'locomotive' && row.name !== out.name) for (const t of ['events', 'notes', 'feed', 'inbox']) DB[t].forEach(x => { if (x.loco === row.name) x.loco = out.name; });
      Object.assign(row, out);
    } else { const id = Math.max(0, ...DB[c.db].map(x => x.id)) + 1; DB[c.db].unshift({ id, active: true, ...(k === 'locomotive' ? { place: out.depot, status: 'offline', amp: 0, act: 'Added to the fleet', actAt: clock(), seen: clock(), bay: 'Yard', months: Array(12).fill(0), prev: Array(12).fill(0), tm: [0, 0, 0, 0, 0], worst: 0 } : {}), ...out }); Object.assign(st(k), { q: '', f: {}, page: 1 }); }
    const nm = c.name(row || DB[c.db][0]); addLog(me(), ROLE[S.role][0], `${row ? 'updated' : 'added'} ${nm}`);
    dialog.close(); listPage(k); toast(`${esc(nm)} ${row ? 'saved' : 'added'}`);
  };
}
function remove(k, ids) {
  const c = L[k], list = DB[c.db], gone = list.filter(r => ids.includes(r.id)), busy = k === 'depot' && gone.find(d => DB.locos.some(l => l.depot === d.code));
  if (busy) return show(`${esc(busy.name)} still has locomotives`, `<p class="sub">Move its ${DB.locos.filter(l => l.depot === busy.code).length} locomotives to another depot first, then delete it.</p>`, `<button class="btn line" data-close>Close</button>${btn('View its locomotives', 'depotlocos', busy.code)}`, 1);
  const old = [...list]; DB[c.db] = list.filter(r => !ids.includes(r.id)); st(k).pick = []; paintTable();
  toast(gone.length > 1 ? `${gone.length} ${c.noun} deleted` : `${esc(c.name(gone[0]))} deleted`, { action: 'Undo', fn: () => { DB[c.db] = old; draw(); } });
}

/* ---------- Analytics detail ---------- */
function periodData(l) {
  const src = S.year === 2026 ? l.months : l.prev, other = S.year === 2026 ? l.prev : null, q = a => [0, 3, 6, 9].map(i => sum(a.slice(i, i + 3)));
  return S.period === 'month' ? { v: src, o: other, l: MON } : { v: q(src), o: other && q(other), l: ['Jan–Mar', 'Apr–Jun', 'Jul–Sep', 'Oct–Dec'] };
}
function detail(n) {
  const l = loco(n); if (!l) return missing('This locomotive is not in the list', 'It may have been deleted.', 'analytics', 'Back to Analytics');
  const d = periodData(l), total = sum(d.v), hot = worst(l), notes = DB.notes.filter(x => x.loco === n), r = rng(l.id * 31 + S.year), big = Math.max(...d.v, 1), up = d.v.map(v => v ? +(.4 + v / big * (l.status === 'grounded' ? l.amp - .8 : 4.4) + r() * .4).toFixed(1) : 0), lo = up.map(v => +(v * (.12 + r() * .16)).toFixed(1)), scale = S.year === 2026 ? 1 : sum(l.prev) / (sum(l.months) || 1), tm = l.tm.map(v => v * scale), e = openEvent(n);
  app.innerHTML = shell('analytics', `${head('Analytics', 'Workshop ground analytics', `<div style="display:flex;gap:10px;flex-wrap:wrap"><div style="width:150px">${select('d-loco', 'Select Locomotive', '', DB.locos.map(x => [x.name, x.name]), n)}</div><div style="width:130px">${select('d-period', 'Time Period', '', [['month', 'Monthly'], ['quarter', 'Quarterly']], S.period)}</div><div style="width:110px">${select('d-year', 'Select Year', '', [[2026, 2026], [2025, 2025]], S.year)}</div></div>`, ['analytics', 'Analytics', n])}
  <section class="hero"><div class="top"><div><h2 style="font-size:17px;display:flex;gap:10px;align-items:center">Locomotive ${esc(n)} ${badge(l.status, 1)}</h2><p class="sub s" style="display:flex;gap:6px 18px;margin-top:6px;flex-wrap:wrap"><span style="display:flex;gap:6px">${icon('pin', 14)}Location: ${esc(place(l.place))}</span><span style="display:flex;gap:6px">${icon('depot', 14)}Depot: ${esc(l.depot)}</span></p></div>${e ? btn(`Open event ${e.id}`, 'openev', e.id, 'line') : '<div><h2>Ground Distribution By Traction Motor</h2><p class="sub s">Detail per traction motor, TM1–TM5</p></div>'}</div>${train(tm, hot, 'tm')}${tms(tm, hot, 'tm')}</section>
  <div class="row2" style="grid-template-columns:340px minmax(0,1fr)"><section class="cell"><h2>Total Ground Event</h2><p class="sub s">${esc(n)}, ${S.year}</p><div class="big num"><b>${n0(total)}</b><span class="sub">ground events</span></div>${total ? `<div class="bar">${TMS.map((_, i) => `<i style="flex:${l.tm[i]};background:${i === hot ? 'var(--red)' : ['#18181b', '#52525b', '', '#a1a1aa', '#d4d4d8'][i] || '#71717a'}"></i>`).join('')}</div><div class="legend">${TMS.map((t, i) => `<span><i class="dot" style="background:${i === hot ? 'var(--red)' : ['#18181b', '#52525b', '', '#a1a1aa', '#d4d4d8'][i] || '#71717a'}"></i>${t} ${Math.round(l.tm[i] / sum(l.tm) * 100)}%</span>`).join('')}</div>` : ''}</section><section class="cell"><h2>${S.period === 'month' ? 'Monthly' : 'Quarterly'} Ground Event</h2><p class="sub s">Ground events per ${S.period}</p>${bars(d.v, d.l, { zeros: 1, all: 1, part: S.year === 2026 ? d.v.length - 1 : -1 })}</section></div>
  <div class="row2" style="grid-template-columns:1fr 1fr"><section class="cell"><h2>Ground Event Data Trend</h2><p class="sub s">${S.year === 2026 ? '2026 compared with 2025' : 'Year 2025'}</p><div class="chart" id="c1"></div><div class="legend"><span><i class="dot" style="background:var(--ink)"></i>${S.year}</span>${d.o ? '<span><i class="dot"></i>2025</span>' : ''}</div></section><section class="cell"><div class="top"><div><h2>Ground Leakage Current</h2><p class="sub s">Max and min leakage current (A)</p></div><label class="sr" for="leak">Select leakage</label><select class="in" id="leak" style="width:150px;margin:0">${options([['both', 'Max and min'], ['max', 'Max only'], ['min', 'Min only']], S.leak)}</select></div><div class="chart" id="c2"></div><div class="legend">${S.leak !== 'min' ? '<span><i class="dot" style="background:var(--blue)"></i>Max Leakage Current (A)</span>' : ''}${S.leak !== 'max' ? '<span><i class="dot warn"></i>Min Leakage Current (A)</span>' : ''}</div></section></div>
  <section class="cell" id="notes"><h2>Notes</h2><p class="sub s">Inspection notes from depot for this locomotive</p>${notes.length ? `<div class="cards" style="margin-top:14px">${notes.map(x => `<article class="card"><div class="top" style="border:0;padding:0;margin:0"><b style="font-size:14px;font-weight:600">${esc(x.by)}</b><button class="act" data-a="note" data-v="${x.id}" aria-label="Open this note">${icon('dots')}</button></div><p class="sub s">${esc(x.depot)}, ${esc(place(x.depot))}</p><p style="margin:8px 0 10px">${esc(x.text.length > 130 ? x.text.slice(0, 126).trim() + '…' : x.text)}</p><p class="sub s" style="display:flex;gap:6px;align-items:center">${icon('clock', 13)}${full(x.at)}${x.photos.length ? `<span style="display:flex;gap:4px;margin-left:8px">${icon('clip', 13)}${x.photos.length}</span>` : ''}</p></article>`).join('')}</div>` : '<p class="sub" style="margin-top:12px">No notes yet. The depot crew adds them from the phone app after an inspection.</p>'}</section>
  <section class="cell" style="border:0"><h2>Location</h2><p class="sub s" style="margin-bottom:14px">Last known position of ${esc(n)}, ${agoEl(l.seen)}</p>${mapBox(280)}</section>`);
  const k = d.v.length > 6;
  lines($('#c1'), [{ n: String(S.year), v: d.v, c: '#18181b', tip: '#fff' }, ...(d.o ? [{ n: '2025', v: d.o, c: '#a1a1aa', dash: 1, thin: 1 }] : [])], d.l, { h: 220, ticks: 4, area: 1, dots: 1 });
  lines($('#c2'), [...(S.leak !== 'min' ? [{ n: 'Max', v: up, c: '#3e63dd' }] : []), ...(S.leak !== 'max' ? [{ n: 'Min', v: lo, c: '#f76b15' }] : [])], d.l, { h: 220, ticks: 4, dots: 1, unit: ' A', fmt: v => (+v).toFixed(1), max: niceMax(Math.max(2, ...(S.leak === 'min' ? lo : up))) });
  const p = PINS[l.place]; if (p) initMap({ spots: [{ x: p[0], y: p[1], side: 'r', label: `${n}, ${l.place}`, v: '', st: l.status, on: 1 }] }); else $('#map').outerHTML = '<p class="sub">This depot has no position on the map yet.</p>';
}
const missing = (t, s, h, b) => { app.innerHTML = shell('', `<div class="empty"><span class="tile">${icon('search')}</span><h1>${t}</h1><p class="sub">${s}</p><div>${btn(b, 'go', h)}</div></div>`); };
const thumb = (p, inner = '', cls = '') => { const s = p.url ? `background-image:url('${p.url}')` : p.src ? `background-image:url(${p.src}.webp);background-size:${p.z}px auto;background-position:${p.x}% ${p.y}%` : ''; return `<div class="th ${cls}" style="${s}">${inner}</div>`; };
const noteDialog = x => show(esc(x.loco), `<div style="display:flex;gap:8px;align-items:center;margin-bottom:12px">${badge(x.status)}<span class="sub s">${esc(x.by)}, ${esc(crewName(x.depot))}, ${full(x.at)}</span></div><p style="font-size:14px;line-height:21px;white-space:pre-wrap">${esc(x.text)}</p>${x.photos.length ? `<div class="thumbs">${x.photos.map(p => thumb({ ...p, z: p.z * 1.9 }).replace('class="th', 'class="th big2')).join('')}</div>` : ''}`, '<button class="btn line" data-close>Close</button>', 1);

/* ---------- Data log upload ---------- */
function sampleLog() { const r = rng(7), t = clock(), out = ['time,tm,current_a']; for (let i = 0; i < 240; i++) out.push(`${full(t - (240 - i) * 5 * MIN)},TM${1 + i % 5},${(i % 5 === 2 && i % 4 === 0 ? 5 + r() * 3 : r() * 1.4).toFixed(2)}`); return out.join('\n'); }
function uploadDialog() {
  show('Upload Data Log', `<div style="margin-bottom:16px">${select('up-loco', 'Locomotive', '', DB.locos.map(l => [l.name, l.name]), 'LK-118')}</div><label class="drop" id="drop">${icon('upload', 20)}<b style="font-weight:500">Choose a CSV file or drop it here</b><span class="sub s">Columns: time, tm, current_a. Readings above 5 A count as ground events.</span><input type="file" id="csv" accept=".csv,text/csv" class="sr"></label><p id="upmsg" role="status" style="margin-top:12px"></p>`, `<button class="btn line" id="smp">Use a sample log</button><button class="btn" id="upgo" disabled>Add to locomotive</button>`);
  let hits = null, name = '';
  const take = (text, nm) => {
    const rows = text.trim().split(/\r?\n/).map(x => x.split(',').map(y => y.trim())), h = rows.shift().map(x => x.toLowerCase()), a = h.indexOf('tm'), b = h.indexOf('current_a'), ok = a >= 0 && b >= 0 ? rows.filter(x => /^TM[1-5]$/i.test(x[a]) && isFinite(parseFloat(x[b]))) : [];
    name = nm; hits = ok.length ? [0, 0, 0, 0, 0] : null; ok.forEach(x => { if (parseFloat(x[b]) > 5) hits[+x[a][2] - 1]++; });
    $('#upmsg').innerHTML = hits ? `<span class="note-box info">${icon('report')}${esc(nm)}: ${n0(ok.length)} readings, ${sum(hits)} ground events${sum(hits) ? `, most on TM${hits.indexOf(Math.max(...hits)) + 1}` : ''}.</span>` : `<span class="note-box bad">${icon('alert')}${esc(nm)} has no readable rows. It needs a tm column (TM1 to TM5) and a current_a column.</span>`; $('#upgo').disabled = !hits;
  };
  const read = async f => f && take(await f.text(), f.name), drop = $('#drop');
  $('#csv').onchange = e => read(e.target.files[0]); $('#smp').onclick = () => take(sampleLog(), 'sample-log.csv');
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over'); drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); read(e.dataTransfer.files[0]); };
  $('#upgo').onclick = () => { const l = loco($('#up-loco').value); hits.forEach((v, i) => l.tm[i] += v); l.months[11] += sum(hits); l.act = 'Data log uploaded'; l.actAt = clock(); addLog(me(), ROLE[S.role][0], `uploaded a data log for ${l.name}`); dialog.close(); draw(); toast(`${sum(hits)} ground events added to ${esc(l.name)}`, { action: 'Open analytics', fn: () => go('analytics-' + l.name.toLowerCase()) }); };
}

/* ---------- Ground fault follow-up ---------- */
const STAGES = ['New', 'Acknowledged', 'Assigned', 'In repair', 'Resolved'];
function setStage(e, n, jump) { S.skip += jump * MIN; e.stage = n; e.t[n] = clock(); }
function newFault(name, tm, amp) {
  const l = name ? loco(name) : (x => x[Math.floor(Math.random() * x.length)])(DB.locos.filter(x => x.status === 'normal')); if (!l || l.status === 'grounded') return;
  const i = tm ?? Math.max(0, worst(l)), a = amp ?? +(8 + Math.random() * 3).toFixed(1), at = clock(), id = 'GE-' + (Math.max(...DB.events.map(e => +e.id.slice(3))) + 1);
  Object.assign(l, { status: 'grounded', amp: a, act: 'Fault detected', actAt: at, seen: at }); l.tm[i]++; l.months[11]++;
  DB.events.unshift({ id, loco: l.name, tm: TMS[i], amp: a, first: a, at, stage: 0, t: [at], pri: 'Critical', depot: l.depot, assignee: 'Depot crew on duty', instr: '', checks: [0, 0, 0, 0] });
  DB.feed.unshift({ loco: l.name, kind: 'grounded', amp: a, at, ev: id });
  DB.inbox.unshift({ id: Date.now(), kind: 'grounded', title: `${l.name} grounded on ${TMS[i]}`, sub: `Critical, ${place(l.depot)}`, at, ev: id, unread: true, to: l.depot });
  if (S.role !== 'depot' && !dialog.open && !drawer.open) { if (['dashboard', 'live'].includes(page.name) || page.list === 'analytics') draw(true); }
  toast(`<div style="display:flex;gap:12px;align-items:center"><span class="tile">${icon('alert')}</span><div>Critical: ${esc(l.name)} grounded on ${TMS[i]}<small>${a.toFixed(1)} A at ${esc(place(l.depot))}, just now</small></div></div>`, { action: 'Open event', fn: () => go((S.role === 'depot' ? 'm-event-' : 'event-') + id.toLowerCase()), hold: true });
}
function resolve(e) {
  setStage(e, 4, 15); e.amp = .4; const l = loco(e.loco);
  if (l) Object.assign(l, { status: 'normal', amp: .4, act: 'Marked as repaired', actAt: clock(), seen: clock() });
  addLog(me(), S.crew, `marked ${e.loco} as repaired`);
  DB.feed.unshift({ loco: e.loco, kind: 'normal', amp: .4, at: clock() });
  DB.inbox.unshift({ id: Date.now(), kind: 'normal', title: `${e.loco} resolved by ${crewName(e.depot)}`, sub: '0.4 A after repair', at: clock(), ev: e.id, unread: true, to: e.depot });
}
const steps = e => `<ol class="steps">${STAGES.map((s, i) => `<li class="${i < e.stage || e.stage === 4 ? 'done' : i === e.stage ? 'now' : ''}" ${i === e.stage ? 'aria-current="step"' : ''}><i>${i < e.stage || e.stage === 4 ? icon('check', 11) : i + 1}</i>${s}</li>`).join('')}</ol>`;
function eventPage(id) {
  const e = event(id); if (!e) return missing('This event is not in the list', 'It may belong to an earlier demo session.', 'dashboard', 'Back to Dashboard');
  const l = loco(e.loco), s = e.stage, note = DB.notes.find(x => x.ev === e.id) || (s > 2 && DB.notes.find(x => x.loco === e.loco && x.at > e.at));
  const tl = [['alert', `Ground fault detected on ${e.tm}`, `Sensor ID ${l?.sensor ?? '–'}, ${e.first.toFixed(1)} A, ${full(e.at)}`, 'red'], ['check', 'Acknowledged by Workshop admin'], ['depot', s < 2 ? 'Assigned to a depot' : `Assigned to ${esc(crewName(e.depot))}, ${e.pri.toLowerCase()} priority`], ['note', 'Repair started by depot crew', note ? `${full(e.t[3])}, ${note.photos.length ? `notes and ${note.photos.length} photo${note.photos.length > 1 ? 's' : ''} added` : 'notes added'}` : ''], ['ok', 'Resolved, reading back to normal', s === 4 ? `${e.amp.toFixed(1)} A, ${full(e.t[4])}` : '', 'green']];
  const wait = `<dl>${[['Depot', crewName(e.depot)], ['Assignee', e.assignee], ['Priority', e.pri]].map(([a, b]) => `<div class="kv" style="font-size:13px"><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>${e.instr ? `<div class="note-box info">${esc(e.instr)}</div>` : ''}`;
  const side = [
    () => `<h2>New ${e.pri === 'Critical' ? 'critical ' : ''}event</h2><p class="sub s">Someone needs to own this event. Acknowledging it tells every role it is being handled.</p>${DB.locos.every(x => x.amp <= e.amp) ? `<div class="note-box bad">${icon('alert')}Leakage on ${e.tm} is the highest in the fleet right now.</div>` : ''}<div class="end">${btn('Acknowledge event', 'ack', e.id, '', 'check')}${btn('Open locomotive analytics', 'detail', e.loco, 'line')}</div>`,
    () => `<h2>Assign to a depot</h2><p class="sub s">Send the event to the depot that will inspect and repair the locomotive.</p>${select('a-depot', 'Depot', '', DB.depots.map(d => [d.code, d.name + ' Depot']), e.depot)}${select('a-who', 'Assignee', '', ['Depot crew on duty', CREW[e.depot] || 'Shift lead'].map(x => [x, x]), e.assignee)}${select('a-pri', 'Priority', '', ['Critical', 'Medium', 'Low'].map(x => [x, x]), e.pri)}<label class="f">Instruction<textarea class="in" id="a-instr">${esc(e.instr || `Check ${e.tm} grounded cable and main connector first.`)}</textarea></label><div class="end">${btn('Assign to depot', 'assign', e.id, '', 'depot')}</div>`,
    () => `<h2>Waiting for ${esc(crewName(e.depot))}</h2><p class="sub s">The crew sees this event in the phone app. You will be told when the repair starts.</p>${wait}<div class="end">${btn(`Continue as ${esc(crewName(e.depot))}`, 'ascrew', e.id, '', 'arrow')}${btn('Open locomotive analytics', 'detail', e.loco, 'line')}</div>`,
    () => `<h2>Repair in progress</h2><p class="sub s">${e.checks.filter(Boolean).length} of ${CHECKS.length} checks done by ${esc(crewName(e.depot))}.</p><ul>${CHECKS.map((c, i) => `<li class="kv" style="font-size:13px"><span>${c}</span><b class="${e.checks[i] ? 'green' : 'mute'}">${e.checks[i] ? 'Done' : 'To do'}</b></li>`).join('')}</ul>${note ? `<div class="note-box info" style="font-weight:400;display:block"><b style="font-weight:600">${esc(note.by)}, ${hm(note.at)}</b><br>${esc(note.text)}${note.photos.length ? `<div class="thumbs">${note.photos.map(p => thumb(p)).join('')}</div>` : ''}</div>` : ''}<div class="end">${btn(`Continue as ${esc(crewName(e.depot))}`, 'ascrew', e.id, '', 'arrow')}</div>`,
    () => `<h2>Event resolved</h2><p class="sub s">Closed ${span(e.t[4] - e.at)} after detection. The locomotive is back to Normal.</p><div class="note-box good">${icon('ok')}Latest reading ${e.amp.toFixed(1)} A, normal</div><dl>${[['Handled by', crewName(e.depot)], ['Time to acknowledge', span(e.t[1] - e.at)], ['Time to resolve', span(e.t[4] - e.at)]].map(([a, b]) => `<div class="kv" style="font-size:13px"><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><div class="end">${btn('Download report', 'report', e.id, 'line', 'download')}</div>`,
  ][s]();
  app.innerHTML = shell('dashboard', `${head(`<span style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${esc(e.loco)}, ${e.tm} ground fault ${s === 4 ? `<span class="badge normal">${icon('ok', 12)}Resolved</span>` : `<span class="badge ${e.pri === 'Critical' ? 'grounded' : 'warn'}">${icon('alert', 12)}${e.pri}</span>`}</span>`, '', `<span class="sub s">Opened ${full(e.at)}</span>`, ['dashboard', 'Last Ground Events', `Event #${e.id}`], steps(e))}
  <div class="evp"><div class="body"><div class="facts"><div><span>Leakage current</span><b class="${s === 4 ? 'green' : 'red'}">${e.amp.toFixed(1)} A</b></div><div><span>Traction motor</span><b>${e.tm}</b></div><div><span>Location</span><b>${esc(l ? place(l.place) : '–')}</b></div><div><span>Sensor</span><b>ID ${l?.sensor ?? '–'}</b></div></div><h2>Activity</h2><ol class="tl">${tl.map(([ic, t, sub, c], i) => `<li class="${i <= s ? '' : 'wait'}"><span class="c ${i <= s && c || ''}">${icon(ic)}</span><div><b>${t}</b><small>${i > s ? 'Pending' : sub || full(e.t[i])}</small></div></li>`).join('')}</ol></div><aside>${side}</aside></div>`);
}
const report = e => { const l = loco(e.loco), n = DB.notes.filter(x => x.loco === e.loco && x.at >= e.at); save(`${e.id}-${e.loco}.txt`, [`Ground fault report ${e.id}`, `Locomotive ${e.loco}, ${e.tm}, ${l ? place(l.place) : ''}`, '', `Leakage at detection: ${e.first.toFixed(1)} A`, `Leakage after repair: ${e.amp.toFixed(1)} A`, `Handled by: ${crewName(e.depot)}`, '', ...STAGES.map((s, i) => `${full(e.t[i])}  ${s}`), '', 'Checks', ...CHECKS.map((c, i) => `${e.checks[i] ? 'Done ' : 'Skipped '} ${c}`), '', 'Notes', ...(n.length ? n.map(x => `${full(x.at)}  ${x.by}: ${x.text}`) : ['None']), '', 'Fictional demo data.'].join('\n')); };

/* ---------- Log in ---------- */
function login(forgot, phone) {
  const f = forgot ? `<form id="reset" novalidate>${phone ? '' : `<button type="button" class="link" style="display:flex;gap:6px;align-items:center;justify-self:start" data-a="go" data-v="log-in">${icon('left', 14)}Back to log in</button>`}<div><h1>Reset your password</h1><p class="sub" style="margin-top:4px">Enter the email linked to your account. We will send a link to set a new password.</p></div><label class="f">Email<input class="in" id="mail" type="email" placeholder="you@fleet.example" autocomplete="off"><small class="err" id="merr"></small></label><button class="btn">Send reset link</button><div id="sent" role="status"></div>${phone ? '<button type="button" class="under" style="justify-self:start" data-a="go" data-v="m-log-in">Back to log in</button>' : ''}</form>`
    : `<form id="login" novalidate><div><h1>${phone ? 'Log in to your depot' : 'Welcome back!'}</h1><p class="sub" style="margin-top:4px">${phone ? 'The demo account is filled in for you.' : 'The demo account is filled in. Use rina.s to open the depot phone app.'}</p></div><label class="f">Username<input class="in" id="user" value="${phone ? 'rina.s' : 'admin.fleet'}" autocomplete="off"></label><label class="f">Password<input class="in" id="pass" type="password" value="${PASSWORD}" autocomplete="off"><small class="err" id="perr"></small></label><div style="display:flex;justify-content:space-between;align-items:center"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" checked>Remember me</label><button type="button" class="under" data-a="go" data-v="${phone ? 'm-' : ''}forgot-password">Forgot password?</button></div><button class="btn">Log in</button></form>`;
  if (phone) phoneView(`<div class="pscroll flush"><div class="photo plogin"><div class="brand">${LOGO(32)}<b>Ground Fault Monitor</b></div><h2>Every motor, checked before the next run.</h2></div><div class="pform">${f}</div></div>`, { white: 1 });
  else app.innerHTML = `<div class="login"><div class="photo">${brand(40, 'Locomotive fleet operations')}<div><h2>Catch ground faults on every traction motor before they stop the train.</h2><p>Live leakage readings from every locomotive, for the workshop, head office and every depot.</p></div></div><main class="pane" id="main">${f}</main></div>`;
  if (phone) $('#ph form').style.cssText = 'display:grid;gap:18px';
  const lf = $('#login'), rf = $('#reset');
  if (lf) lf.onsubmit = e => { e.preventDefault(); const u = $('#user').value.trim().toLowerCase(), hit = u === 'admin.fleet' || u === 'head.office' || Object.values(CREW).some(c => c.toLowerCase().replace('. ', '.').replace(' ', '.').replace(/\.$/, '') === u) || u === 'dimas.p'; if (!hit || $('#pass').value !== PASSWORD) { $('#perr').textContent = hit ? `Wrong password. The demo password is ${PASSWORD}.` : 'No demo account with this username. Try admin.fleet, head.office or rina.s.'; $(hit ? '#pass' : '#user').focus(); return; }
    if (u === 'admin.fleet' || u === 'head.office') { S.role = u === 'head.office' ? 'head' : 'workshop'; addLog(me(), ROLE[S.role][0], 'logged in'); go('dashboard'); } else { S.role = 'depot'; S.crew = Object.keys(CREW).find(c => CREW[c].toLowerCase().startsWith(u.split('.')[0])) || 'NG'; addLog(me(), S.crew, 'logged in'); go('m-home'); } };
  if (rf) rf.onsubmit = e => { e.preventDefault(); const ok = /^\S+@\S+\.\S+$/.test($('#mail').value.trim()); $('#merr').textContent = ok ? '' : 'Type a full email address.'; $('#sent').innerHTML = ok ? `<div class="note-box good">${icon('ok')}If the email is registered, a reset link is on its way. This demo sends no email.</div>` : ''; };
}

/* ---------- Depot phone app ---------- */
function phoneView(html, { tab, white, fab } = {}) {
  if (!$('.phone')) { $('#toasts').replaceChildren(); app.innerHTML = `<div class="stage"><div class="aside">${LOGO(40)}<h1 id="asT"></h1><p>Depot crews work on a phone. Events assigned by the Workshop land here, and repairs show up on the Workshop dashboard.</p>${btn('Back to Workshop', 'toworkshop', '', 'line', 'left')}</div><div class="phone"><div class="sbar"><b class="clk"></b><span>5G<i></i></span></div><div id="ph" tabindex="-1"></div><div class="ptoasts" role="status" aria-live="polite"></div><div class="homebar"></div></div></div>`; }
  $('#asT').textContent = crewName(S.crew);
  $('.sbar').classList.toggle('w', !!white); $('.clk').textContent = hm(clock());
  $('#ph').innerHTML = html + (fab || '') + (tab ? `<nav class="tabs" aria-label="Main">${[['home', 'Dashboard', 'dashboard'], ['live', 'Live', 'live'], ['locos', 'Locos', 'loco'], ['reports', 'Reports', 'report']].map(([h, t, i]) => `<button data-a="go" data-v="m-${h}" ${h === tab ? 'aria-current="page"' : ''}>${icon(i, 20)}${t}</button>`).join('')}</nav>` : '');
}
const mHead = t => `<header class="ph"><div><button class="eye" data-a="account">${esc(crewName(S.crew))}${icon('down', 13)}</button><h1>${t}</h1></div><button class="bell" data-a="go" data-v="m-notifications" aria-label="Notifications">${icon('bell', 18)}${inbox().some(m => m.unread) ? '<i></i>' : ''}</button></header>`;
const mBack = (h, eye, t) => `<header class="ph"><button class="bell sq" data-a="go" data-v="${h}" aria-label="Back">${icon('left', 18)}</button><div><span class="eye">${esc(eye)}</span><h1>${esc(t)}</h1></div></header>`;
const mine = () => DB.locos.filter(l => l.depot === S.crew || DB.events.some(e => e.loco === l.name && e.depot === S.crew && e.stage > 1 && e.stage < 4));
const where = l => l.bay === 'Yard' ? 'Yard' : l.bay;
const M = {
  home() {
    const l = mine(), by = s => l.filter(x => x.status === s), g = by('grounded').sort((a, b) => b.amp - a.amp), feed = DB.feed.filter(f => l.some(x => x.name === f.loco)).slice(0, 5);
    phoneView(`<div class="pscroll">${mHead('Today')}<div class="pcard"><p class="sub s">Locomotives at depot</p><div class="big num" style="justify-content:space-between"><b>${l.length}</b><span class="sub s">Updated 1 min ago</span></div><div class="bar">${[['normal', '--green'], ['grounded', '--red'], ['offline', '--z300']].map(([s, c]) => by(s).length ? `<i style="flex:${by(s).length};background:var(${c})"></i>` : '').join('')}</div><div class="legend num" style="gap:6px 14px">${['normal', 'grounded', 'offline'].map(s => `<span style="font-weight:400"><i class="dot ${s}"></i><b style="font-weight:600">${by(s).length}</b> <span class="mute">${cap(s)}</span></span>`).join('')}</div></div>
      <div class="top"><h2>Needs attention</h2><span class="sub">${g.length} grounded</span></div>${g.length ? `<ul class="pl">${g.map(x => { const e = openEvent(x.name); return `<li class="att"><button class="pr" data-a="go" data-v="${e ? 'm-event-' + e.id.toLowerCase() : 'm-loco-' + x.name.toLowerCase()}"><span><b>${esc(x.name)}, ${where(x)}</b><small class="red">${x.amp.toFixed(1)} A${e ? ` on ${e.tm}, ${STAGES[e.stage].toLowerCase()}` : ''}</small></span></button>${btn('Add notes', 'mnote', x.name, 'line')}</li>`; }).join('')}</ul>` : '<p class="sub" style="padding:10px 0">Nothing is grounded. Every motor at this depot reads normal or is offline.</p>'}
      <div class="top"><h2>Latest events</h2><button class="link sub" data-a="go" data-v="m-notifications">See all</button></div>${feed.map(feedRow).join('') || '<p class="sub">No events yet.</p>'}</div>`, { tab: 'home' });
  },
  live() {
    const l = mine().filter(x => x.status !== 'offline').sort((a, b) => b.amp - a.amp), p = PINS[S.crew] || PINS.NG;
    phoneView(`<div class="pscroll">${mHead('Live')}${mapBox(290, { hint: 1, cls: S.lost ? 'lost' : '' })}<div class="top"><h2>At this depot</h2><span class="sub">${l.length} live</span></div><ul class="pl">${l.slice(0, 12).map(x => `<li><button class="pr" data-a="go" data-v="m-loco-${x.name.toLowerCase()}"><i class="dot ${x.status}"></i><span><b>${esc(x.name)}</b><small>${cap(x.status)}, updated ${agoEl(x.seen)}</small></span>${ampEl(x)}${icon('right')}</button></li>`).join('')}</ul>${l.length > 12 ? `<button class="link" style="margin-top:12px" data-a="go" data-v="m-locos">See all locomotives</button>` : ''}</div>`, { tab: 'live' });
    initMap({ cx: p[0], cy: p[1] + OFF - 25, z: 1.25, pinch: 1, spots: spotsAll(S.crew) });
  },
  locos() {
    const l = mine(), n = s => l.filter(x => x.status === s).length;
    phoneView(`<div class="pscroll">${mHead('Locomotives')}<label class="find" style="display:block"><span class="sr">Search loco number</span>${icon('search')}<input class="in" id="mq" type="search" inputmode="search" placeholder="Search loco number" value="${esc(S.q)}"></label><div class="chips" role="group" aria-label="Status">${[['all', `All ${l.length}`], ['grounded', `Grounded ${n('grounded')}`], ['offline', `Offline ${n('offline')}`]].map(([k, t]) => `<button data-a="chip" data-v="locos|${k}" aria-pressed="${S.chip.locos === k}">${t}</button>`).join('')}</div><div id="ml">${M.list()}</div></div>`, { tab: 'locos' });
  },
  list() {
    const l = mine().filter(x => (S.chip.locos === 'all' || x.status === S.chip.locos) && x.name.toLowerCase().includes(S.q.trim().toLowerCase())).sort((a, b) => b.actAt - a.actAt);
    return l.length ? `<ul class="pl">${l.slice(0, S.nLocos).map(x => `<li><button class="pr" data-a="go" data-v="m-loco-${x.name.toLowerCase()}"><span><b>${esc(x.name)}</b><small>${esc(x.act)}, ${ago(x.actAt)}</small></span>${badge(x.status)}${icon('right')}</button></li>`).join('')}</ul>${l.length > S.nLocos ? btn(`Show ${Math.min(20, l.length - S.nLocos)} more`, 'mmore', '', 'line more') : ''}` : `<div class="empty"><span class="tile">${icon('search')}</span><h2>No locomotive found</h2><p class="sub">Check the number or pick another status.</p></div>`;
  },
  loco(n) {
    const l = loco(n); if (!l) return go('m-locos');
    const h = worst(l), m = Math.max(...l.tm, 1), note = DB.notes.find(x => x.loco === n), e = openEvent(n);
    phoneView(`<div class="pscroll"><header class="ph"><button class="bell sq" data-a="go" data-v="m-locos" aria-label="Back to locomotives">${icon('left', 18)}</button><div><h1>${esc(n)}</h1></div>${badge(l.status, 1)}</header><div style="border-radius:14px;overflow:hidden;background:var(--hero);padding:8px 0 4px"><div class="train">${h >= 0 ? `<span class="ring ${l.status === 'grounded' ? 'hot pulse' : ''}" style="left:${WHEEL[h]}%"></span>` : ''}</div></div><div class="mini"><div><span>Leakage</span>${ampEl(l)}</div><div><span>Worst motor</span><b>${h < 0 ? '–' : TMS[h]}</b></div><div><span>Updated</span><b>${agoEl(l.seen)}</b></div></div>
      ${e ? `<div class="warnc" style="margin-bottom:22px"><b>${icon('alert')}Event ${e.id}, ${STAGES[e.stage].toLowerCase()}</b><p>${e.instr ? esc(e.instr) : `${e.first.toFixed(1)} A leakage on ${e.tm}.`}</p>${btn('Open event', 'go', 'm-event-' + e.id.toLowerCase())}</div>` : ''}
      <h2 style="font-size:14px;margin-bottom:6px">Ground events per traction motor</h2><div class="num">${l.tm.map((v, i) => `<div class="tmb ${i === h ? 'red' : ''}"><span>${TMS[i]}</span><div><i style="width:${v / m * 100}%"></i></div><b>${n0(v)}</b></div>`).join('')}</div>
      ${note ? `<p class="sub s" style="display:flex;gap:6px;align-items:center;margin:22px 0 4px">${icon('clock', 13)}Last note, ${day(note.at)}, ${hm(note.at)}</p><p style="line-height:20px">${esc(note.text)}</p>${note.photos.length ? `<div class="thumbs">${note.photos.map(p => thumb(p)).join('')}</div>` : ''}` : '<p class="sub" style="margin-top:22px">No notes yet.</p>'}</div><div class="pfoot">${btn('Add notes', 'mnote', n, '', 'note')}</div>`);
  },
  event(id) {
    const e = event(id); if (!e) return go('m-notifications');
    const l = loco(e.loco), s = e.stage, notes = DB.notes.filter(x => x.loco === e.loco && x.at >= e.at), yours = e.depot === S.crew;
    const sub = ['Detected by sensor', 'Workshop', 'Workshop', `Started by ${e.depot === S.crew ? 'you' : crewName(e.depot)}`, 'Mark when the reading is back to normal'];
    phoneView(`<div class="pscroll">${mBack(S.back, `Event ${e.id}`, `${e.loco}, ${e.tm}`)}<div class="pcard" style="display:flex;justify-content:space-between;align-items:center"><div><p class="sub s">Leakage on ${e.tm}</p><b class="num ${s === 4 ? 'green' : 'red'}" style="font:600 22px/28px Inter,sans-serif">${e.amp.toFixed(1)} A</b></div>${s === 4 ? '<span class="badge normal">Resolved</span>' : badge('grounded')}</div>
      <div class="top"><h2>Progress</h2></div><ol class="prog">${STAGES.map((t, i) => `<li class="${i < s || s === 4 ? 'done' : i === s ? 'now' : 'wait'}"><i>${i < s || s === 4 ? icon('check', 11) : ''}</i><div><b>${['New event', t, s < 2 ? 'Assigned to a depot' : `Assigned to ${esc(crewName(e.depot))}`, t, t][i]}</b><small>${i > s ? (i === 4 ? sub[4] : 'Pending') : i === 4 ? hm(e.t[4]) : `${sub[i]}, ${hm(e.t[i])}`}</small></div></li>`).join('')}</ol>
      ${e.instr && s > 1 ? `<div class="quote"><small>Instruction from Workshop</small>${esc(e.instr)}</div>` : ''}
      ${s > 2 ? `<div class="top"><h2>Repair checklist</h2><span class="sub" id="cc">${e.checks.filter(Boolean).length} of ${CHECKS.length}</span></div>${CHECKS.map((c, i) => `<label class="chk" style="min-height:44px"><input type="checkbox" data-check="${e.id}|${i}" ${e.checks[i] ? 'checked' : ''} ${s === 4 ? 'disabled' : ''}>${c}</label>`).join('')}` : ''}
      <div class="top"><h2>Notes</h2></div>${notes.map(n => `<div class="quote"><small>${esc(n.by)}, ${hm(n.at)}</small>${esc(n.text)}${n.photos.length ? `<div class="thumbs">${n.photos.map(p => thumb(p)).join('')}</div>` : ''}</div>`).join('') || '<p class="sub">No notes for this event yet.</p>'}</div>
      <div class="pfoot">${s === 4 ? btn('See it in Workshop', 'seews', e.id) : btn('Add notes', 'mnote', e.loco, 'line') + (yours && s === 2 ? btn('Start repair', 'start', e.id) : yours && s === 3 ? btn('Mark resolved', 'done', e.id) : btn('Open in Workshop', 'seews', e.id))}</div>`);
  },
  notifications() {
    const list = inbox(), e = DB.events.filter(x => x.depot === S.crew && x.stage === 2 && !x.later).sort((a, b) => b.t[2] - a.t[2])[0];
    phoneView(`<div class="pscroll">${mBack('m-home', crewName(S.crew), 'Notifications')}${e ? `<div class="warnc"><b>${icon('alert')}${esc(e.loco)} assigned to your depot</b><p>${e.first.toFixed(1)} A leakage on ${e.tm}. Assigned by Workshop at ${hm(e.t[2])}${isToday(e.t[2]) ? '' : `, ${day(e.t[2])}`}.</p><div style="display:flex;gap:12px">${btn('Open event', 'go', 'm-event-' + e.id.toLowerCase())}<button class="link" style="margin:0" data-a="later" data-v="${e.id}">Later</button></div></div>` : ''}${list.length ? `<ul class="pl" style="margin-top:10px">${list.map(m => `<li><button class="pr" data-a="msg" data-v="${m.id}"><i class="dot ${m.unread ? 'grounded' : ''}" style="${m.unread ? '' : 'background:none'}"></i><span><b style="font-weight:${m.unread ? 600 : 500}">${esc(m.title)}</b><small>${esc(m.sub)}</small></span><small>${isToday(m.at) ? hm(m.at) : day(m.at)}</small></button></li>`).join('')}</ul>` : '<p class="sub" style="margin-top:16px">No other notifications.</p>'}</div>`);
  },
  reports() {
    const l = DB.notes.filter(n => n.depot === S.crew && (S.chip.reports === 'all' || (S.chip.reports === 'week' ? clock() - n.at < 7 * DAY : n.status === 'grounded')));
    phoneView(`<div class="pscroll" style="padding-bottom:80px">${mHead('Reports')}<div class="chips" style="margin-top:-6px" role="group" aria-label="Filter notes">${[['all', 'All notes'], ['week', 'This week'], ['grounded', 'Grounded']].map(([k, t]) => `<button data-a="chip" data-v="reports|${k}" aria-pressed="${S.chip.reports === k}">${t}</button>`).join('')}</div>${l.length ? `<ul class="pl">${l.map(n => `<li><button class="rep" data-a="note" data-v="${n.id}"><span><b>${esc(n.loco)}</b><small>${day(n.at)}, ${hm(n.at)}</small></span><p>${esc(n.text)}</p>${n.photos.length ? `<small>${icon('clip', 13)}${n.photos.length} photo${n.photos.length > 1 ? 's' : ''}</small>` : ''}</button></li>`).join('')}</ul>` : '<p class="sub" style="margin-top:20px">No notes here yet. Tap Add note after an inspection.</p>'}</div>`, { tab: 'reports', fab: btn('Add note', 'picknote', '', 'fab', 'plus') });
  },
  activity() {
    const l = DB.log.filter(x => x.code === S.crew), g = {}; l.forEach(x => (g[isToday(x.at) ? 'Today' : day(x.at) === day(clock() - DAY) ? 'Yesterday' : day(x.at)] ||= []).push(x));
    phoneView(`<div class="pscroll">${mBack('m-home', crewName(S.crew), 'Activity log')}${Object.entries(g).map(([d, x]) => `<p class="sub s" style="font-weight:500;margin:14px 0 2px">${d}</p><ul class="pl">${x.map(r => `<li style="display:flex;gap:16px;padding:11px 0"><span class="sub num">${hm(r.at)}</span><span><b style="font-weight:600">${r.who === me() ? 'You' : esc(r.who)}</b> ${esc(r.text)}</span></li>`).join('')}</ul>`).join('')}</div>`, { tab: 'home' });
  },
  note(n) {
    const l = loco(n); if (!l) return go('m-reports');
    if (S.draft?.loco !== n) S.draft = { loco: n, status: l.status, text: '', photos: [] };
    const d = S.draft, bad = d.photos.find(p => p.fail);
    phoneView(`<div class="pscroll"><header class="ph"><button class="bell sq" data-a="go" data-v="${S.back}" aria-label="Back">${icon('left', 18)}</button><div><h1 style="font-size:18px">Add notes, ${esc(n)}</h1></div></header><p class="f" style="margin-bottom:6px">Status after inspection</p><div class="seg" role="group" aria-label="Status after inspection">${['normal', 'grounded', 'offline'].map(s => `<button data-a="dstat" data-v="${s}" aria-pressed="${d.status === s}">${cap(s)}</button>`).join('')}</div><label class="f" style="margin-top:20px">Notes<textarea class="in" id="dtext" placeholder="What did you check, and what did you fix?">${esc(d.text)}</textarea><small class="err" id="derr"></small></label>
      <div class="top" style="margin-bottom:2px"><h2 style="font-size:14px">Photos</h2><span class="sub">Optional, ${d.photos.length} of 5</span></div><p class="sub s">Show the fault spot and the fix. JPG or PNG, max 10 MB each.</p><div class="thumbs">${d.photos.map((p, i) => p.fail ? `<button class="th fail" data-a="dretry" data-v="${i}">${icon('alert')}Retry</button>` : thumb(p, p.up < 100 ? `<em>${p.up}%<u><i style="width:${p.up}%"></i></u></em>` : `<button class="rm" data-a="drm" data-v="${i}" aria-label="Remove photo ${i + 1}"><span>${icon('x', 12)}</span></button>`)).join('')}${d.photos.length < 5 ? `<button class="th add" data-a="addphoto">${icon('camera')}Add</button>` : ''}</div>${bad ? `<p class="red" style="display:flex;gap:6px;margin-top:10px;font-size:13px">${icon('alert', 14)}${esc(bad.name)} is over 10 MB. Tap Retry to compress and upload it.</p>` : ''}</div><div class="pfoot">${btn('Save notes', 'dsave')}</div>`);
  },
};
function sheet(title, sub, body) {
  $('.shade')?.remove(); $('.ptoasts').replaceChildren(); const back = document.activeElement, el = document.createElement('div'); el.className = 'shade';
  el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="st"><h2 id="st">${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}${body}<button class="cancel" data-x>Cancel</button></div>`;
  $('.phone').append(el); $('#ph').inert = true; const shut = () => { el.remove(); if ($('#ph')) $('#ph').inert = false; back?.focus?.(); };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-x]') || e.target.closest('[data-a]')) shut(); }); el.onkeydown = e => e.key === 'Escape' && shut(); $('button', el).focus();
}
const sRow = (ic, t, s, a, v = '') => `<button class="pr" data-a="${a}" data-v="${esc(v)}">${icon(ic, 20)}<span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>${icon('right')}</button>`;
/* Photos stay in this browser. Upload progress is simulated; Retry really shrinks the file. */
function addPhoto(blob, name) {
  const d = S.draft, p = { url: URL.createObjectURL(blob), name, up: 0 }; d.photos.push(p);
  if (blob.size > 10485760) { p.fail = true; p.blob = blob; }
  const redraw = () => { if (page.name === 'm-note') { d.text = $('#dtext')?.value ?? d.text; const y = $('.pscroll').scrollTop; M.note(d.loco); $('.pscroll').scrollTop = y; } };
  redraw(); if (!p.fail) { const t = setInterval(() => { p.up = Math.min(100, p.up + 20); redraw(); if (p.up >= 100) clearInterval(t); }, 180); }
}
$('#photo').onchange = e => { const all = [...e.target.files], ok = all.filter(f => /^image\/(jpeg|png)$/.test(f.type)).slice(0, 5 - S.draft.photos.length); e.target.value = ''; if (ok.length < all.length) toast(ok.length ? 'Only JPG or PNG photos, 5 at most' : 'Use a JPG or PNG photo'); ok.forEach(f => addPhoto(f, f.name)); };
async function shrink(p) { const b = await createImageBitmap(p.blob), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return new Promise(r => c.toBlob(r, 'image/jpeg', .85)); }

/* ---------- Actions ---------- */
const A = {
  go: v => { if (/^m-(event|note|loco)-/.test(v) && !/^m-(event|note)-/.test(page.hash || '')) S.back = page.hash || 'm-home'; drawer.close(); go(v); },
  nav: () => $('.shell').classList.toggle('navopen'),
  menu: (v, el) => { const m = $('#menu'); m.hidden = !m.hidden; el.setAttribute('aria-expanded', !m.hidden); },
  bell: (v, el) => { const m = $('#inbox'); m.hidden = !m.hidden; el.setAttribute('aria-expanded', !m.hidden); if (!m.hidden) m.innerHTML = inboxHtml(); },
  readall: () => { inbox().forEach(m => m.unread = false); $('#inbox').innerHTML = inboxHtml(); $('.bell i')?.remove(); },
  msg: v => { const m = DB.inbox.find(x => x.id === +v), ph = S.role === 'depot'; if (!m) return; m.unread = false; if (m.ev && event(m.ev)) A.go((ph ? 'm-event-' : 'event-') + m.ev.toLowerCase()); else if (ph) A.go('m-loco-' + m.loco.toLowerCase()); else { $('#inbox').hidden = true; locoDrawer(m.loco); } },
  role: v => { S.role = v; if (v === 'depot') { S.crew = 'NG'; go('m-home'); } else go('dashboard'); },
  toworkshop: () => { S.role = 'workshop'; go('dashboard'); },
  ascrew: v => { const e = event(v); S.role = 'depot'; S.crew = e.depot; S.back = 'm-home'; go('m-event-' + v.toLowerCase()); },
  seews: v => { S.role = 'workshop'; go('event-' + v.toLowerCase()); },
  logout: () => { addLog(me(), S.role === 'depot' ? S.crew : ROLE[S.role][0], 'logged out'); go(S.role === 'depot' ? 'm-log-in' : 'log-in'); },
  reset: () => { DB = makeDb(); S.skip = 0; t0 = performance.now(); S.fired = S.lost = false; S.lists = {}; S.draft = null; shown = performance.now(); loaded.clear(); draw(); toast('Demo data reset'); },
  newfault: () => { $('#menu').hidden = true; S.lost ? toast('Restore the live connection first') : newFault(); },
  cut: () => { S.lost = !S.lost; S.lostAt = clock(); if (S.lost) go('live-monitoring'); else draw(); },
  retry: (v, el) => { el.disabled = true; el.textContent = 'Connecting…'; setTimeout(() => { S.lost = false; if (page.name === 'live') draw(); toast('Live data is back'); }, 900); },
  tm: v => go('tm-' + v), detail: v => { drawer.close(); dialog.close(); go('analytics-' + v.toLowerCase()); },
  notes: v => { drawer.close(); page.to = 'notes'; go('analytics-' + v.toLowerCase()); setTimeout(() => $('#notes')?.scrollIntoView({ block: 'start' }), 60); },
  status: v => { S.lists.analytics = { q: '', f: { st: v }, page: 1, per: 10, pick: [] }; go('analytics'); },
  span: v => { S.span = +v; $('#spanc').innerHTML = spanCell(); $(`#spanc [data-v="${v}"]`).focus(); },
  feed: v => { const ph = S.role === 'depot'; if (v.startsWith('GE-')) { drawer.close(); A.go((ph ? 'm-event-' : 'event-') + v.toLowerCase()); } else ph ? A.go('m-loco-' + v.toLowerCase()) : locoDrawer(v); },
  allevents: () => { const m = $('#inbox'); if (m) m.hidden = true; slide(`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><h1>All ground events</h1><button class="close" data-close aria-label="Close">${icon('x')}</button></div><p class="sub">${DB.feed.length} readings, newest first</p>${DB.feed.map(feedRow).join('')}`); },
  locod: locoDrawer, openev: v => { drawer.close(); go('event-' + v.toLowerCase()); },
  morelive: () => { S.live.n += 12; $('#cards').innerHTML = liveCards(); },
  pin: v => { if (S.role === 'depot') { if (v !== S.crew) toast(`${esc(TOWN[v])}: ${DB.locos.filter(l => l.place === v).length} locomotives, ${DB.locos.filter(l => l.place === v && l.status === 'grounded').length} grounded`); return; } if (page.name !== 'live') return; S.live = { depot: '', place: S.live.place === v ? '' : v, n: 6 }; $('#lv-place').value = S.live.place; $('#lv-depot').value = ''; liveChanged(); },
  page: v => { st(page.list).page = +v; paintTable(); $('#tbl .pg[aria-current]')?.focus(); },
  clear: v => { Object.assign(st(v), { q: '', f: {}, page: 1 }); draw(true); },
  add: v => formDialog(v), edit: v => { const [k, id] = v.split('|'); formDialog(k, DB[L[k].db].find(r => r.id === +id)); }, del: v => { const [k, id] = v.split('|'); remove(k, [+id]); }, delmany: v => remove(v, st(v).pick),
  depotlocos: v => { dialog.close(); S.lists.locomotive = { q: '', f: { depot: v }, page: 1, per: 10, pick: [] }; go('locomotive'); },
  upload: uploadDialog, note: v => noteDialog(DB.notes.find(n => n.id === +v)),
  ack: v => { const e = event(v); setStage(e, 1, 4); addLog(me(), ROLE[S.role][0], `acknowledged ${e.id}`); draw(true); toast('Event acknowledged'); },
  assign: v => { const e = event(v); Object.assign(e, { depot: $('#a-depot').value, assignee: $('#a-who').value, pri: $('#a-pri').value, instr: $('#a-instr').value.trim() }); setStage(e, 2, 4); addLog('Workshop', e.depot, `assigned ${e.loco} to ${crewName(e.depot)}`); DB.inbox.unshift({ id: Date.now(), kind: 'grounded', title: `${e.loco} assigned to ${crewName(e.depot)}`, sub: `${e.first.toFixed(1)} A on ${e.tm}`, at: clock(), ev: e.id, unread: true, to: e.depot }); draw(true); toast(`Assigned to ${esc(crewName(e.depot))}`); },
  report: v => report(event(v)),
  start: v => { const e = event(v); setStage(e, 3, 18); const l = loco(e.loco); if (l) Object.assign(l, { act: 'Repair in progress', actAt: clock() }); addLog(me(), S.crew, `started the repair of ${e.loco}`); draw(true); toast('Repair started'); },
  done: v => { const e = event(v), left = CHECKS.filter((_, i) => !e.checks[i]); if (!left.length) return A.force(v); sheet(`${left.length} check${left.length > 1 ? 's' : ''} not done`, `${left.join(', ')}. Resolve anyway?`, `<div style="margin-top:16px;display:grid">${btn('Resolve anyway', 'force', v)}</div>`); },
  force: v => { const e = event(v); resolve(e); draw(true); toast(`${esc(e.loco)} is back to normal`); },
  later: v => { event(v).later = true; draw(true); },
  account: () => sheet(esc(crewName(S.crew)), `${esc(me())}, depot crew`, `<div style="margin-top:8px">${sRow('log', 'Activity log', 'What this depot did', 'go', 'm-activity')}${sRow('analytics', 'Switch to Workshop', 'The desktop dashboard', 'toworkshop')}${sRow('out', 'Log out', '', 'logout')}</div>`),
  chip: v => { const [k, x] = v.split('|'); S.chip[k] = x; S.nLocos = 20; draw(true); $(`[data-v="${v}"]`)?.focus(); },
  mmore: () => { S.nLocos += 20; $('#ml').innerHTML = M.list(); },
  mnote: v => A.go('m-note-' + v.toLowerCase()),
  picknote: () => sheet('Which locomotive?', 'Pick the one you inspected.', `<div style="margin-top:8px">${mine().sort((a, b) => b.actAt - a.actAt).slice(0, 7).map(l => sRow('loco', esc(l.name), esc(l.act), 'mnote', l.name)).join('')}</div>`),
  dstat: v => { S.draft.text = $('#dtext').value; S.draft.status = v; $$('.seg [data-a=dstat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
  drm: v => { S.draft.text = $('#dtext').value; S.draft.photos.splice(+v, 1); M.note(S.draft.loco); },
  dretry: async v => { const p = S.draft.photos[+v]; S.draft.text = $('#dtext').value; try { const b = await shrink(p); S.draft.photos.splice(+v, 1); addPhoto(b, p.name); } catch { toast('This photo could not be read. Pick another one.'); } },
  addphoto: () => { S.draft.text = $('#dtext').value; const n = 5 - S.draft.photos.length; sheet('Add photo', `You can add ${n} more. JPG or PNG, max 10 MB.`, `<div style="margin-top:8px">${sRow('camera', 'Take photo', 'Use the camera', 'pick', 'cam')}${sRow('image', 'Choose from gallery', `Pick up to ${n} photo${n > 1 ? 's' : ''}`, 'pick', 'gal')}${sRow('report', 'Browse files', 'From device storage', 'pick', 'file')}${sRow('loco', 'Use a sample photo', 'For trying the demo', 'pick', 'sample')}</div>`); },
  pick: async v => { if (v === 'sample') { const d = S.draft, im = new Image(); im.src = d.photos.length % 2 ? 'depot.webp' : 'loco.webp'; const p = d.photos.length % 2 ? { src: 'depot', x: 23, y: 72, z: 290 } : { src: 'loco', x: 36, y: 82, z: 520 }; d.photos.push({ ...p, name: 'sample.jpg', up: 0 }); const q = d.photos.at(-1), t = setInterval(() => { q.up += 20; if (page.name === 'm-note') { d.text = $('#dtext').value; M.note(d.loco); } if (q.up >= 100) clearInterval(t); }, 180); return; } const f = $('#photo'); if (v === 'cam') f.setAttribute('capture', 'environment'); else f.removeAttribute('capture'); f.multiple = v !== 'cam'; f.click(); },
  dsave: () => {
    const d = S.draft, l = loco(d.loco); d.text = $('#dtext').value.trim();
    if (!d.text) { $('#derr').textContent = 'Write what you checked before saving.'; return $('#dtext').focus(); }
    if (d.photos.some(p => p.fail || p.up < 100)) return toast(d.photos.some(p => p.fail) ? 'Retry or remove the failed photo first' : 'Wait for the photos to finish uploading');
    const e = openEvent(d.loco), id = Math.max(0, ...DB.notes.map(n => n.id)) + 1; if (e?.stage === 3) S.skip += 20 * MIN;
    DB.notes.unshift({ id, loco: d.loco, depot: S.crew, by: me(), at: clock(), text: d.text, status: d.status, photos: d.photos, ev: e?.id });
    addLog(me(), S.crew, `added notes to ${d.loco}`); l.act = 'Notes added'; l.actAt = clock();
    let msg = 'Notes saved';
    if (e && d.status !== 'grounded') msg = 'Notes saved. Close the event with Mark resolved.'; else if (!e && d.status !== l.status) { l.status = d.status; l.amp = d.status === 'offline' ? 0 : d.status === 'normal' ? .4 : 5.2; }
    S.draft = null; go(e ? 'm-event-' + e.id.toLowerCase() : 'm-reports'); toast(msg);
  },
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  for (const [id, a] of [['menu', 'menu'], ['inbox', 'bell']]) { const m = $('#' + id); if (m && !m.hidden && !m.contains(e.target) && b?.dataset.a !== a) { m.hidden = true; $(`[data-a=${a}]`)?.setAttribute('aria-expanded', false); } }
  if ($('.navopen') && !e.target.closest('.side') && b?.dataset.a !== 'nav') $('.shell').classList.remove('navopen');
  if (b && !b.disabled) A[b.dataset.a]?.(b.dataset.v, b);
});
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; for (const id of ['menu', 'inbox']) { const m = $('#' + id); if (m && !m.hidden) { m.hidden = true; const t = $(`[data-a=${id === 'menu' ? 'menu' : 'bell'}]`); t.setAttribute('aria-expanded', false); t.focus(); } } $('.navopen')?.classList.remove('navopen'); });
const liveChanged = () => { $$('#lv-depot,#lv-place').forEach(s => s.classList.toggle('any', !s.value)); $('#cards').innerHTML = liveCards(); $$('.spot').forEach(s => s.classList.toggle('on', $('.pinb', s).dataset.v === S.live.place)); };
document.addEventListener('input', e => { if (e.target.id === 'q') { Object.assign(st(page.list), { q: e.target.value.trim(), page: 1 }); paintTable(); } if (e.target.id === 'mq') { S.q = e.target.value; $('#ml').innerHTML = M.list(); } if (e.target.id === 'dtext' && S.draft) S.draft.text = e.target.value; });
document.addEventListener('change', e => {
  const t = e.target, id = t.id, v = t.value; if (t.matches('select.in')) t.classList.toggle('any', !v);
  if (id.startsWith('f-')) { const s = st(page.list); s.f[id.slice(2)] = v; s.page = 1; paintTable(); }
  else if (id === 'per') { Object.assign(st(page.list), { per: +v, page: 1 }); paintTable(); $('#per').focus(); }
  else if (id === 'range') { S.range = v; $('#hero').innerHTML = heroCell(); $('#range').focus(); }
  else if (id === 'lv-depot' || id === 'lv-place') { S.live[id.slice(3)] = v; S.live.n = 6; liveChanged(); }
  else if (id === 'd-loco') go('analytics-' + v.toLowerCase());
  else if (id === 'd-period' || id === 'd-year' || id === 'leak') { if (id === 'leak') S.leak = v; else if (id === 'd-year') S.year = +v; else S.period = v; draw(true); $('#' + id)?.focus({ preventScroll: true }); }
  else if (id === 'a-depot') { $('#a-who').innerHTML = options(['Depot crew on duty', CREW[v] || 'Shift lead'].map(x => [x, x]), ''); }
  else if (t.dataset.check) { const [ev, i] = t.dataset.check.split('|'), c = event(ev).checks; c[i] = +t.checked; $('#cc').textContent = `${c.filter(Boolean).length} of ${CHECKS.length}`; }
  else if (t.dataset.pick || 'pickall' in t.dataset) { const s = st(page.list), ids = t.dataset.pick ? [+t.dataset.pick] : $$('[data-pick]').map(x => +x.dataset.pick), key = t.dataset.pick; s.pick = s.pick.filter(x => !ids.includes(x)); if (t.checked) s.pick.push(...ids); paintTable(); (key ? $(`[data-pick="${key}"]`) : $('[data-pickall]')).focus(); }
});

/* ---------- Routing: one plain hash per screen ---------- */
function draw(stay) {
  mounts.forEach(f => f()); mounts = [];
  const y = scrollY, py = $('.pscroll')?.scrollTop || 0, h = (location.hash.slice(1) || 'dashboard').toLowerCase(), prev = page.hash; page = { hash: h };
  const phone = h.startsWith('m-'); if (phone) S.role = 'depot'; else if (S.role === 'depot') S.role = 'workshop';
  $('.shade')?.remove(); if ($('#ph')) $('#ph').inert = false;
  if (phone) {
    const [, k, arg] = h.match(/^m-(log-in|forgot-password|[a-z]+)-?(.*)$/) || []; page.name = 'm-' + k;
    if (k === 'log-in' || k === 'forgot-password') login(k !== 'log-in', true); else if (['loco', 'note', 'event'].includes(k)) M[k](arg.toUpperCase()); else if (['live', 'locos', 'notifications', 'reports', 'activity'].includes(k)) M[k](); else { page.name = 'm-home'; M.home(); }
  } else if (h === 'log-in' || h === 'forgot-password') { page.name = 'login'; login(h !== 'log-in'); }
  else if (/^analytics-./.test(h)) { page.name = 'detail'; detail(h.slice(10).toUpperCase()); }
  else if (/^tm-[1-5]$/.test(h)) { page.name = 'tm'; page.n = +h[3]; listPage('tm', head(`TM Ground Details, TM${page.n}`, 'Detailed breakdown by locomotive and depot', '', ['dashboard', 'Dashboard', 'TM' + page.n])); }
  else if (h.startsWith('event-')) { page.name = 'event'; eventPage(h.slice(6).toUpperCase()); }
  else if (h === 'live-monitoring') { page.name = 'live'; live(); }
  else if (h !== 'tm' && L[h]) { page.name = h; listPage(h); }
  else { page.name = 'dashboard'; dashboard(); }
  if (stay === true) { scrollTo(0, y); if ($('.pscroll')) $('.pscroll').scrollTop = py; }
  else { scrollTo(0, 0); if (prev !== undefined && prev !== h) (phone ? $('#ph') : $('h1'))?.focus({ preventScroll: true }); }
}
addEventListener('hashchange', () => { if (dialog.open) dialog.close(); if (drawer.open) drawer.close(); draw(); });

/* ---------- Live readings ---------- */
let shown = performance.now();
setInterval(() => {
  if (!S.lost) { for (const l of DB.locos) if (l.status !== 'offline' && Math.random() < .35) { l.seen = clock(); l.amp = l.status === 'grounded' ? Math.max(5.1, +(l.amp + (Math.random() - .5) * .2).toFixed(1)) : Math.min(.9, Math.max(.1, +(l.amp + (Math.random() - .5) * .2).toFixed(1))); }
    $$('[data-amp]').forEach(el => { const l = loco(el.dataset.amp); if (l) el.textContent = amps(l); }); }
  $$('[data-ago]').forEach(el => { const n = el.closest('.card,.pr'), l = n && loco($('h2,b', n)?.textContent); el.textContent = ago(l ? l.seen : +el.dataset.ago); });
  if ($('.clk')) $('.clk').textContent = hm(clock());
  /* The story of the demo: one critical fault arrives a few seconds in. */
  if (!S.fired && !S.lost && performance.now() - shown > 6500 && ['dashboard', 'live'].includes(page.name) && !dialog.open && !drawer.open && $('#inbox')?.hidden && $('#menu')?.hidden) { S.fired = true; newFault('LK-118', 2, 9.8); }
}, 3000);

/* Keep the viewer's place when a new version of the page arrives. */
const hot = window.claude?.hot;
function start(old) {
  try { if (old?.db?.locos && old.s) { DB = old.db; Object.assign(S, old.s); t0 = performance.now(); } } catch { DB = makeDb(); }
  draw();
}
hot?.snapshot?.(() => { const clean = p => p.filter(x => !x.url).map(({ blob, ...x }) => x); return { db: { ...DB, notes: DB.notes.map(n => ({ ...n, photos: clean(n.photos) })) }, s: { ...S, skip: clock() - START, draft: S.draft && { ...S.draft, photos: clean(S.draft.photos) } } }; });
if (hot?.ready) hot.ready(start); else start(hot?.data ?? {});
}
