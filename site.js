const $ = s => document.querySelector(s);
const ic = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const I = {
  bus: ic('<path d="M8 6v6M15 6v6M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>'),
  park: ic('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/>'),
  fuel: ic('<path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-7a2 2 0 0 0-.6-1.4L18 5"/><path d="M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16"/><path d="M2 21h13M3 9h11"/>'),
  user: ic('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
  pin: ic('<path d="M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'),
  car: ic('<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>'),
  next: ic('<path d="m9 18 6-6-6-6"/>'),
  check: ic('<path d="M20 6 9 17l-5-5"/>'),
  dot: ic('<circle cx="12" cy="12" r="4"/>'),
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  moon: ic('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'),
  users: ic('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
  city: ic('<path d="M3 21h18M5 21V7l7-4v18M19 21V11l-7-4"/><path d="M9 9v.01M9 13v.01M9 17v.01"/>')
};

const STOPS = ['Place Audin', 'Square Port-Saïd', 'Sacré-Cœur', 'Champ de Manœuvres', "Jardin d'Essai"];
const WAIT = 2;
const DESTS = [["Jardin d'Essai", 24], ['Grande Poste', 15], ['Place des Martyrs', 19]];
const LOTS = [['Parking Audin', '350 m'], ['Parking Didouche', '650 m'], ['Parking El Hamma', '1.8 km']];
const FUELS = ['Mazot', 'Sans plomb', 'Avec plomb'];
const LEVEL = ['Empty', 'Low', 'Medium', 'Full'];
const TONE = ['err', 'warn', '', 'ok'];
const STATIONS = [
  { n: 'Naftal El Hamma', d: 0.85, f: [3, 2, 0] },
  { n: 'Naftal Belcourt', d: 1.4, f: [2, 3, 2] },
  { n: 'Naftal Didouche', d: 1.4, f: [1, 0, 1] }
];
const TAXIS = [['Taxi near Place Audin', '250 m'], ['Taxi near Sacré-Cœur', '400 m']];

const SHARED = ['stop', 'last', 'delay', 'trust', 'taken', 'parked', 'theme', 'user', 'role', 'conf', 'chk'];
let S = {
  stop: 0, last: Date.now(), delay: 0, trust: 92, parked: null, theme: null, user: null, role: 'Passenger', conf: 14, chk: 3,
  dest: 0, lot: 0, sel: null, fuel: 'All', sort: 'dist', st: 0, mode: 'in',
  taken: [[1, 2, 5, 6, 8, 10, 13, 15], [0, 3, 4, 7, 9, 11], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]]
};
const load = () => { try { Object.assign(S, JSON.parse(localStorage.mitsuki || '{}')); } catch (e) {} };
const save = () => { try { const o = {}; SHARED.forEach(k => o[k] = S[k]); localStorage.mitsuki = JSON.stringify(o); } catch (e) {} };
load();

const page = document.body.dataset.page;
const slotName = i => 'B' + String(i + 1).padStart(2, '0');
const free = l => 16 - S.taken[l].length;
const ago = () => { const m = Math.round((Date.now() - S.last) / 60000); return m < 1 ? 'just now' : m + ' min ago'; };
const etaTxt = () => S.stop < WAIT ? ((WAIT - S.stop) * 3 + S.delay) + ' min' : S.stop === WAIT ? 'Arriving' : 'Passed';
const score = s => s.f.reduce((a, b) => a + b, 0) - s.d * 1.5;
const dark = () => document.documentElement.dataset.theme === 'dark';
const theme = () => { document.documentElement.dataset.theme = S.theme || (window.matchMedia && matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'); };
const bars = l => `<span class="bars l${l}"><i></i><i></i><i></i></span>`;
const toast = (m, undo) => {
  const t = document.createElement('div'); t.className = 'toast'; t.append(m);
  if (undo) { const b = document.createElement('button'); b.textContent = 'Undo'; b.onclick = () => { undo(); t.remove(); }; t.append(b); }
  document.body.append(t); setTimeout(() => t.remove(), 3500);
};
const map = () => `<svg class="map" viewBox="0 0 340 170"><path d="M0 120 C80 100 120 40 200 60 S300 30 340 20"/><path d="M60 170 C90 110 150 120 190 90"/><path d="M230 170 L250 60"/><circle cx="200" cy="60" r="7"/><circle cx="120" cy="105" r="5"/></svg>`;
const timeline = () => STOPS.map((s, i) => `<div class="stop ${i <= S.stop ? 'done' : ''}">${i <= S.stop ? I.check : I.dot}<b>${s}</b></div>`).join('');

const lvl = v => v < 25 ? 'Low' : v < 50 ? 'Fair' : v < 75 ? 'Good' : 'High';
const HT = { Low: 'err', Fair: 'warn', Good: '', High: 'ok' };
const gauge = v => `<svg class="gauge" viewBox="0 0 200 140" role="img" aria-label="Honor level ${v} out of 100"><defs><linearGradient id="gg" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#FF5A5F"/><stop offset=".5" stop-color="#FF9E00"/><stop offset="1" stop-color="#34D399"/></linearGradient></defs>
  <path class="gt" d="M20 100A80 80 0 0 1 180 100" pathLength="100" fill="none" stroke-width="14" stroke-linecap="round"/>
  <path class="gv" d="M20 100A80 80 0 0 1 180 100" pathLength="100" fill="none" stroke="url(#gg)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${Math.max(v, 1)} 100"/>
  <g class="needle" style="transform:rotate(${v * 1.8 - 90}deg)"><line class="gn" x1="100" y1="100" x2="100" y2="38" stroke-width="3" stroke-linecap="round"/></g>
  <circle class="gh" cx="100" cy="100" r="7"/>
  <text class="gx s" x="20" y="124" text-anchor="middle">0</text><text class="gx s" x="180" y="124" text-anchor="middle">100</text>
  <text class="gx b" x="100" y="133" text-anchor="middle">${v}</text></svg>`;
const honor = () => { const v = S.trust, nx = v < 25 ? 25 : v < 50 ? 50 : v < 75 ? 75 : 100; return `<div class="card" style="cursor:default;text-align:center"><h3 style="text-align:left">Honor level</h3>${gauge(v)}
  <span class="tag ${HT[lvl(v)]}">${lvl(v)} honor</span><p class="t2" style="margin:10px 0 0">Confirmed reports raise your level, false reports lower it.</p>
  <div class="stats"><div><b>${S.conf}</b><small>Confirmed reports</small></div><div><b>${S.chk}</b><small>Check-ins</small></div><div><b>${v >= 100 ? 0 : nx - v}</b><small>Points to next level</small></div></div></div>`; };
const NAV = [['index', 'Home'], ['buses', 'Buses'], ['parking', 'Parking'], ['fuel', 'Fuel']];
function shell() {
  theme();
  $('#hd').innerHTML = `<header class="nav"><div class="wrap"><a class="brand" href="index.html"><img class="logo" src="logo.png" alt="" width="36" height="36">MITSUKI</a>
    <nav>${NAV.map(n => `<a href="${n[0]}.html" class="${page === n[0] ? 'on' : ''}">${n[1]}</a>`).join('')}</nav>
    <div class="acts"><button class="ibtn" data-a="theme" aria-label="Switch theme">${dark() ? I.sun : I.moon}</button><a class="btn sm" href="account.html">${S.user ? I.user + S.user : 'Log in'}</a></div></div></header>`;
  $('#ft').innerHTML = `<footer><div class="wrap"><span class="brand"><img class="logo" src="logo.png" alt="" width="28" height="28">MITSUKI</span><small>Made by team Elpise.</small></div></footer>`;
}

const GEO = {
  stops: [[36.7694, 3.0557], [36.7757, 3.058], [36.7645, 3.0505], [36.7525, 3.0675], [36.7469, 3.0757]],
  taxis: [[36.7699, 3.057], [36.765, 3.0495]],
  lots: [[36.7691, 3.0561], [36.7677, 3.0535], [36.749, 3.0715]],
  fuel: [[36.7465, 3.068], [36.7612, 3.0742], [36.7688, 3.052]]
};
const tileUrl = () => 'https://{s}.basemaps.cartocdn.com/' + (dark() ? 'dark_all' : 'light_all') + '/{z}/{x}/{y}{r}.png';
let LM, TL, LAYER, MAPEL, LKEY;
function marks(kind) {
  if (kind === 'buses') return [...GEO.stops.map((p, i) => [p[0], p[1], i === S.stop ? 'Line 06, ' + STOPS[i] : '', i === S.stop ? 'acc' : 'dot']), ...GEO.taxis.map(p => [p[0], p[1], 'Taxi', 'blue', () => toast('Pickup directions started')])];
  if (kind === 'parking') return GEO.lots.map((p, i) => [p[0], p[1], free(i) + ' free', S.lot === i ? 'acc' : '', () => A.lot(i)]);
  const b = STATIONS.reduce((a, s, i) => score(s) > score(STATIONS[a]) ? i : a, 0);
  return GEO.fuel.map((p, i) => [p[0], p[1], STATIONS[i].n.replace('Naftal ', ''), i === b ? 'acc' : '', () => A.station(i)]);
}
function placeMap() {
  const slot = $('#mapslot'), kind = { buses: 1, parking: 1, fuel: 1 }[page] && page;
  if (!slot || !window.L || !kind) return;
  if (!LM) {
    MAPEL = document.createElement('div'); MAPEL.className = 'lmap';
    LM = L.map(MAPEL).setView([36.766, 3.058], 13);
    TL = L.tileLayer(tileUrl(), { maxZoom: 19, subdomains: 'abcd', attribution: '© OpenStreetMap contributors © CARTO' }).addTo(LM);
    LAYER = L.layerGroup().addTo(LM);
  }
  slot.replaceWith(MAPEL); LM.invalidateSize();
  if (TL._url !== tileUrl()) TL.setUrl(tileUrl());
  LAYER.clearLayers();
  const pts = marks(kind).map(m => {
    const mk = L.marker([m[0], m[1]], { icon: L.divIcon({ className: 'mkw', html: `<span class="mk ${m[3]}">${m[2]}</span>`, iconSize: [0, 0] }) }).addTo(LAYER);
    if (m[4]) mk.on('click', m[4]);
    return [m[0], m[1]];
  });
  if (LKEY !== kind) { LM.fitBounds(pts, { padding: [30, 30], maxZoom: 15 }); LKEY = kind; }
}


const P = {
  index: () => `<section class="hero"><svg class="route" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice"><path class="dashed" d="M0 400H200Q230 400 230 370V300Q230 270 260 270H620Q650 270 650 240V120Q650 90 680 90H1200"/><path class="solid" pathLength="1" d="M0 440H260Q290 440 290 410V360Q290 330 320 330H900Q930 330 930 300V240"/><circle cx="290" cy="395" r="9"/><circle cx="930" cy="262" r="9"/></svg>
    <div class="wrap"><div><h1>Move around Algiers without wasting time.</h1>
    <p class="lead">One platform for buses and taxis, parking, and fuel stations, kept up to date by the drivers and riders who use them every day.</p>
    <div class="cta"><a class="btn" href="buses.html">Find a bus</a><a class="btn alt" href="parking.html">Check parking</a></div></div>
    <div class="card"><small>Line 06, Place Audin to Champ de Manœuvres</small><div class="big">${etaTxt()}</div>
    <p class="t2">to ${STOPS[WAIT]}, confirmed ${ago()} by the driver</p><span class="tag ${HT[lvl(S.trust)]}">${lvl(S.trust)} trust ${S.trust}%</span>
    <button class="btn alt full" data-a="checkin">Try a driver check-in</button></div></div></section>
    <section><div class="wrap"><h2>Three ways to save time</h2><div class="g3">${[
      [I.bus, 'Buses and taxis', 'See which line serves your destination, when it arrives, and how to change buses when no direct line exists.', 'buses', 'Find a bus'],
      [I.park, 'Parking', 'Pick a free space before you arrive, get guided to it, and find your car again later.', 'parking', 'Check parking'],
      [I.fuel, 'Fuel stations', 'See which fuels each station has before you drive there, and skip the empty pumps.', 'fuel', 'Find fuel']
    ].map(c => `<div class="card"><div class="ic">${c[0]}</div><h3>${c[1]}</h3><p class="t2">${c[2]}</p><a class="lnk" href="${c[3]}.html">${c[4]}${I.next}</a></div>`).join('')}</div></div></section>
    <section class="band"><div class="wrap"><h2>How the information stays reliable</h2><div class="g3">${[
      ['Drivers check in', 'One tap at each stop updates the position of the bus and the waiting time for the next stops.'],
      ['Riders confirm', 'Passengers confirm that a bus passed or is late. Reliable contributors earn a higher trust level.'],
      ['Everyone sees the result', 'Each arrival time shows how recent it is and how much the community trusts it.']
    ].map(c => `<div class="row" style="align-items:flex-start"><span class="ic" style="margin:0">${I.check}</span><div><h3>${c[0]}</h3><p class="t2">${c[1]}</p></div></div>`).join('')}</div></div></section>
    <section><div class="wrap"><h2>Built for the whole city</h2><div class="g3">${[
      [I.users, 'Passengers', 'Plan a trip, compare routes with a change, and know how long the wait will be.'],
      [I.bus, 'Drivers', 'Share your position with a single tap and report breakdowns or closed roads.'],
      [I.city, 'The city', 'Anonymous data shows busy lines and areas without service, to help transport planning.']
    ].map(c => `<div class="card"><div class="ic">${c[0]}</div><h3>${c[1]}</h3><p class="t2">${c[2]}</p></div>`).join('')}</div></div></section>`,

  buses: () => {
    const [dn, m] = DESTS[S.dest];
    const opts = [['Fastest bus route', m, 'Line 06 then Line 14, 1 change'], ['Bus and taxi', m - 2, 'Line 06 then a taxi, 1 change'], ['Next bus option', m + 12, 'Line 11 then Line 14, 1 change']];
    return `<section class="pg"><div class="wrap"><h1>Buses and taxis</h1><p class="lead">Choose where you are going and see the best way there, with arrival times from driver check-ins.</p>
    <div class="two"><div><div class="field">${I.pin} Place Audin, Alger Centre</div><div id="mapslot">${map()}</div>
    <h3>Destination</h3><div class="chips">${DESTS.map((d, i) => `<button class="chip ${S.dest === i ? 'on' : ''}" data-a="dest" data-v="${i}">${d[0]}</button>`).join('')}</div>
    <h3 class="mt">Routes to ${dn}</h3><p class="t2">No direct bus. Each option has one change.</p>
    ${opts.map((o, i) => `<div class="card ${i === 0 ? 'sel' : ''}"><div class="row"><div><h3>${o[0]}</h3><small>${o[2]}</small></div><span class="r">${o[1]} min</span></div></div>`).join('')}
    <h3 class="mt">Taxis nearby</h3>${TAXIS.map(t => `<div class="card hit row" data-a="toast" data-v="Pickup directions started"><span class="ic" style="margin:0">${I.car}</span><div><b>${t[0]}</b><br><small>${t[1]} away</small></div><span class="tag ok">Available</span></div>`).join('')}</div>
    <aside><div class="card"><div class="row"><h3>Line 06, live</h3><span class="tag ${HT[lvl(S.trust)]}">${lvl(S.trust)} trust ${S.trust}%</span></div><div class="big">${etaTxt()}</div>
    <small>to ${STOPS[WAIT]}, confirmed ${ago()} by driver check-in</small><div class="mt" style="margin-top:14px">${timeline()}</div>
    <h3 style="margin-top:16px">How is the bus running?</h3><div class="seg"><button data-a="passed">Bus passed</button><button data-a="late">Bus late</button></div></div>
    <div class="card"><h3>Driver check-in</h3><small>Current stop</small><div class="r" style="color:var(--text);font-size:20px">${STOPS[S.stop]}</div>
    <button class="btn full" data-a="checkin">I arrived at this stop</button><p class="t2" style="margin-top:10px">Next stop: ${STOPS[(S.stop + 1) % 5]}</p>
    <div class="seg"><button data-a="toast" data-v="Breakdown reported to riders">Breakdown</button><button data-a="toast" data-v="Road closure reported">Road closed</button></div></div></aside></div></div></section>`;
  },

  parking: () => `<section class="pg"><div class="wrap"><h1>Parking</h1><p class="lead">See free spaces in each lot before you drive, choose one, and get guided to it.</p>
    <div class="two2"><div><div id="mapslot">${map()}</div>${LOTS.map((l, i) => `<div class="card hit ${S.lot === i ? 'sel' : ''}" data-a="lot" data-v="${i}"><div class="row"><div><h3>${l[0]}</h3><small>${l[1]} away, live</small></div><span class="r">${free(i)} free</span></div><div class="meter"><i style="width:${free(i) / 16 * 100}%"></i></div></div>`).join('')}
    ${S.parked ? `<div class="card"><h3>Your parked spot</h3><p class="t2">Space ${slotName(S.parked.slot)}, ${LOTS[S.parked.lot][0]}, Level B</p><button class="btn alt full" data-a="clear">I found my car</button></div>` : ''}</div>
    <div class="card"><div class="row"><div><h3>${LOTS[S.lot][0]}</h3><small>Level B, ${free(S.lot)} free, updates live</small></div></div>
    <div class="slots">${Array.from({ length: 16 }, (_, i) => { const x = S.taken[S.lot].includes(i); return `<button class="slot ${x ? 'x' : ''} ${S.sel === i ? 's' : ''}" ${x ? 'disabled' : `data-a="slot" data-v="${i}"`}>${slotName(i)}</button>`; }).join('')}</div>
    <small>Green outline: free. Grey: taken. Blue: selected.</small>
    ${S.sel !== null ? `<div class="card sel" style="margin:16px 0 0"><h3>Guide to ${slotName(S.sel)}</h3><p class="t2">Drive straight, then turn right. ${slotName(S.sel)} is on the south side. Turn right in 25 m and follow the one-way aisle.</p><button class="btn" data-a="save">Save as my parked spot</button></div>` : ''}</div></div></div></section>`,

  fuel: () => {
    const fi = FUELS.indexOf(S.fuel);
    const L = STATIONS.map((s, i) => ({ ...s, i })).filter(s => fi < 0 || s.f[fi] > 0);
    const best = L.length ? L.reduce((a, b) => score(b) > score(a) ? b : a) : null;
    const rows = [...L].sort((a, b) => S.sort === 'dist' ? a.d - b.d : score(b) - score(a));
    const st = STATIONS[S.st];
    return `<section class="pg"><div class="wrap"><h1>Fuel stations</h1><p class="lead">Check which fuels each station has before you go, and avoid detours to empty pumps.</p>
    <div class="chips">${['All', ...FUELS].map(f => `<button class="chip ${S.fuel === f ? 'on' : ''}" data-a="fuelf" data-v="${f}">${f === 'All' ? 'All fuels' : f}</button>`).join('')}</div>
    <div id="mapslot">${map()}</div>
    ${best ? `<div class="card sel hit" data-a="station" data-v="${best.i}"><span class="tag ok">Best station</span><h3 style="margin-top:8px">${best.n}</h3><small>${best.d * 1000} m away, ${best.f.filter(x => x > 0).length} of ${FUELS.length} fuels available</small></div>` : '<div class="card">No station has this fuel right now.</div>'}
    <div class="seg" style="max-width:360px"><button class="${S.sort === 'dist' ? 'on' : ''}" data-a="sort" data-v="dist">Distance</button><button class="${S.sort === 'avail' ? 'on' : ''}" data-a="sort" data-v="avail">Availability</button></div>
    <div class="card scroll"><table><tr><th>Station</th><th>Distance</th>${FUELS.map(f => `<th>${f}</th>`).join('')}</tr>
    ${rows.map(s => `<tr class="hit ${S.st === s.i ? 'on' : ''}" data-a="station" data-v="${s.i}"><td><b>${s.n}</b></td><td>${s.d} km</td>${s.f.map(l => `<td>${bars(l)}<br><small>${LEVEL[l]}</small></td>`).join('')}</tr>`).join('')}</table></div>
    <div class="card"><h3>${st.n}</h3><span class="tag ok">Confirmed by the station</span>
    <p class="t2" style="margin-top:10px">${st.d * 1000} m away. Also in stock: engine oil and car accessories.</p>
    <div class="chips">${FUELS.map((f, i) => `<span class="tag ${TONE[st.f[i]]}">${f}: ${LEVEL[st.f[i]]}</span>`).join('')}</div>
    <button class="btn" style="margin-top:14px" data-a="toast" data-v="Directions opened">Get directions</button></div></div></section>`;
  },

  account: () => S.user ? `<section class="pg"><div class="wrap auth"><h1>Hello, ${S.user}</h1><p class="lead">${S.role}</p>
    ${honor()}
    <div class="card"><h3>Recent contributions</h3><p class="t2">Confirmed a bus passed, Line 06, today.<br>Reported a free space, Parking Audin, yesterday.</p></div>
    <h3>Theme</h3><div class="seg"><button class="${!dark() ? 'on' : ''}" data-a="theme" data-v="light">Light</button><button class="${dark() ? 'on' : ''}" data-a="theme" data-v="dark">Dark</button></div>
    <button class="btn alt full" data-a="logout">Log out</button><button class="btn alt full" data-a="reset">Reset demo data</button></div></section>`
    : `<section class="pg"><div class="wrap auth"><h1>${S.mode === 'in' ? 'Log in' : 'Create account'}</h1><p class="lead">Report, confirm, and check in to keep the information reliable.</p>
    <div class="seg"><button class="${S.mode === 'in' ? 'on' : ''}" data-a="mode" data-v="in">Log in</button><button class="${S.mode === 'up' ? 'on' : ''}" data-a="mode" data-v="up">Create account</button></div>
    <form>${S.mode === 'up' ? `<label class="field"><select name="role" id="role"><option>Passenger</option><option>Driver</option></select></label>
    <label class="field"><input name="name" placeholder="Full name" required></label><label class="field"><input name="email" type="email" placeholder="Email address" required></label>
    <div id="drv" hidden><label class="field"><input name="line" placeholder="Line number, for example 06"></label><label class="field"><input name="plate" placeholder="Vehicle plate"></label></div>`
      : `<label class="field"><select name="role"><option>Passenger</option><option>Driver</option></select></label><label class="field">${I.user}<input name="username" placeholder="Username" required></label>`}
    <label class="field"><input name="password" type="password" placeholder="Password" required minlength="4"></label>
    <button class="btn full">${S.mode === 'in' ? 'Log in' : 'Create account'}</button></form>
    <button class="btn alt full" data-a="guest">Continue as guest</button></div></section>`
};

/* actions */
const draw = () => { $('#main').innerHTML = P[page](); placeMap(); };
const A = {
  theme: v => { S.theme = v || (dark() ? 'light' : 'dark'); save(); shell(); draw(); },
  dest: v => { S.dest = +v; draw(); },
  lot: v => { S.lot = +v; S.sel = null; draw(); },
  slot: v => { S.sel = +v; draw(); },
  save: () => { S.parked = { lot: S.lot, slot: S.sel }; S.sel = null; save(); draw(); toast('Parked spot saved', () => { S.parked = null; save(); draw(); }); },
  clear: () => { S.parked = null; save(); draw(); },
  fuelf: v => { S.fuel = v; draw(); },
  sort: v => { S.sort = v; draw(); },
  station: v => { S.st = +v; draw(); },
  checkin: () => { S.chk++; S.stop = (S.stop + 1) % 5; S.last = Date.now(); if (S.stop === 0) S.delay = 0; save(); toast('Check-in sent to riders'); draw(); },
  passed: () => { S.trust = Math.min(99, S.trust + 1); S.conf++; save(); toast('Thanks, confirmation recorded'); draw(); },
  late: () => { S.delay += 2; save(); toast('Reported late, ETA updated', () => { S.delay = Math.max(0, S.delay - 2); save(); draw(); }); draw(); },
  mode: v => { S.mode = v; draw(); },
  guest: () => { S.user = 'Guest'; S.role = 'Guest'; save(); shell(); draw(); },
  logout: () => { S.user = null; save(); shell(); draw(); },
  toast: v => toast(v),
  reset: () => { try { localStorage.removeItem('mitsuki'); } catch (e) {} location.reload(); }
};
document.addEventListener('click', e => { const t = e.target.closest('[data-a]'); if (t && A[t.dataset.a]) A[t.dataset.a](t.dataset.v); });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = new FormData(e.target);
  S.user = String(f.get('name') || f.get('username') || 'Guest').trim().split(' ')[0] || 'Guest';
  S.role = f.get('role') || 'Passenger'; save(); shell(); draw();
});
document.addEventListener('change', e => { if (e.target.id === 'role') $('#drv').hidden = e.target.value !== 'Driver'; });

setInterval(() => {
  const l = Math.floor(Math.random() * 2), i = Math.floor(Math.random() * 16), a = S.taken[l], k = a.indexOf(i);
  if (k >= 0) a.splice(k, 1); else a.push(i);
  if (S.sel === i && S.lot === l && a.includes(i)) S.sel = null;
  save(); if (page === 'parking') draw();
}, 6000);
window.addEventListener('storage', () => { load(); shell(); if (page !== 'account') draw(); });

shell();
draw();
