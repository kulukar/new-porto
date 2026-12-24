/* Genset Lab: engine model and sample data. Everything here is fictional. */

/* The 17 readings. range = normal range, lane = playback scale, group = parameter filter group. */
const PARAMS = {
  rpm:      { name: 'Engine speed', unit: 'rpm', dp: 0, group: 'Mechanical', range: [1400, 1520], lane: [1400, 1500] },
  torque:   { name: 'Torque', unit: 'Nm', dp: 0, group: 'Mechanical', range: [800, 1000], lane: [200, 1100] },
  shaft:    { name: 'Shaft power', unit: 'kW', dp: 1, group: 'Mechanical', range: [139, 146], lane: [40, 170] },
  bmep:     { name: 'TEP / BMEP', unit: 'bar', dp: 1, group: 'Mechanical', range: [8.2, 8.9], lane: [1, 10] },
  fuel:     { name: 'Fuel consumption', unit: 'L/h', dp: 1, group: 'Fuel and heat', range: [34, 37], lane: [12, 42] },
  heat:     { name: 'Exhaust heat loss', unit: 'kW', dp: 1, group: 'Fuel and heat', range: [98, 112], lane: [30, 125] },
  voleff:   { name: 'Volumetric efficiency', unit: '%', dp: 1, group: 'Fuel and heat', lane: [86, 92] },
  volt:     { name: '3-phase load voltage', unit: 'V', dp: 1, group: 'Electrical', range: [380, 420], lane: [388, 408] },
  power:    { name: 'Electrical power', unit: 'kW', dp: 1, group: 'Electrical', range: [80, 145], lane: [30, 155] },
  apparent: { name: 'Apparent power', unit: 'kVA', dp: 1, group: 'Electrical', lane: [30, 165] },
  reactive: { name: 'Reactive power', unit: 'kVAR', dp: 1, group: 'Electrical', lane: [10, 60] },
  pf:       { name: 'Power factor (cos φ)', unit: '', dp: 3, group: 'Electrical', lane: [0.85, 0.96] },
  co2:      { name: 'CO₂', unit: '%', dp: 1, group: 'Gas analyzer', lane: [2, 8] },
  o2:       { name: 'O₂', unit: '%', dp: 1, group: 'Gas analyzer', lane: [10, 18] },
  co:       { name: 'CO', unit: 'ppm', dp: 0, group: 'Gas analyzer', lane: [90, 180] },
  nox:      { name: 'NOx', unit: 'ppm', dp: 0, group: 'Gas analyzer', lane: [120, 440] },
  opacity:  { name: 'Smoke / opacity', unit: '%', dp: 0, group: 'Gas analyzer', lane: [4, 20] },
};
const DEFAULT_PARAMS = ['rpm', 'torque', 'shaft', 'fuel', 'volt', 'nox'];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/* Slow, repeatable wobble so steady readings still look measured. */
const wobble = (t, k) => Math.sin(t * 0.61 + k * 2.1) * 0.5 + Math.sin(t * 0.27 + k * 4.7) * 0.35 + Math.sin(t * 1.13 + k) * 0.15;

/* Torque the brake asks for once the engine is up to speed. 2.4% gives 940 Nm. */
const brakeTorque = (brake, rpm) => 940 * (0.15 + 0.85 * Math.pow(brake / 2.4, 0.8)) * smooth(550, 1000, rpm);

/* Every other reading follows from speed and torque. */
function derive({ rpm, torque, temp = 82, t = 0, noise = 1 }) {
  const lit = smooth(120, 700, rpm);
  const w = (k, amp) => wobble(t, k) * amp * noise * lit;
  rpm = Math.max(0, rpm + w(1, 1.6));
  torque = Math.max(0, torque * (1 + w(2, 0.004)));
  const load = torque / 940;
  const shaft = torque * rpm * 2 * Math.PI / 60000;
  const power = shaft * 0.9033;
  const volt = 401.2 * Math.sqrt(rpm / 1450) * smooth(500, 950, rpm) + w(3, 0.25);
  const pf = lit < 0.02 ? 0 : (0.932 - 0.05 * Math.max(0, 1 - load) + w(4, 0.001)) * lit;
  const apparent = pf ? power / pf : 0;
  return {
    rpm, torque, shaft, power, volt, pf, apparent, temp,
    reactive: Math.sqrt(Math.max(0, apparent * apparent - power * power)),
    current: volt > 20 ? apparent * 1000 / (Math.sqrt(3) * volt) : 0,
    bmep: 8.5 * load,
    fuel: lit * 3 + shaft * 0.2285,
    heat: lit * 8 + shaft * 0.678,
    voleff: lit * (89.1 - Math.abs(rpm - 1450) * 0.006) + w(5, 0.06),
    co2: lit * 6.1 * (0.4 + 0.6 * load) + w(6, 0.03),
    o2: 20.9 - lit * 8.3 * (0.4 + 0.6 * load) + w(7, 0.03),
    co: lit * 112 * (1.45 - 0.45 * load) + w(8, 0.8),
    nox: lit * 346 * (0.108 + 0.892 * load) + w(9, 1.4),
    opacity: lit * 14 * (0.45 + 0.55 * load),
  };
}

const fmt = (v, dp = 0) => v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const fmtParam = (key, v) => fmt(v, v < 0.005 && key !== 'temp' ? 0 : PARAMS[key]?.dp ?? 0);
const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/* A small seeded generator keeps each recording the same on every visit. */
function seeded(n) {
  let a = n * 2654435761 >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
}

/* Recordings are load steps: [time at which the step starts, torque]. */
const STEPS_125 = [[0, 285], [75, 470], [193, 736], [308, 402], [424, 962]];
function stepsFor(id, dur) {
  if (id === 125) return STEPS_125;
  const r = seeded(id), n = 4 + Math.floor(r() * 3), out = [[0, 240 + r() * 300]];
  for (let i = 1; i < n; i++) out.push([dur * (i / n + (r() - 0.5) * 0.07), 260 + r() * 760]);
  return out;
}
function samplesFor(rec) {
  if (rec.samples) return rec.samples;
  const steps = stepsFor(rec.no, rec.dur), out = [];
  for (let t = 0; t <= rec.dur; t++) {
    let torque = steps[0][1], rpm = 1450;
    for (let i = 1; i < steps.length; i++) {
      const [at, to] = steps[i], d = to - steps[i - 1][1];
      torque += d * smooth(at - 14, at + 26, t);
      rpm -= d * 0.083 * Math.exp(-(((t - at - 4) / 12) ** 2));
    }
    out.push(derive({ rpm, torque, t }));
  }
  return rec.samples = out;
}

const LECTURERS = ['Dr. Ratih Kusuma', 'Prof. Hendra Wirawan', 'Dr. Bima Saputra', 'Dr. Maya Anggraini'];
const STUDENTS = ['Galih Nugraha', 'Tiara Maharani', 'Yoga Permadi', 'Nabila Safitri', 'Dimas Ardiansyah', 'Citra Ayuningtyas', 'Reza Firmansyah', 'Putri Handayani',
  'Arif Kurniawan', 'Sekar Paramita', 'Bagas Prakoso', 'Intan Permata', 'Fajar Hidayat', 'Laras Widyaningrum', 'Rizky Ramadhan', 'Anisa Rahmawati', 'Ilham Pratama', 'Dewi Lestari', 'Wahyu Setiawan', 'Melati Puspita'];
const plain = name => name.replace(/^(Dr|Prof)\. /, '');
const initials = name => plain(name).split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase();
const mailOf = name => plain(name).toLowerCase().trim().replace(/\s+/g, '.') + '@gensetlab.id';
const userOf = name => { const [a, b = ''] = plain(name).toLowerCase().split(/\s+/); return b ? `${a}.${b[0]}` : a; };

/* 24 lab sessions, newest first. The first eight match the Figma screens. */
const WHEN = ['2026-12-18T13:40', '2026-12-17T09:25', '2026-12-16T15:10', '2026-12-15T11:05', '2026-12-14T14:20', '2026-12-11T10:15', '2026-12-10T13:35', '2026-12-09T08:50',
  '2026-12-08T14:05', '2026-12-07T10:30', '2026-12-04T09:10', '2026-12-03T13:15', '2026-12-02T15:40', '2026-12-01T08:35', '2026-11-30T11:20', '2026-11-27T13:55',
  '2026-11-26T09:45', '2026-11-25T14:30', '2026-11-24T10:05', '2026-11-23T15:25', '2026-11-20T08:40', '2026-11-19T13:10', '2026-11-18T11:35', '2026-11-17T09:20'];
const DURS = [675, 527, 412, 563, 758, 446, 609, 271];
const BY = [0, 1, 2, 2, 0, 1, 2, 1];
const RUNS = [
  ['Fuel use across load steps', 'Best efficiency found near 75% load.'], ['Torque curve to 1,500 rpm', 'Peak torque reached at 1,380 rpm.'],
  ['Exhaust gas at full load', 'NOx peaked at 352 ppm.'], ['Power factor, motor load', 'Fell to 0.86 when the motor started.'],
  ['Voltage under step load', 'Recovered within 3 seconds each time.'], ['Fuel use across load steps', 'Second run to confirm the first result.'],
  ['Exhaust heat balance', 'Radiator fan stayed on throughout.'], ['Torque curve to 1,500 rpm', 'Ended early to top up the coolant.'],
  ['Brake response test', 'Speed settled in about 12 seconds.'], ['Smoke at low load', 'Opacity stayed under 10%.'],
  ['Voltage under step load', 'Largest dip came at the last step.'], ['Exhaust gas at half load', 'CO rose as the load dropped.'],
  ['Power factor, resistive load', 'Held steady through the whole run.'], ['Warm-up from cold start', 'Reached 80 °C after nine minutes.'],
  ['Fuel use across load steps', 'Flow meter checked before the run.'], ['Exhaust heat balance', 'Heat loss followed shaft power closely.']];
const RECORDINGS = WHEN.map((when, i) => {
  const no = 128 - i;
  return { no, id: `R-${no}`, name: `Recording #${no}`, when, by: LECTURERS[BY[i % 8]], dur: DURS[i % 8] + (i > 7 ? (i * 37) % 120 : 0) };
});
const PLAYBACKS = WHEN.map((when, i) => ({ when, no: 128 - i, title: RUNS[i % 16][0], by: STUDENTS[i % 20], remarks: RUNS[i % 16][1] }));

const CLASS_NAMES = ['Diesel Engine Basics', 'Generator Operation', 'Fuel and Combustion', 'Power Systems A', 'Power Systems B', 'Energy Conversion', 'Emission Analysis', 'Load Testing',
  'Cooling Systems', 'Engine Maintenance', 'Electrical Machines', 'Measurement Lab A', 'Measurement Lab B', 'Protection Systems', 'Synchronous Generators', 'Vibration Basics',
  'Control Systems', 'Plant Safety', 'Fuel Systems', 'Heat Transfer', 'Grid Connection', 'Data Acquisition', 'Fault Diagnosis', 'Capstone Lab'];
const CLASS_BY = [0, 1, 2, 2, 1, 0, 1, 2];
const CLASS_SEM = [5, 4, 3, 5, 5, 4, 6, 6];
const CLASS_TIME = ['Mon 09:00–11:00', 'Tue 13:00–15:00', 'Wed 08:00–10:00', 'Wed 10:30–12:30', 'Thu 09:00–11:00', 'Thu 14:00–16:00', 'Fri 07:30–09:30', 'Fri 13:30–15:30'];
const CLASS_SIZE = [27, 31, 27, 30, 29, 34, 26, 18];
const CLASSES = CLASS_NAMES.map((name, i) => ({
  code: `GL-${101 + i}`, name, lecturer: LECTURERS[CLASS_BY[i % 8]], sem: String(CLASS_SEM[i % 8]), year: '2026',
  time: CLASS_TIME[(i + (i >> 3)) % 8], students: CLASS_SIZE[i % 8],
}));
const USERS = [...LECTURERS, ...STUDENTS].map((name, i) => ({
  name, username: userOf(name), role: i < 4 ? 'Dosen' : 'Mahasiswa', email: mailOf(name), status: [3, 7, 15, 20].includes(i) ? 'Inactive' : 'Active',
}));
const DEVICES = [
  ['GS-01', 'Genset 150 kW', '2025-08-04', 'Used for all live sessions.', 1], ['GS-02', 'Genset 60 kW', '2025-08-19', 'Spare unit, runs once a month.', 0],
  ['EA-01', 'Exhaust Gas Analyzer', '2025-09-08', 'Samples gas from the exhaust stack.', 1], ['FM-01', 'Fuel Flow Meter', '2025-09-22', 'Fitted on the supply line.', 1],
  ['TT-01', 'Torque Transducer', '2025-09-22', 'Mounted on the flywheel coupling.', 1], ['CT-01', 'Coolant Temperature Sensor', '2025-10-06', 'Engine outlet, before the radiator.', 1],
  ['PM-01', 'Power Meter', '2026-01-13', 'Reads voltage, current and power factor.', 1], ['SO-01', 'Smoke Opacity Meter', '2026-02-02', 'Exhaust stack, after the silencer.', 1],
  ['LB-01', 'Load Bank 150 kW', '2026-02-09', 'Resistive load for step tests.', 1], ['LB-02', 'Inductive Load Bank', '2026-02-09', 'Used for power factor runs.', 1],
  ['SP-01', 'Speed Pickup', '2026-02-16', 'Reads the flywheel teeth.', 1], ['PT-01', 'Oil Pressure Sensor', '2026-02-16', 'Main oil gallery.', 1],
  ['ET-01', 'Exhaust Thermocouple', '2026-03-02', 'Fitted before the turbocharger.', 1], ['AF-01', 'Air Flow Sensor', '2026-03-02', 'Intake, after the air filter.', 1],
  ['VB-01', 'Vibration Sensor', '2026-03-17', 'Generator bearing housing.', 0], ['BC-01', 'Battery Charger', '2026-03-17', 'Keeps the starter battery full.', 1],
  ['DL-01', 'Data Logger', '2026-04-06', 'Stores every recorded run.', 1], ['GW-01', 'Network Gateway', '2026-04-06', 'Sends readings to the dashboard.', 1],
  ['ES-01', 'Emergency Stop Relay', '2026-04-20', 'Tested at the start of each month.', 1], ['CF-01', 'Coolant Flow Meter', '2026-05-11', 'Waiting for calibration.', 0],
  ['FT-01', 'Fuel Tank Level Sensor', '2026-05-11', 'Day tank, 400 litres.', 1], ['AM-01', 'Room Air Monitor', '2026-06-08', 'Watches CO in the lab room.', 1],
  ['VF-01', 'Ventilation Fan', '2026-06-08', 'Starts together with the engine.', 1], ['DS-01', 'Classroom Display', '2026-07-13', 'Shows the live dashboard.', 1],
].map(([id, name, installed, notes, on]) => ({ id, name, installed, notes, status: on ? 'Active' : 'Inactive' }));

const EXTRA_FIRST = ['Aditya', 'Bella', 'Cahya', 'Dian', 'Eka', 'Farhan', 'Gita', 'Hana', 'Irfan', 'Jihan', 'Kevin', 'Lina', 'Mira', 'Nanda'];
const EXTRA_LAST = ['Saputri', 'Wibowo', 'Utami', 'Santoso', 'Puspa'];
/* Class lists reuse the named students first, then fill up to the class size. */
function rosterFor(c) {
  if (c.roster) return c.roster;
  const names = [...STUDENTS];
  for (let i = 0; names.length < c.students; i++) names.push(`${EXTRA_FIRST[i % 14]} ${EXTRA_LAST[(i * 3 + 1) % 5]}`);
  return c.roster = names.slice(0, c.students);
}

/* Icons are the Icon/* components from the Figma file. */
const ICONS = {
  dashboard: 'M12 9V15M12 9H21M12 9H3M12 15H21M12 15H3M12 15V21M21 9V15M21 9V7.8C21 6.11 21 5.27 20.67 4.63C20.38 4.07 19.92 3.61 19.36 3.32C18.72 3 17.88 3 16.2 3H7.8C6.12 3 5.28 3 4.63 3.32C4.07 3.61 3.61 4.07 3.32 4.63C3 5.27 3 6.11 3 7.8V9M3 9V15M21 15V16.2C21 17.88 21 18.72 20.67 19.36C20.38 19.92 19.92 20.38 19.36 20.67C18.72 21 17.88 21 16.2 21H12M3 15V16.2C3 17.88 3 18.72 3.32 19.36C3.61 19.92 4.07 20.38 4.63 20.67C5.28 21 6.12 21 7.8 21H12',
  device: 'M9.5 3V6M14.5 3V6M9.5 18V21M14.5 18V21M3 9.5H6M3 14.5H6M18 9.5H21M18 14.5H21M8.5 6H15.5C16.88 6 18 7.11 18 8.5V15.5C18 16.88 16.88 18 15.5 18H8.5C7.11 18 6 16.88 6 15.5V8.5C6 7.11 7.11 6 8.5 6ZM10.5 9.5H13.5C14.05 9.5 14.5 9.94 14.5 10.5V13.5C14.5 14.05 14.05 14.5 13.5 14.5H10.5C9.94 14.5 9.5 14.05 9.5 13.5V10.5C9.5 9.94 9.94 9.5 10.5 9.5Z',
  users: 'M20 21V20.57C20 17.49 17.5 15 14.42 15H9.57C6.49 15 4 17.49 4 20.57V21M22.03 16.45V16.18C22.03 14.25 20.47 12.69 18.54 12.69M19.01 8.8C19.52 8.29 19.83 7.58 19.83 6.8C19.83 5.81 19.33 4.94 18.56 4.44M16.5 7.5C16.5 9.98 14.48 12 12 12C9.51 12 7.5 9.98 7.5 7.5C7.5 5.01 9.51 3 12 3C14.48 3 16.5 5.01 16.5 7.5Z',
  history: 'M20.32 8.77C22.31 13.33 20.23 18.63 15.67 20.62C11.11 22.6 5.81 20.52 3.82 15.96C1.84 11.41 3.92 6.1 8.48 4.12C10.59 3.2 12.86 3.15 14.89 3.82M18.55 9.78L19.53 7.17L22.12 8.22M12 7V12.17L15 15',
  class: 'M21.5 9.5L12 5L2.5 9.5L12 14L21.5 9.5ZM21.5 9.5V15M6.5 11.6V16.2C6.5 17.6 9 19 12 19C15 19 17.5 17.6 17.5 16.2V11.6',
  playback: 'M22 12C22 17.52 17.52 22 12 22C6.47 22 2 17.52 2 12C2 6.47 6.47 2 12 2C17.52 2 22 6.47 22 12ZM10 8.7V15.3L15.3 12L10 8.7Z',
  bell: 'M14.56 21.21C14.24 21.41 13.41 22 12 22C10.58 22 9.74 21.41 9.43 21.21M11.78 2H12.36C14.6 2 16.62 3.36 17.45 5.44C17.86 6.47 18.16 7.55 18.33 8.65L18.77 11.53C18.97 12.81 19.56 13.99 20.48 14.9C21.44 15.86 20.76 17.5 19.4 17.5H4.74C3.39 17.5 2.71 15.86 3.66 14.9C4.58 13.99 5.18 12.81 5.37 11.53L5.82 8.65C5.99 7.55 6.28 6.47 6.69 5.44C7.53 3.36 9.54 2 11.78 2Z',
  down: 'M6 9L12 15L18 9', left: 'M15 6L9 12L15 18', right: 'M9 6L15 12L9 18', updown: 'M7 15L12 20L17 15M17 9L12 4L7 9',
  back: 'M19 12H5M12 5L5 12L12 19', plus: 'M5 12H19M12 5V19', x: 'M6 6L18 18M18 6L6 18', check: 'M4 11.5L9.33 17L20 6',
  search: 'M21 21L18 18M20 11.5C20 16.19 16.19 20 11.5 20C6.8 20 3 16.19 3 11.5C3 6.8 6.8 3 11.5 3C16.19 3 20 6.8 20 11.5Z',
  eye: 'M12 5C6.16 5 3.52 8.71 2.52 10.73C2.42 10.93 2.37 11.03 2.29 11.44C2.25 11.66 2.25 12.33 2.29 12.55C2.37 12.96 2.42 13.06 2.52 13.26C3.52 15.28 6.16 19 12 19C17.83 19 20.47 15.28 21.47 13.26C21.57 13.06 21.62 12.96 21.7 12.55C21.74 12.33 21.74 11.66 21.7 11.44C21.62 11.03 21.57 10.93 21.47 10.73C20.47 8.71 17.83 5 12 5ZM15 12C15 13.65 13.65 15 12 15C10.34 15 9 13.65 9 12C9 10.34 10.34 9 12 9C13.65 9 15 10.34 15 12Z',
  edit: 'M5.05 21.4L5.73 21.16C6.1 21.02 6.29 20.95 6.47 20.86C6.63 20.78 6.78 20.69 6.92 20.58C7.07 20.46 7.22 20.32 7.5 20.03L21.25 6.29C22.22 5.31 22.22 3.72 21.25 2.75C20.27 1.77 18.68 1.77 17.71 2.75L3.96 16.49C3.67 16.78 3.53 16.92 3.41 17.08C3.31 17.22 3.21 17.37 3.13 17.52C3.04 17.7 2.97 17.89 2.84 18.27L2.59 18.95C2.15 20.17 1.93 20.78 2.07 21.18C2.19 21.53 2.46 21.8 2.81 21.92C3.21 22.06 3.82 21.84 5.05 21.4Z',
  trash: 'M3 6H21M5 6H19V17.2C19 18.88 19 19.72 18.67 20.36C18.38 20.92 17.92 21.38 17.36 21.67C16.72 22 15.88 22 14.2 22H9.8C8.11 22 7.27 22 6.63 21.67C6.07 21.38 5.61 20.92 5.32 20.36C5 19.72 5 18.88 5 17.2V6ZM16 6H8C8 5.07 8 4.6 8.1 4.22C8.37 3.18 9.18 2.37 10.22 2.1C10.6 2 11.07 2 12 2C12.93 2 13.39 2 13.77 2.1C14.81 2.37 15.62 3.18 15.89 4.22C16 4.6 16 5.07 16 6Z',
  download: 'M21 15V16.19C21 17.87 21 18.71 20.68 19.35C20.39 19.91 19.93 20.37 19.37 20.66C18.73 20.99 17.89 20.99 16.2 20.99H7.8C6.12 20.99 5.28 20.99 4.64 20.66C4.08 20.37 3.62 19.91 3.33 19.35C3 18.71 3 17.87 3 16.19V15M16.97 9.73L12.01 14.25L7.04 9.73M12.01 14.25V3',
  upload: 'M21 15V16.19C21 17.87 21 18.71 20.68 19.35C20.39 19.91 19.93 20.37 19.37 20.66C18.73 20.99 17.89 20.99 16.2 20.99H7.8C6.12 20.99 5.28 20.99 4.64 20.66C4.08 20.37 3.62 19.91 3.33 19.35C3 18.71 3 17.87 3 16.19V15M7.04 7.52L12 3L16.97 7.52M12 3V14.25',
  alert: 'M11.57 9.32V14.32M11.57 17.32H11.58M4.11 21.48H19.89C21.42 21.48 22.38 19.85 21.64 18.51L13.34 3.54C12.56 2.13 10.52 2.17 9.8 3.61L2.32 18.59C1.66 19.92 2.62 21.48 4.11 21.48Z',
  offline: 'M12 19.5H12.01M22 8.7C19.36 6.09 15.85 4.5 12 4.5C11.32 4.5 10.65 4.54 10 4.64C9.83 4.66 9.66 4.69 9.5 4.72M8.53 15.81C9.48 14.99 10.68 14.5 12 14.5C12.65 14.5 13.86 14.5 15.14 15.39M5.27 12.24C6.42 11.14 7.81 10.32 9.34 9.87M2 8.7C3.02 7.68 4.18 6.82 5.44 6.14M14 9.71C15.78 10.09 17.4 10.98 18.72 12.24M1.75 2L21.75 22',
  bolt: 'M11.97 14.72H6.01C5.56 14.72 5.33 14.72 5.2 14.62C5.09 14.54 5.01 14.42 5 14.28C4.98 14.12 5.09 13.92 5.31 13.53L10.87 3.59C11.44 2.57 11.73 2.06 11.94 2.01C12.12 1.96 12.32 2.03 12.44 2.17C12.58 2.34 12.51 2.92 12.36 4.08L11.82 8.37C11.78 8.68 11.76 8.84 11.81 8.96C11.85 9.06 11.93 9.15 12.03 9.21C12.14 9.27 12.3 9.27 12.61 9.27H18.03C18.47 9.27 18.68 9.27 18.81 9.36C18.93 9.44 19 9.57 19.02 9.7C19.04 9.86 18.94 10.05 18.74 10.44L13.77 20.01C13.19 21.14 12.89 21.7 12.68 21.75C12.49 21.8 12.3 21.74 12.17 21.6C12.03 21.43 12.11 20.8 12.27 19.54L12.76 15.62C12.8 15.31 12.82 15.15 12.77 15.03C12.73 14.93 12.65 14.84 12.55 14.78C12.44 14.72 12.28 14.72 11.97 14.72Z',
  gauge: 'M4.2 18.5C3.41 17.13 3 15.58 3 14C3 9.03 7.03 5 12 5C16.97 5 21 9.03 21 14C21 15.58 20.58 17.13 19.8 18.5M12 14L15.5 10.5',
  filter: 'M5 12V3M12 21V15M19 14V3M5 21V16M5 16H3M5 16H7M12 11V3M12 11H10M12 11H14M19 21V18M19 18H17M19 18H21',
  logout: 'M14 3H16.2C17.88 3 18.72 3 19.36 3.32C19.92 3.61 20.38 4.07 20.67 4.63C21 5.27 21 6.11 21 7.8V16.2C21 17.88 21 18.72 20.67 19.36C20.38 19.92 19.92 20.38 19.36 20.67C18.72 21 17.88 21 16.2 21H14M7.28 16.26L3.01 12L7.28 7.73M3.01 12H14.49',
  gas: 'M3 8H13.5C15.4 8 16.5 6.8 16.5 5.4C16.5 4 15.5 3 14.2 3C13.1 3 12.3 3.6 12 4.4M3 12H18.6C20.3 12 21.5 13.1 21.5 14.6C21.5 16.1 20.4 17.2 19 17.2C17.9 17.2 17.1 16.6 16.8 15.7M3 16H11.2C12.6 16 13.6 17 13.6 18.4C13.6 19.8 12.6 21 11.2 21C10.1 21 9.3 20.3 9 19.4',
  flame: 'M12 22C8.1 22 5 19 5 15.2C5 11.2 8.2 9.6 8.8 5.5C9 4.2 8.9 3 8.7 2C12.6 3.5 14.3 6.6 14 10C15 9.6 15.7 8.7 16 7.6C17.9 9.4 19 12.2 19 15.2C19 19 15.9 22 12 22Z',
};
const SOLID = {
  play: 'M7 4.8C7 3.6 8.3 2.9 9.3 3.5L20 10.7C20.9 11.3 20.9 12.7 20 13.3L9.3 20.5C8.3 21.1 7 20.4 7 19.2V4.8Z',
  pause: 'M7 4H9C9.6 4 10 4.4 10 5V19C10 19.6 9.6 20 9 20H7C6.4 20 6 19.6 6 19V5C6 4.4 6.4 4 7 4ZM15 4H17C17.6 4 18 4.4 18 5V19C18 19.6 17.6 20 17 20H15C14.4 20 14 19.6 14 19V5C14 4.4 14.4 4 15 4Z',
  stop: 'M7 5H17C18.1 5 19 5.9 19 7V17C19 18.1 18.1 19 17 19H7C5.9 19 5 18.1 5 17V7C5 5.9 5.9 5 7 5Z',
};
const icon = (name, size = 18) => SOLID[name]
  ? `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${SOLID[name]}" fill="currentColor"/></svg>`
  : `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[name]}"/></svg>`;
