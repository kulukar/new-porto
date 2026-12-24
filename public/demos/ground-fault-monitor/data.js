/* Fictional data for the demo. Every total on every screen is added up from the locomotives below,
   so the dashboard, the tables and the detail pages always agree. */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const TMS = ['TM1', 'TM2', 'TM3', 'TM4', 'TM5'];
const PLACES = { NG: 'Northgate Workshop', WP: 'Westport Depot', HL: 'Highland Depot', RS: 'Riverside Depot', EF: 'Eastfield Depot' };
const TOWN = { NG: 'Northgate', WP: 'Westport', HL: 'Highland', RS: 'Riverside', EF: 'Eastfield' };
const PINS = { WP: [203, 166, 'l'], HL: [283, 191, 'r'], RS: [494, 216, 'r'], NG: [712, 206, 'r'], EF: [1006, 191, 'r'] };
const START = new Date(2026, 11, 9, 14, 32).getTime(), MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const CHECKS = ['Check grounded cable', 'Inspect main connector', 'Measure insulation resistance', 'Re-test leakage reading'];
const CREW = { NG: 'Rina S.', WP: 'Bagas T.', HL: 'Sari W.', RS: 'Joko P.', EF: 'Lia M.' };

function rng(seed) { let a = seed; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* Splits a whole number by weights without losing a unit. */
function split(total, w) {
  const s = w.reduce((a, b) => a + b, 0), raw = w.map(x => total * x / s), out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  raw.map((x, i) => [x - out[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => out[i]++);
  return out;
}
const YEAR_SHAPE = [11.9, 15.2, 14.2, 18.4, 21.6, 17.9, 14.6, 13.2, 16.7, 19.8, 15.3, 6.1];

function makeDb() {
  const r = rng(20418), db = {};
  /* name: depot, status, reading, yearly events, last activity, hours ago, motor */
  const known = {
    118: ['NG', 'normal', 0.6, 12614, 'Routine inspection', 2, 2], 163: ['NG', 'grounded', 9.1, 2210, 'Repair in progress', 0.4, 2],
    204: ['WP', 'grounded', 8.7, 15403, 'Leakage elevated', 46, 2], 231: ['WP', 'grounded', 11.4, 8120, 'Fuel level check', 1, 2],
    307: ['NG', 'offline', 0, 942, 'Scheduled maintenance', 4, 4], 342: ['RS', 'offline', 0, 934, 'Brake system check', 16, 2],
    156: ['HL', 'grounded', 7.2, 21906, 'Hydraulic leak found', 3, 0], 377: ['EF', 'normal', 0.4, 9835, 'Back to normal', 5, 2],
    385: ['NG', 'normal', 0.3, 1312, 'Routine inspection', 20, 1], 409: ['NG', 'grounded', 5.9, 33048, 'Fault detected', 20, 2],
    412: ['NG', 'normal', 0.5, 38217, 'Marked as repaired', 3, 2],
  };
  const need = { NG: { normal: 60, grounded: 2, offline: 3 }, WP: { normal: 6, grounded: 6, offline: 4 }, HL: { normal: 4, grounded: 7, offline: 5 }, RS: { normal: 6, grounded: 0, offline: 8 }, EF: { normal: 13, grounded: 0, offline: 3 } };
  for (const k in known) need[known[k][0]][known[k][1]]--;
  const numbers = new Set(Object.keys(known).map(Number)), list = Object.entries(known);
  const acts = ['Routine inspection', 'Fuel level check', 'Brake system check', 'Scheduled maintenance', 'Wheel profile check', 'Data log uploaded'];
  const rest = [];
  for (const d in need) for (const s in need[d]) for (let i = 0; i < need[d][s]; i++) {
    let n; do n = 101 + Math.floor(r() * 340); while (numbers.has(n)); numbers.add(n);
    rest.push([n, [d, s, s === 'grounded' ? +(5.1 + r() * 2.6).toFixed(1) : s === 'offline' ? 0 : +(0.1 + r() * 0.8).toFixed(1), 0, s === 'grounded' ? 'Fault detected' : acts[Math.floor(r() * acts.length)], 2 + Math.floor(r() * 60), Math.floor(r() * 5)]]);
  }
  const left = 184732 - list.reduce((a, [, v]) => a + v[3], 0);
  split(left, rest.map(() => 0.3 + r() * 1.7)).forEach((v, i) => rest[i][1][3] = v);
  const all = [...list, ...rest].sort((a, b) => a[0] - b[0]);
  db.locos = all.map(([n, [depot, status, amp, total, act, ago, m]], i) => {
    const share = TMS.map((_, t) => (t === 2 ? 1.6 : .35) + r() * .25 + (t === m ? 1.3 : 0));
    return { name: 'LK-' + n, id: i + 1, depot, place: status === 'normal' && !(n in known) && r() < .2 ? ['NG', 'WP', 'HL', 'RS', 'EF'][Math.floor(r() * 5)] : depot, sensor: i + 1, analyzer: i + 1, active: status === 'offline' ? r() < .4 : true,
      status, amp, act, actAt: START - ago * HOUR, seen: START - (status === 'offline' ? (3 + r() * 30) * HOUR : (1 + Math.floor(r() * 6)) * MIN), bay: depot === 'NG' ? ({ 163: 'Bay 2', 409: 'Bay 3', 412: 'Bay 1', 307: 'Yard', 118: 'Bay 3', 385: 'Bay 2' }[n] || 'Yard') : 'Yard',
      months: split(total, YEAR_SHAPE.map(x => x * (.75 + r() * .5))), prev: split(Math.round(total * (.8 + r() * .5)), YEAR_SHAPE.map((x, k) => (k === 11 ? 14 : x) * (.7 + r() * .6))), tm: split(total, share), worst: m };
  });
  const L = Object.fromEntries(db.locos.map(l => [l.name, l]));
  db.depots = Object.keys(PLACES).map((c, i) => ({ id: i + 1, name: TOWN[c], code: c, place: PLACES[c], active: c !== 'RS' }));
  db.sensors = db.locos.map(l => ({ id: l.sensor, imei: '35' + String(Math.floor(r() * 1e13)).padStart(13, '0'), gsm: '08' + String(Math.floor(r() * 1e10)).padStart(10, '0'), depot: l.depot, active: l.active }));
  db.analyzers = db.locos.map(l => ({ id: l.analyzer, name: 'AZ-26-' + String(l.analyzer).padStart(3, '0'), depot: l.depot, active: l.active }));
  const crew = ['rina.s', 'dimas.p', 'bagas.t', 'sari.w', 'joko.p', 'lia.m', 'admin.fleet', 'head.office'];
  db.users = [...Object.entries(TOWN).map(([c, t]) => [t, t.toLowerCase(), 'Editor', c]), ...crew.map((u, i) => [u, u, i > 5 ? 'Admin' : 'Depot crew', ['NG', 'NG', 'WP', 'HL', 'RS', 'EF', 'NG', 'NG'][i]])]
    .map(([name, mail, role, depot], i) => ({ id: i + 1, name, email: mail + '@fleet.example', role, depot, wa: '08' + String(Math.floor(r() * 1e10)).padStart(10, '0') }));
  /* Events: stage 0 new, 1 acknowledged, 2 assigned, 3 in repair, 4 resolved. t holds the time of each stage. */
  const back = (h, m = 0) => START - h * HOUR - m * MIN;
  const ev = (id, loco, at, stage, extra) => ({ id: 'GE-' + id, loco, tm: TMS[L[loco].worst], amp: L[loco].amp, first: L[loco].amp, at, stage, t: [at, at + 4 * MIN, at + 9 * MIN, at + 40 * MIN].map((x, i) => i <= stage ? x : 0), pri: L[loco].amp >= 8 ? 'Critical' : 'Medium', depot: L[loco].depot, assignee: 'Depot crew on duty', instr: '', checks: [0, 0, 0, 0], ...extra });
  db.events = [
    ev(20417, 'LK-163', back(1, 52), 3, { checks: [1, 1, 0, 0], instr: 'Check TM3 grounded cable and main connector first.' }),
    ev(20416, 'LK-231', back(3, 10), 0), ev(20414, 'LK-156', back(5, 27), 1), ev(20411, 'LK-409', back(20, 12), 2, { instr: 'Look at the TM3 cable lug.' }), ev(20403, 'LK-204', back(45, 51), 1),
  ];
  let id = 20400;
  db.locos.filter(l => l.status === 'grounded' && !db.events.some(e => e.loco === l.name)).forEach((l, i) => db.events.push(ev(id -= 3, l.name, back(50 + i * 7, i * 11), i % 3 + 1)));
  db.feed = [...db.events.map(e => ({ loco: e.loco, kind: 'grounded', amp: e.first, at: e.at, ev: e.id })),
    { loco: 'LK-412', kind: 'normal', amp: .5, at: back(2, 44) }, { loco: 'LK-307', kind: 'offline', amp: 0, at: back(4, 30) }, { loco: 'LK-342', kind: 'offline', amp: 0, at: back(15, 45) }, { loco: 'LK-377', kind: 'normal', amp: .4, at: back(29, 20) }, { loco: 'LK-385', kind: 'normal', amp: .3, at: back(21, 13) }].sort((a, b) => b.at - a.at);
  const crops = { a: { src: 'loco', x: 36, y: 82, z: 520 }, b: { src: 'depot', x: 23, y: 72, z: 290 }, c: { src: 'loco', x: 79, y: 72, z: 460 } };
  let nid = 0;
  const note = (loco, h, text, status, photos = []) => ({ id: ++nid, loco, depot: L[loco].depot, by: CREW[L[loco].depot], at: back(h), text, status, photos });
  db.notes = [
    note('LK-163', .6, 'Insulation on TM3 cable lug is cracked. Replacing lug now.', 'grounded', [crops.a, crops.b]),
    note('LK-412', 2.8, 'Sensor cable loose at connector. Re-crimped and secured with a new clamp.', 'normal', [crops.a, crops.b, crops.c]),
    note('LK-118', 28.7, 'Daily inspection found a small leakage current on LK-118. Status still reads Normal, but readings have been creeping up since last week. Cable and connector look fine on the outside.', 'normal', [crops.a]),
    note('LK-409', 18, 'Moisture found in the TM3 terminal box after rain. Dried out, waiting for a new cover gasket.', 'grounded', [crops.c]),
    note('LK-385', 53, 'Routine check after workshop return. No leakage, all motors within normal range.', 'normal'),
    note('LK-118', 196, 'Moisture found in TM1 terminal box after rain. Dried out and resealed the cover gasket.', 'normal', [crops.c]),
    note('LK-231', 30, 'Leakage rises when the motor is warm. Needs a full insulation test on TM3.', 'grounded'),
    note('LK-118', 460, 'Brush gear on TM3 cleaned during scheduled maintenance.', 'normal'),
    note('LK-204', 40, 'Cable tray rubbing against the TM3 lead. Temporary sleeve fitted.', 'grounded', [crops.b]),
  ].sort((a, b) => b.at - a.at);
  const log = (h, who, code, text) => ({ at: back(h), who, code, text });
  db.log = [log(.6, 'Rina S.', 'NG', 'added notes to LK-163'), log(1.7, 'Workshop', 'NG', 'assigned LK-163 to Northgate Depot'), log(2.8, 'Rina S.', 'NG', 'marked LK-412 as repaired'), log(5.2, 'Dimas P.', 'NG', 'uploaded a data log for LK-118'), log(5.9, 'Sari W.', 'HL', 'opened Live Monitoring'),
    log(16.7, 'Rina S.', 'NG', 'added notes to LK-409'), log(21.4, 'Rina S.', 'NG', 'logged in'), log(29.8, 'Dimas P.', 'NG', 'updated LK-385 location'), log(30, 'Bagas T.', 'WP', 'added notes to LK-231'), log(31, 'Joko P.', 'RS', 'logged in'), log(32.5, 'Sari W.', 'HL', 'logged out'), log(40, 'Bagas T.', 'WP', 'added notes to LK-204'), log(47, 'Lia M.', 'EF', 'viewed Dashboard')];
  db.inbox = [
    { id: 1, kind: 'grounded', title: 'LK-231 grounded on TM3', sub: 'Critical, Westport Depot', at: back(3, 10), ev: 'GE-20416', unread: true, to: 'WP' },
    { id: 2, kind: 'offline', title: 'LK-307 went offline', sub: 'No signal from sensor', at: back(4, 30), loco: 'LK-307', unread: true, to: 'NG' },
    { id: 3, kind: 'normal', title: 'LK-412 back to normal', sub: '0.5 A after repair', at: back(2, 44), loco: 'LK-412', unread: false, to: 'NG' },
    { id: 4, kind: 'grounded', title: 'LK-409 grounded at Bay 3', sub: '5.9 A on TM3', at: back(20, 12), ev: 'GE-20411', unread: false, to: 'NG' },
    { id: 5, kind: 'grounded', title: 'LK-163 grounded at Bay 2', sub: '9.1 A on TM3', at: back(1, 52), ev: 'GE-20417', unread: true, to: 'NG' },
  ].sort((a, b) => b.at - a.at);
  return db;
}
