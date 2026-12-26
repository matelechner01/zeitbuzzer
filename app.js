/* Zeitbuzzer – der Host-Browser führt das Spiel, alle anderen schicken nur Eingaben.
   Fairness beim Buzzern: Jedes Handy gleicht seine Uhr laufend mit dem Host ab und schickt den
   Zeitpunkt des Drückens mit. Der Host wartet kurz auf alle und vergleicht dann diese Zeitpunkte. */
const BROKERS = { A: 'wss://broker.emqx.io:8084/mqtt', B: 'wss://broker.hivemq.com:8884/mqtt', C: 'wss://test.mosquitto.org:8081/mqtt' };
if (['localhost', '127.0.0.1'].includes(location.hostname)) BROKERS.L = 'ws://localhost:8888';
const PREFIX = 'zeitbuzzer-mt7k/', ABC = 'BCDFGHJKLMNPQRSTVWXZ', BUZZ_WAIT = 700, FREE_CARD = 3, SAY_TIME = 15;
const PACKS = { retro: 'Retro, 1960 bis 1999', modern: '2000 bis heute', ungarisch: 'Ungarisch', weihnachten: 'Weihnachten' };

const $app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rnd = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const ME = store.get('pid') || Array.from({ length: 12 }, () => ABC[rnd(20)]).join('');
store.set('pid', ME);

let S = null;            // öffentlicher Spielstand (für alle gleich)
let H = null;            // nur beim Host: Deck, aktueller Song …
let net = null, code = '', offset = 0, bestRtt = 1e9, lastState = 0, joinSince = 0;
const ui = { view: 'home', name: store.get('name') || '', code: '', tab: null, slot: null, buzzed: null, cy: '', ct: '', ca: '', err: '', devices: null, spid: '' };

/* ---------- Verbindung ---------- */
function connect(url, topics, onMsg, timeout = 7000) {
  return new Promise((res, rej) => {
    const c = mqtt.connect(url, { clientId: 'zb' + ME + rnd(1e6), keepalive: 20, reconnectPeriod: 1500, connectTimeout: timeout });
    const to = setTimeout(() => { c.end(true); rej(new Error('timeout')); }, timeout);
    c.on('error', () => {});
    c.on('message', (t, m) => { try { onMsg(t, JSON.parse(m.toString())); } catch (e) { console.warn(e); } });
    c.on('connect', () => { bestRtt = 1e9; c.subscribe(topics, { qos: 1 }, e => { if (!e) { clearTimeout(to); res(c); } }); });
    c.on('close', () => renderSoon());
  });
}
const toHost = m => { m.pid = ME; if (H) return onHostMsg(m); net?.publish(PREFIX + code + '/h', JSON.stringify(m), { qos: m.t === 'ping' ? 0 : 1 }); };
const toAll = m => net?.publish(PREFIX + code + '/s', JSON.stringify(m), { qos: m.t === 'pong' ? 0 : 1 });

/* ---------- Host: Spiellogik ---------- */
const M = () => S.src === 'spotify' ? Spotify : Preview;
const P = id => S.players.find(p => p.id === id);
const active = () => S.players[S.turn] || S.players[0];
function push() { S.seq++; saveHost(); toAll({ t: 'state', s: S }); render(); }
function saveHost() { const { next, timer, ...keep } = H; store.set('host', { S, H: keep, at: Date.now() }); }

async function createRoom(board) {
  if (!board && !saveName()) return;
  Preview.unlock();
  ui.view = 'wait'; ui.err = ''; render();
  const order = BROKERS.L ? ['L'] : ['A', 'B', 'C'];
  for (const k of order) {
    code = k + Array.from({ length: 4 }, () => ABC[rnd(20)]).join('');
    try { net = await connect(BROKERS[k], [PREFIX + code + '/h'], (t, m) => onHostMsg(m)); break; } catch { net = null; }
  }
  if (!net) { ui.view = 'home'; ui.err = 'Keine Verbindung zum Spielserver. Internet prüfen.'; return render(); }
  H = { deck: [], song: null, tr: null, seen: {}, packs: ['retro'], next: null };
  S = { seq: Date.now(), code, host: ME, phase: 'lobby', target: 10, src: Spotify.connected ? 'spotify' : 'preview', players: [], kicked: [], turn: 0, round: 0, bz: 0, buzz: null, slot: null, auto: false, steals: [], got: null, card: null, ok: null, judged: true, playing: false, loading: false, winner: null };
  if (!board) addPlayer(ME, ui.name);
  startHost();
}
async function resumeHost() {
  const saved = store.get('host'); if (!saved) return;
  Preview.unlock();
  ui.view = 'wait'; render();
  code = saved.S.code;
  try { net = await connect(BROKERS[code[0]], [PREFIX + code + '/h'], (t, m) => H && onHostMsg(m)); }
  catch { ui.view = 'home'; ui.err = 'Keine Verbindung zum Spielserver. Internet prüfen.'; return render(); }
  S = saved.S; S.steals ??= []; H = { ...saved.H, next: null };
  // Deck nach Änderungen an der Songliste bereinigen
  if (H.packs.some(k => !SONGS[k])) H.packs = ['retro'];
  const ok = new Set(H.packs.flatMap(k => SONGS[k]).map(x => x.t + x.a)); H.deck = H.deck.filter(x => ok.has(x.t + x.a)); S.playing = false; S.loading = false; if (S.buzz?.until) S.buzz.until = Date.now() + SAY_TIME * 1000;
  if (S.buzz?.pending) S.buzz = null;
  if (S.phase === 'lobby' && Spotify.connected) S.src = 'spotify';
  startHost();
}
function startHost() {
  ui.view = 'game'; push(); wake();
  if (S.src === 'spotify') loadDevices();
  clearInterval(H.timer);
  H.timer = setInterval(() => {
    let ch = false;
    for (const p of S.players) { const on = p.id === ME || Date.now() - (H.seen[p.id] || 0) < 16000; if (p.on !== on) { p.on = on; ch = true; } }
    if (ch) push(); else toAll({ t: 'state', s: S });
  }, 4000);
}
function addPlayer(id, name) {
  const p = { id, name: String(name).trim().slice(0, 14) || 'Gast', cards: [], pts: 0, on: true };
  if (S.phase !== 'lobby') p.cards.push(card(draw()));
  S.players.push(p);
}
const card = ({ y, t, a }) => ({ y, t, a });
function draw() {
  if (!H.deck.length) {
    const used = new Set(S.players.flatMap(p => p.cards.map(c => c.t)));
    if (H.song) used.add(H.song.t);
    const all = H.packs.flatMap(k => SONGS[k]);
    H.deck = shuffle(all.filter(s => !used.has(s.t)));
    if (!H.deck.length) H.deck = shuffle(all.slice());
  }
  return H.deck.pop();
}
// Nächsten Song schon im Hintergrund suchen, damit er sofort startet
function prefetch() {
  if (S.src === 'cards') return;
  H.next ??= (async () => {
    for (let i = 0; i < 6; i++) { const song = draw(), tr = await M().find(song); if (tr) return { song, tr }; }
    throw new Error('Keine Musik gefunden. Internet oder Werbeblocker prüfen.');
  })();
  H.next.catch(() => { H.next = null; });
}
async function newSong() {
  const r = ++S.round;
  Object.assign(S, { phase: 'play', bz: S.bz + 1, buzz: null, slot: null, auto: false, steals: [], got: null, card: null, ok: null, judged: true, playing: false, loading: S.src !== 'cards' });
  H.song = H.tr = null; push();
  if (S.src === 'cards') return;
  try {
    prefetch();
    let n = await H.next; H.next = null;
    if (S.round !== r) return;
    if (M().stale(n.tr)) n.tr = await M().find(n.song) || n.tr;
    H.song = n.song; H.tr = n.tr;
    if (S.round !== r) return;
    await M().play(n.tr); S.playing = true;
  } catch (e) { toast(e.name === 'NotAllowedError' ? 'Tippe auf „Musik an“' : e.message); }
  if (S.round !== r) return M().pause();
  S.loading = false; push();
  prefetch();
}
async function music(on) {
  if (S.src === 'cards') return;
  try {
    if (on) {
      if (!H.song) return newSong();
      if (M().stale(H.tr) && Preview.el?.src !== H.tr.url) H.tr = await M().find(H.song) || H.tr;
      if (S.src === 'preview' && Preview.el?.src === H.tr.url) await Preview.resume();
      else if (S.src === 'spotify' && H.started === S.round) await Spotify.resume();
      else await M().play(H.tr);
    } else { S.playing = false; H.started = S.round; push(); await M().pause(); return; }
    S.playing = true; push();
  } catch (e) { toast(e.message); }
}
function startGame() {
  if (!S.players.length) return toast('Noch niemand da. Mit dem Handy den QR-Code scannen.');
  if (!H.packs.length) return toast('Wähle mindestens ein Song-Paket');
  Preview.unlock();
  H.deck = []; H.next = null; H.song = null;
  for (const p of S.players) { p.cards = []; p.pts = 0; }
  for (const p of S.players) p.cards.push(card(draw()));
  S.turn = rnd(S.players.length); S.winner = null; ui.tab = null;
  newSong();
}
function reveal() {
  let c;
  if (S.src === 'cards') {
    const y = parseInt(ui.cy, 10);
    if (!(y > 1900 && y < 2100)) return toast('Bitte das Jahr von der Karte eintragen');
    c = { y, t: ui.ct.trim().slice(0, 60) || 'Eigene Karte', a: ui.ca.trim().slice(0, 60) };
    ui.cy = ui.ct = ui.ca = '';
  } else { if (!H.song) return; c = card(H.song); }
  const p = active(), cs = p.cards, fits = i => i != null && (i === 0 || cs[i - 1].y <= c.y) && (i === cs.length || cs[i].y >= c.y);
  if (S.auto) { const i = cs.findIndex(x => x.y > c.y); S.slot = i < 0 ? cs.length : i; }
  S.ok = fits(S.slot); S.got = null;
  if (S.ok) { cs.splice(S.slot, 0, c); S.got = { id: p.id, i: S.slot }; }
  else {
    const w = S.steals.find(x => fits(x.slot) && P(x.id));
    if (w) { const q = P(w.id); let i = q.cards.findIndex(x => x.y > c.y); if (i < 0) i = q.cards.length; q.cards.splice(i, 0, c); S.got = { id: q.id, i, steal: true }; }
  }
  S.card = c; S.phase = 'reveal'; S.judged = !cur(); if (S.buzz?.pending) S.buzz = null;
  push(); prefetch();
}
const cur = () => S.buzz?.order?.[S.buzz.cur];
// Nächster in der Buzzer-Reihenfolge; ist keiner mehr da, läuft die Musik weiter und der Buzzer ist frei
function advance() {
  if (S.phase !== 'play' || !cur()) return;
  S.buzz.cur++; S.buzz.said = false; S.buzz.until = cur() ? Date.now() + SAY_TIME * 1000 : 0; push();
  if (!cur() && !S.playing && S.players.some(p => !S.buzz.order.some(o => o.id === p.id))) music(true);
}
setInterval(() => { if (H && S?.phase === 'play' && cur() && !S.buzz.said && Date.now() > S.buzz.until + 500) advance(); }, 150);
function judge(yes) {
  if (S.judged || !cur()) return;
  S.judged = true; S.buzz.won = yes;
  if (yes) { const p = P(cur().id); if (p) p.pts++; }
  push();
}
function next() {
  const best = Math.max(...S.players.map(p => p.cards.length));
  if (best >= S.target) {
    const w = S.players.filter(p => p.cards.length === best).sort((a, b) => b.pts - a.pts)[0];
    S.phase = 'end'; S.winner = w.id; S.playing = false; M().pause?.().catch(() => {}); return push();
  }
  for (let i = 0; i < S.players.length; i++) { S.turn = (S.turn + 1) % S.players.length; if (active().on) break; }
  newSong();
}
function onHostMsg(m) {
  if (!H || !m || typeof m.pid !== 'string' || m.pid.length > 40) return;
  const now = Date.now();
  if (m.t === 'ping') { H.seen[m.pid] = now; return toAll({ t: 'pong', pid: m.pid, c: m.c, h: now }); }
  if (S.kicked.includes(m.pid)) return;
  let p = P(m.pid);
  if (m.t === 'hello') {
    H.seen[m.pid] = now;
    if (!p && S.players.length < 12) addPlayer(m.pid, m.name); else if (p) p.on = true;
    return push();
  }
  if (!p) return;
  if (m.t === 'buzz') {
    if (S.phase !== 'play' || m.r !== S.round || m.bz !== S.bz) return;
    // Zeitpunkt nur glauben, wenn er plausibel ist
    const at = Number.isFinite(m.at) && m.at <= now + 60 && m.at > now - 3000 ? m.at : now;
    if (S.buzz?.order) { // Nachzügler hinten anstellen
      if (S.buzz.order.some(o => o.id === p.id)) return;
      const free = !cur(); S.buzz.order.push({ id: p.id, name: p.name, d: Math.max(0, Math.round(at - S.buzz.t0)) });
      if (free) { S.buzz.until = now + SAY_TIME * 1000; S.buzz.said = false; }
      push(); if (free && S.playing) music(false);
      return;
    }
    if (!S.buzz) {
      S.buzz = { pending: true }; H.hits = {};
      const bz = S.bz;
      setTimeout(() => {
        if (!S.buzz?.pending || S.bz !== bz) return;
        const hits = Object.entries(H.hits).sort((a, b) => a[1] - b[1]);
        S.buzz = { t0: hits[0][1], cur: 0, said: false, until: Date.now() + SAY_TIME * 1000, order: hits.map(([id, t]) => ({ id, name: P(id)?.name || '?', d: Math.round(t - hits[0][1]) })) };
        push();
      }, BUZZ_WAIT);
      H.hits[m.pid] = at;
      push();
      if (S.playing) music(false);
    } else H.hits[m.pid] ??= at;
    return;
  }
  if (m.t === 'lock' && S.phase === 'play' && m.r === S.round && p === active() && S.slot == null && Number.isInteger(m.slot) && m.slot >= 0 && m.slot <= p.cards.length) { S.slot = m.slot; return push(); }
  if (m.t === 'said' && S.phase === 'play' && cur()?.id === p.id && !S.buzz.said) { S.buzz.said = true; return push(); }
  if (m.t === 'steal' && S.phase === 'play' && m.r === S.round && p !== active() && S.slot != null && !S.auto && p.pts >= 1 && Number.isInteger(m.slot) && m.slot >= 0 && m.slot <= active().cards.length
    && m.slot !== S.slot && !S.steals.some(x => x.id === p.id || x.slot === m.slot)) { p.pts--; S.steals.push({ id: p.id, slot: m.slot }); return push(); }
  if (m.t === 'skip' && S.phase === 'play' && m.r === S.round && p === active() && S.slot == null && !S.buzz && !S.loading && S.src !== 'cards' && p.pts >= 1) { p.pts--; return newSong(); }
  if (m.t === 'auto' && S.phase === 'play' && m.r === S.round && p === active() && S.slot == null && !S.loading && p.pts >= FREE_CARD) { p.pts -= FREE_CARD; S.auto = true; S.slot = 0; return push(); }
}
async function loadDevices() {
  try { ui.devices = await Spotify.devices(); if (!ui.devices.some(d => d.id === Spotify.device)) Spotify.setDevice((ui.devices.find(d => d.is_active) || ui.devices[0])?.id || null); }
  catch (e) { ui.devices = []; toast(e.message); }
  render();
}

/* ---------- Mitspieler ---------- */
async function join() {
  if (!saveName()) return;
  code = ui.code.trim().toUpperCase();
  if (!BROKERS[code[0]] || code.length !== 5) { ui.err = 'Der Code hat 5 Buchstaben und steht beim Host.'; return render(); }
  ui.view = 'wait'; ui.err = ''; joinSince = Date.now(); render();
  try { net = await connect(BROKERS[code[0]], [PREFIX + code + '/s'], onState, 12000); }
  catch { ui.view = 'home'; ui.err = 'Keine Verbindung zum Spielserver. Internet prüfen.'; return render(); }
  hello(); ping(); wake();
}
const hello = () => toHost({ t: 'hello', name: ui.name });
const ping = () => toHost({ t: 'ping', c: Date.now() });
function onState(topic, m) {
  if (m.t === 'pong') {
    if (m.pid !== ME) return;
    const now = Date.now(), rtt = now - m.c;
    // Beste (schnellste) Messung zählt; alte Bestwerte verblassen langsam
    if (rtt >= 0 && rtt <= bestRtt) { bestRtt = rtt; offset = m.h - (m.c + now) / 2; }
    return;
  }
  if (m.t !== 'state' || !m.s || (S && m.s.seq < S.seq)) return;
  lastState = Date.now();
  if (m.s.kicked.includes(ME)) { leave(); ui.err = 'Der Host hat dich aus dem Raum entfernt.'; return render(); }
  if (!m.s.players.some(p => p.id === ME)) { S = null; return; }
  const fresh = !S || m.s.seq !== S.seq || ui.view !== 'game' || ui.lost;
  S = m.s; ui.view = 'game'; ui.lost = false; store.set('room', code);
  if (fresh) render();
}
let tick = 0;
setInterval(() => {
  if (H || !net) return;
  tick++;
  if (tick % 4 === 0 || bestRtt > 1e8) { bestRtt *= 1.03; ping(); }
  if (!S) {
    if (tick % 3 === 0) hello();
    if (Date.now() - joinSince > 15000) { leave(); ui.err = 'Raum nicht gefunden. Ist die Seite beim Host noch offen?'; render(); }
  } else {
    const lost = Date.now() - lastState > 12000 || !net.connected;
    if (lost !== !!ui.lost) { ui.lost = lost; render(); }
  }
}, 1000);
function leave() {
  net?.end(true); clearInterval(H?.timer); if (H && S) M().pause?.().catch(() => {});
  net = S = H = null; ui.view = 'home'; ui.lost = false; ui.tab = ui.slot = null; store.set('room', null);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !net) return;
  wake(); if (!net.connected) net.reconnect(); if (!H) { hello(); ping(); }
});
let lock; async function wake() { try { lock = await navigator.wakeLock?.request('screen'); } catch {} }

/* ---------- Countdown nach dem Buzzern ---------- */
const left = () => Math.max(0, Math.min(SAY_TIME, Math.ceil((S.buzz.until - Date.now() - (H ? 0 : offset)) / 1000)));
const cdText = n => n ? `${n}` : 'Zeit um!';
const cdHtml = () => S.phase === 'play' && cur() && !S.buzz.said ? `<div class="cd ${left() ? '' : 'out'}" data-cd role="timer">${cdText(left())}</div>` : '';
let ac; const audio = () => { try { ac ??= new AudioContext(); if (ac.state === 'suspended') ac.resume(); } catch {} };
document.addEventListener('pointerdown', audio);
function beep(f, d) { if (!ac || ac.state !== 'running') return; const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = .15; o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); }
let cdLast = null;
setInterval(() => {
  const el = document.querySelector('[data-cd]'); if (!el || !S?.buzz?.order) { cdLast = null; return; }
  const n = left(); if (n === cdLast) return;
  if (H && cdLast != null) n === 0 ? beep(220, .7) : n <= 3 && beep(880, .1);
  cdLast = n; el.textContent = tr(cdText(n)); el.classList.toggle('out', !n);
}, 100);

/* ---------- Oberfläche ---------- */
let toastT; function toast(t) { const el = document.getElementById('toast'); el.textContent = tr(t); el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 4500); }
function saveName() { ui.name = ui.name.trim().slice(0, 14); if (!ui.name) { ui.err = 'Wie heißt du?'; render(); document.querySelector('[data-in=name]')?.focus(); return false; } store.set('name', ui.name); return true; }
let rq; const renderSoon = () => { cancelAnimationFrame(rq); rq = requestAnimationFrame(render); };
const DEC = { 1940: '#c9b79c', 1950: '#e0a96d', 1960: '#f0c14b', 1970: '#ee8a4a', 1980: '#ef7fa8', 1990: '#8fc4e8', 2000: '#9fd3a0', 2010: '#c3a9e6', 2020: '#7fd6c9' };
const color = y => DEC[Math.floor(y / 10) * 10] || DEC[y < 1950 ? 1940 : 2020];
const cardHtml = c => `<div class="card"><div class="y" style="background:${color(+c.y)}">${esc(c.y)}</div><div class="n"><b>${esc(c.t)}</b><span>${esc(c.a)}</span></div></div>`;
const btn = (act, label, cls = '', attr = '') => `<button class="btn ${cls}" data-a="${act}" ${attr}>${label}</button>`;
const n1 = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function render() {
  const tl = $app.querySelector('.tl'), top = tl?.scrollTop, key = tl?.dataset.k;
  const f = document.activeElement?.dataset?.in, sel = f && document.activeElement.selectionStart;
  const open = [...$app.querySelectorAll('details[open]')].map(d => d.id);
  const dt = $app.querySelector('.dock')?.scrollTop;
  $app.innerHTML = ui.view === 'home' ? vHome() : ui.view === 'wait' || !S ? vWait() : S.phase === 'lobby' ? vLobby() : S.phase === 'end' ? vEnd() : P(ME) ? vGame() : vBoard();
  localize($app);
  const an = S ? S.round + S.phase + (S.buzz ? !!S.buzz.order + '' + S.buzz.cur : '') : ''; $app.classList.toggle('still', an === ui.anim); ui.anim = an;
  open.forEach(id => { const d = document.getElementById(id); if (d) d.open = true; });
  const t2 = $app.querySelector('.tl'); if (t2 && t2.dataset.k === key) t2.scrollTop = top;
  const dk = $app.querySelector('.dock'); if (dk && dt) dk.scrollTop = dt;
  if (f) { const el = $app.querySelector(`[data-in=${f}]`); if (el) { el.focus(); try { el.setSelectionRange(sel, sel); } catch {} } }
}

function vHome() {
  const host = store.get('host'), room = store.get('room'), fresh = host && Date.now() - host.at < 12 * 3600e3;
  return `<main class="page"><div class="stack"><h1>Zeit&shy;buzzer</h1><p class="muted">Song hören, ins richtige Jahr einordnen. Wer zuerst buzzert, holt den Bonuspunkt.</p></div>
  ${ui.err ? `<p class="bad" role="alert">${esc(ui.err)}</p>` : ''}
  <label class="f">Dein Name<input type="text" data-in="name" maxlength="14" autocomplete="given-name" value="${esc(ui.name)}"></label>
  <div class="stack"><label class="f">Raumcode<input type="text" class="code" data-in="code" maxlength="5" autocomplete="off" autocapitalize="characters" value="${esc(ui.code || room || '')}"></label>${btn('join', 'Mitspielen')}</div>
  ${btn('help', '▶ So geht’s (Video)', 'ghost')}
  <hr><div class="stack">${fresh ? btn('resume', `Mein Raum ${esc(host.S.code)} weiterspielen`, 'ghost') : ''}${btn('board', 'Dashboard öffnen (Laptop, TV)', 'ghost')}${innerWidth < 900 ? btn('create', 'Raum am Handy öffnen und mitspielen', 'ghost') : ''}<p class="muted small">Das Dashboard zeigt allen den Spielstand und steuert das Spiel, du spielst zusätzlich mit dem Handy mit. Die Seite des Hosts muss offen bleiben.</p></div></main>`;
}
const vWait = () => `<main class="page"><h2>Verbinde …</h2><p class="muted">${code ? 'Raum ' + esc(code) : ''}</p>${btn('leave', 'Abbrechen', 'ghost')}</main>`;

const link = () => location.origin + location.pathname.replace(/index\.html$/, '') + '?r=' + code;
function vLobby() {
  const people = `<ul class="people">${S.players.map(p => `<li><span>${esc(p.name)}${p.id === S.host ? ' <span class="muted small">Host</span>' : ''}</span>${H && p.id !== ME ? `<button class="x" data-a="kick" data-v="${esc(p.id)}" aria-label="${esc(p.name)} entfernen">×</button>` : ''}</li>`).join('')}</ul>`;
  if (!H) return `<main class="page"><div><p class="muted">Raum ${esc(S.code)}</p><h2>Du bist dabei. Gleich startet der Host das Spiel.</h2></div>${people}${btn('leave', 'Raum verlassen', 'ghost')}</main>`;
  const q = qrcode(0, 'M'); q.addData(link()); q.make();
  return `<main class="page"><div class="join">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}<div><span class="muted">Scannen oder Code eingeben</span><b>${esc(S.code)}</b></div></div>
  ${btn('share', 'Einladungslink teilen', 'ghost')}${btn('help', '▶ So geht’s (Video)', 'ghost')}
  <div><h2>${n1(S.players.length, 'Spieler', 'Spieler')}</h2>${people}</div>
  <label class="check"><input type="checkbox" data-c="board" ${P(ME) ? '' : 'checked'}>Dieses Gerät ist nur Dashboard, spielt nicht mit</label>
  <label class="f">Musik<select data-c="src"><option value="spotify" ${S.src === 'spotify' ? 'selected' : ''}>Spotify, ganze Songs</option><option value="preview" ${S.src === 'preview' ? 'selected' : ''}>Hörproben (30 Sekunden)</option><option value="cards" ${S.src === 'cards' ? 'selected' : ''}>Echte Karten, eigene Musik</option></select></label>
  ${S.src === 'spotify' ? vSpotify() : S.src === 'cards' ? '<p class="muted small">Ihr scannt eure Karten wie gewohnt. Beim Auflösen trägt der Host das Jahr ein.</p>' : ''}
  ${S.src !== 'cards' ? `<div><b>Songs</b>${Object.entries(PACKS).map(([k, l]) => `<label class="check"><input type="checkbox" data-c="pack" value="${k}" ${H.packs.includes(k) ? 'checked' : ''}>${l} <span class="muted small">${SONGS[k].length}</span></label>`).join('')}</div>` : ''}
  <label class="f">Karten zum Sieg<select data-c="target">${[5, 7, 10, 12, 15].map(n => `<option ${n === S.target ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
  ${btn('start', 'Spiel starten', '', S.src === 'spotify' && !Spotify.connected ? 'disabled' : '')}${btn('close', 'Raum schließen', 'ghost')}</main>`;
}
function vSpotify() {
  if (!Spotify.connected) return `<div class="stack">${CONFIG.spotifyClientId ? '' : `<label class="f">Spotify Client-ID<input type="text" data-in="spid" autocomplete="off" spellcheck="false" value="${esc(ui.spid || Spotify.clientId)}"></label>
    <details id="sphelp"><summary>So bekommst du die Client-ID (einmalig)</summary><ol class="small"><li><a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">Spotify Developer Dashboard</a> öffnen und mit dem Premium-Konto anmelden.</li><li>„Create app“ wählen, Name egal, „Web API“ ankreuzen.</li><li>Als Redirect URI genau das eintragen:<br><code>${esc(Spotify.redirect)}</code></li><li>Speichern, Client ID kopieren und oben einfügen.</li></ol></details>`}${btn('splogin', 'Mit Spotify verbinden')}</div>`;
  const d = ui.devices;
  return `<div class="stack"><label class="f">Musik läuft auf<select data-c="dev">${!d ? '<option>Suche Geräte …</option>' : d.length ? d.map(x => `<option value="${esc(x.id)}" ${x.id === Spotify.device ? 'selected' : ''}>${esc(x.name)}</option>`).join('') : '<option>Kein Gerät gefunden</option>'}</select></label>
  <p class="muted small">Gerät fehlt? Dort Spotify öffnen, kurz einen Song abspielen, dann neu suchen. Am besten ein Gerät, dessen Bildschirm keiner sieht, sonst steht dort der Titel.</p><div class="row">${btn('devs', 'Neu suchen', 'ghost auto')}${btn('splogout', 'Spotify trennen', 'ghost auto')}</div></div>`;
}

function vGame() {
  const me = P(ME), act = active(), mine = act.id === ME, view = ui.steal && S.phase === 'play' ? act : P(ui.tab) || me, rev = S.phase === 'reveal';
  const placing = mine && !rev && S.slot == null, showSlots = view.id === act.id && !rev;
  if (ui.slotR !== S.round + '/' + act.cards.length) { ui.slot = null; ui.steal = false; ui.slotR = S.round + '/' + act.cards.length; }
  const stealing = canSteal(me) && ui.steal, chosen = stealing ? ui.slot : S.slot ?? (mine ? ui.slot : null);
  let list = '';
  if (rev) list += `<div class="reveal"><div class="y" style="background:${color(+S.card.y)}">${esc(S.card.y)}</div><div class="n"><b>${esc(S.card.t)}</b>${esc(S.card.a)}</div></div>
    <p class="verdict ${S.ok ? 'good' : 'bad'}">${S.ok ? `Richtig! Die Karte geht an ${esc(act.name)}.` : S.slot == null ? `${esc(act.name)} hat nicht eingeordnet.` : `Falsch eingeordnet, ${esc(act.name)} bekommt keine Karte.`}</p>${stealMsg()}<p style="margin:16px 0 4px;font-weight:700">${view.id === ME ? 'Deine Timeline' : 'Timeline von ' + esc(view.name)}</p>`;
  for (let i = 0; i <= view.cards.length; i++) {
    const c = view.cards, lab = !c.length ? 'Hier' : i === 0 ? `vor ${c[0].y}` : i === c.length ? `nach ${c[i - 1].y}` : c[i - 1].y === c[i].y ? `${c[i].y}` : `${c[i - 1].y} bis ${c[i].y}`;
    if (showSlots && placing) list += `<button class="slot ${chosen === i ? 'sel' : ''}" data-a="slot" data-v="${i}">${esc(lab)}</button>`;
    else if (showSlots && stealing && i !== S.slot && !S.steals.some(x => x.slot === i)) list += `<button class="slot ${chosen === i ? 'sel' : ''}" data-a="slot" data-v="${i}">${esc(lab)}</button>`;
    else if (showSlots && S.steals.some(x => x.slot === i)) list += `<div class="slot taken">Hitster! ${esc(P(S.steals.find(x => x.slot === i).id)?.name)}: ${esc(lab)}</div>`;
    else if (showSlots && S.slot === i && !S.auto) list += `<div class="slot ${mine ? 'sel' : 'taken act'}" style="display:grid;place-items:center">${mine ? '' : esc(act.name) + ': '}${esc(lab)}</div>`;
    if (i < c.length) list += cardHtml(c[i]);
  }
  const head = rev ? '' : `<div class="status"><h2>${stealing ? 'Wo gehört der Song wirklich hin?' : mine ? (S.slot != null ? (S.auto ? 'Wird für dich eingeordnet.' : 'Eingeordnet. Gleich wird aufgelöst.') : 'Du bist dran. Wo gehört der Song hin?') : S.slot != null ? `${esc(act.name)} ${S.auto ? 'lässt einordnen' : 'hat eingeordnet'}` : `${esc(act.name)} ist dran`}</h2>
    <p class="muted small">${S.loading ? 'Song wird geladen …' : S.src === 'cards' ? 'Karte scannen und Musik starten' : S.playing ? 'Musik läuft' : 'Musik pausiert'}${view.id !== ME ? ` · Du siehst die Timeline von ${esc(view.name)}` : ''}</p></div>`;
  return `<main class="game"><nav class="tabs" aria-label="Spieler">${S.players.map(p => `<button class="tab ${p.id === view.id ? 'on' : ''} ${p.id === act.id ? 'turn' : ''} ${p.on ? '' : 'off'}" data-a="tab" data-v="${esc(p.id)}">${p.id === ME ? 'Du' : esc(p.name)}<small>${n1(p.cards.length, 'Karte', 'Karten')} · ${n1(p.pts, 'Punkt', 'Punkte')}</small></button>`).join('')}</nav>
  ${ui.lost ? '<div class="warn" role="alert">Verbindung unterbrochen, verbinde neu …</div>' : ''}${head}
  <section class="tl" data-k="${esc(view.id + S.round + S.phase)}" ${rev ? 'style="padding-top:14px"' : ''}>${list}</section><footer class="dock">${dock(me, act, mine, rev, placing)}</footer></main>`;
}
const canSteal = me => !!me && S.phase === 'play' && S.slot != null && !S.auto && me.id !== active().id && me.pts >= 1 && !S.steals.some(x => x.id === me.id);
const stealMsg = () => S.got?.steal ? `<p class="verdict good">Hitster! ${S.got.id === ME ? 'Du schnappst' : esc(P(S.got.id)?.name) + ' schnappt'} ${S.got.id === ME ? 'dir' : 'sich'} die Karte.</p>` : S.steals.length ? '<p class="muted">Hitster! hat diesmal nichts gebracht.</p>' : '';
const judgeText = b => S.judged ? (b.won ? 'Gewusst: 1 Bonuspunkt' : 'Nicht gewusst, kein Bonuspunkt') : 'Titel und Interpret gewusst?';
const queueHtml = rest => rest.length ? `<div class="rank">Danach: ${rest.slice(0, 4).map(o => `${esc(o.name)} +${(o.d / 1000).toFixed(2).replace('.', ',')} s`).join(' · ')}</div>` : '';
function dock(me, act, mine, rev, placing, board) {
  let h = ''; const b = S.buzz, first = cur();
  if (board) h = '';
  else if (b?.pending) h += `<div class="first"><strong>${ui.buzzed === S.bz ? 'Gebuzzert!' : 'Buzzer!'}</strong>Wer war am schnellsten?</div>`;
  else if (first) {
    const own = first.id === ME, rest = b.order.slice(b.cur + 1);
    h += `<div class="first ${own ? 'me' : ''}"><strong>${b.cur ? (own ? 'Jetzt bist du dran!' : `Jetzt ist ${esc(first.name)} dran`) : own ? 'Du warst am schnellsten!' : `${esc(first.name)} war am schnellsten`}</strong>${rev ? judgeText(b) : b.said ? 'Antwort steht, warten auf die Auflösung.' : own ? 'Sag laut Titel und Interpret.' : 'Sagt jetzt Titel und Interpret.'}${rev ? '' : queueHtml(rest)}${cdHtml()}</div>`;
    if (!rev && own && !b.said) h += btn('said', 'Gesagt!');
  } else if (b?.order && !rev) h += `<div class="first"><strong>Keiner hat’s gewusst</strong>${b.order.length < S.players.length ? 'Wer noch nicht dran war, kann buzzern.' : 'Alle waren dran.'}</div>`;
  if (!board && !rev && !ui.steal && !b?.pending && b?.order && !b.said && !b.order.some(o => o.id === me.id)) h += `<button class="buzz small" data-buzz ${ui.buzzed === S.bz ? 'disabled' : ''}>BUZZER</button>`;
  if (!board && !rev && !b && !ui.steal) h += `<button class="buzz" data-buzz ${S.loading ? 'disabled' : ''}>BUZZER</button>`;
  if (placing && ui.slot != null) h += btn('lock', 'Hier einordnen');
  if (!board && canSteal(me)) h = (ui.steal ? `<div class="row">${btn('nosteal', 'Abbrechen', 'ghost auto')}${btn('steal', 'Hitster! setzen', 'auto', ui.slot == null ? 'disabled' : '')}</div>` : btn('dosteal', 'Hitster! (1 Punkt)')) + h;
  else if (!board && !rev && !mine) h = btn('dosteal', S.steals.some(x => x.id === me.id) ? 'Dein Hitster! ist gesetzt.' : S.auto ? 'Hitster! (diese Runde nicht möglich)' : me.pts < 1 ? 'Hitster! (1 Punkt nötig)' : 'Hitster! (gleich nach dem Einordnen)', '', 'disabled') + h;
  if (!rev && S.slot == null) {
    const x = [];
    if (mine && me.pts >= 1 && !b && S.src !== 'cards') x.push(btn('skip', 'Song tauschen (1 Punkt)', 'ghost auto', S.loading ? 'disabled' : ''));
    if (mine && me.pts >= FREE_CARD) x.push(btn('auto', `Einordnen lassen (${FREE_CARD} Punkte)`, 'ghost auto', S.loading ? 'disabled' : ''));
    if (x.length) h += `<div class="row">${x.join('')}</div>`;
  }
  if (!H) return h + (rev ? `<p class="muted small">${S.judged ? 'Der Host startet die nächste Runde.' : 'Der Host entscheidet.'}</p>` : '');
  if (rev) return h + (!S.judged ? `<div class="row">${btn('no', 'Nein', 'ghost auto')}${btn('yes', 'Ja, 1 Punkt', 'auto')}</div>` : btn('next', 'Nächste Runde')) + (S.src !== 'cards' ? btn('music', S.playing ? 'Musik aus' : 'Musik an', 'ghost') : '');
  if (S.src === 'cards' && S.slot != null && !b?.pending) h += `<div class="row"><input type="number" class="grow" style="flex:0 0 96px;width:96px" inputmode="numeric" data-in="cy" placeholder="Jahr" aria-label="Jahr" value="${esc(ui.cy)}"><input type="text" class="grow" data-in="ct" placeholder="Titel (optional)" aria-label="Titel" value="${esc(ui.ct)}"></div>`;
  h += `<div class="row">${S.src !== 'cards' ? btn('music', S.playing ? 'Pause' : 'Musik an', 'ghost auto', S.loading ? 'disabled' : '') : ''}${btn('reveal', 'Auflösen', 'auto', S.slot == null || b?.pending ? 'disabled' : '')}</div>`;
  if (first && !b.said) h += `<div class="row">${btn('hsaid', 'Gesagt', 'ghost auto')}${btn('adv', 'Nächster', 'ghost auto')}</div>`;
  const l = [];
  if (first?.id && b.said) l.push('<button class="link small" data-a="adv">Falsch, Nächster</button>');
  if (b?.order) l.push('<button class="link small" data-a="rebuzz">Buzzer wieder freigeben</button>');
  if (S.slot == null && !act.on) l.push(`<button class="link small" data-a="next">${esc(act.name)} überspringen</button>`);
  return h + (l.length ? `<div class="row" style="justify-content:space-between">${l.join('')}</div>` : '');
}
function vBoard() {
  const act = active(), rev = S.phase === 'reveal', b = S.buzz, first = cur(), cols = Math.max(S.target, ...S.players.map(p => p.cards.length + (p.id === act.id && !rev ? S.steals.length + (S.slot != null) : 0)));
  const marks = (p, i) => rev || p.id !== act.id ? '' : (S.slot === i && !S.auto ? '<i class="mark"></i>' : '') + S.steals.filter(x => x.slot === i).map(x => `<i class="mark st">${esc(P(x.id)?.name)}</i>`).join('');
  const q = qrcode(0, 'M'); q.addData(link()); q.make();
  let mid = '';
  if (rev) mid = `<div class="reveal"><div class="y" style="background:${color(+S.card.y)}">${esc(S.card.y)}</div><div class="n"><b>${esc(S.card.t)}</b>${esc(S.card.a)}</div></div>`;
  const banner = b?.pending ? '<div class="first"><strong>Buzzer!</strong>Wer war am schnellsten?</div>' : first ? `<div class="first"><strong>${b.cur ? `Jetzt ist ${esc(first.name)} dran` : `${esc(first.name)} war am schnellsten`}</strong>${rev ? judgeText(b) : b.said ? 'Antwort steht. Jetzt auflösen.' : 'Sagt jetzt Titel und Interpret.'}${rev ? '' : queueHtml(b.order.slice(b.cur + 1))}${cdHtml()}</div>`
    : b?.order && !rev ? `<div class="first"><strong>Keiner hat’s gewusst</strong>${b.order.length < S.players.length ? 'Wer noch nicht dran war, kann weiter buzzern.' : 'Alle waren dran.'}</div>` : '';
  const head = rev ? (S.got?.steal ? `Hitster! ${esc(P(S.got.id)?.name)} schnappt sich die Karte.` : S.ok ? `Richtig! Die Karte geht an ${esc(act.name)}.` : S.slot == null ? `${esc(act.name)} hat nicht eingeordnet.` : `Falsch, ${esc(act.name)} bekommt keine Karte.`) : S.slot != null ? `${esc(act.name)} ${S.auto ? 'lässt einordnen' : 'hat eingeordnet'}` : `${esc(act.name)} ist dran`;
  const sub = rev ? '' : S.slot != null && S.players.some(canSteal) ? 'Falsch? Jetzt am Handy „Hitster!“ drücken (1 Punkt), dann auflösen.' : S.loading ? 'Song wird geladen …' : S.src === 'cards' ? 'Karte scannen und Musik starten' : S.playing ? 'Musik läuft. Buzzern am Handy!' : 'Musik pausiert';
  const rows = S.players.map(p => `<li class="${p.id === act.id ? 'turn' : ''} ${p.on ? '' : 'off'}"><div class="who"><b>${esc(p.name)}</b><span>${p.cards.length} / ${S.target} · ${n1(p.pts, 'Punkt', 'Punkte')}</span></div><div class="cells" style="grid-template-columns:repeat(${cols},minmax(0,1fr))">${p.cards.map((c, i) => `${marks(p, i)}<div class="cell ${rev && S.got?.id === p.id && i === S.got.i ? 'new' : ''}"><b style="background:${color(+c.y)}">${esc(c.y)}</b><span>${esc(c.t)}</span></div>`).join('')}${marks(p, p.cards.length)}</div></li>`).join('');
  return `<main class="board"><header><div class="bs"><h1 class="${rev ? (S.got ? 'good' : 'bad') : ''}">${head}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div><div class="join mini">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}<b>${esc(S.code)}</b></div></header>
  <section class="mid">${mid}${banner}<div class="ctl">${dock({ pts: 0 }, act, false, rev, false, true)}</div></section>
  <ul class="rows tl ${S.players.length > 6 ? 'many lots' : S.players.length > 3 ? 'many' : ''}" data-k="board">${rows}</ul></main>`;
}
function vEnd() {
  const w = P(S.winner), r = [...S.players].sort((a, b) => b.cards.length - a.cards.length || b.pts - a.pts);
  return `<main class="page"><h1 style="overflow-wrap:anywhere">${w?.id === ME ? 'Du gewinnst!' : esc(w?.name) + ' gewinnt!'}</h1><ul class="final">${r.map(p => `<li><span>${esc(p.name)}</span>${n1(p.cards.length, 'Karte', 'Karten')}, ${n1(p.pts, 'Punkt', 'Punkte')}</li>`).join('')}</ul>${H ? btn('lobby', 'Noch ein Spiel') : '<p class="muted">Der Host kann ein neues Spiel starten.</p>'}${btn(H ? 'close' : 'leave', H ? 'Raum schließen' : 'Raum verlassen', 'ghost')}</main>`;
}

/* ---------- Eingaben ---------- */
const actions = {
  join, create: () => createRoom(false), board: () => createRoom(true), resume: resumeHost, start: startGame, reveal, next, devs: loadDevices,
  // Erklärvideo in der Sprache dieses Geräts, liegt über der Seite und bleibt bei Spielupdates offen
  help() {
    const d = document.createElement('dialog'); d.className = 'help';
    d.innerHTML = `<video controls autoplay playsinline src="video/zeitbuzzer-${LANG}.mp4"></video><button class="btn">${tr('Video schließen')}</button>`;
    d.querySelector('button').onclick = () => d.close(); d.onclose = () => d.remove();
    document.body.append(d); d.showModal(); d.querySelector('video').play().catch(() => {});
  },
  leave() { leave(); render(); },
  close(_, el) { if (el.dataset.sure) { store.set('host', null); leave(); render(); } else { el.dataset.sure = 1; el.textContent = tr('Wirklich schließen? Alle fliegen raus'); } },
  kick(v) { S.players = S.players.filter(p => p.id !== v); S.kicked.push(v); push(); },
  async share() { try { if (navigator.share) await navigator.share({ title: 'Zeitbuzzer', url: link() }); else { await navigator.clipboard.writeText(link()); toast('Link kopiert'); } } catch {} },
  splogin() { const id = (ui.spid || Spotify.clientId).trim(); if (!/^[0-9a-f]{32}$/i.test(id)) return toast('Die Client-ID hat 32 Zeichen (0–9, a–f)'); store.set('spid', id); saveHost(); Spotify.login(); },
  splogout() { Spotify.logout(); render(); },
  tab(v) { ui.tab = v === ME ? null : v; render(); },
  slot(v) { ui.slot = +v; render(); },
  dosteal() { ui.steal = true; ui.slot = null; render(); },
  nosteal() { ui.steal = false; ui.slot = null; render(); },
  steal() { const slot = ui.slot; ui.steal = false; ui.slot = null; toHost({ t: 'steal', r: S.round, slot }); render(); },
  lock() { toHost({ t: 'lock', r: S.round, slot: ui.slot }); },
  skip() { toHost({ t: 'skip', r: S.round }); },
  auto() { toHost({ t: 'auto', r: S.round }); },
  music() { music(!S.playing); },
  said() { toHost({ t: 'said' }); }, hsaid() { S.buzz.said = true; push(); }, adv: advance,
  yes() { judge(true); }, no() { judge(false); },
  rebuzz() { S.buzz = null; S.bz++; push(); },
  lobby() { S.phase = 'lobby'; for (const p of S.players) { p.cards = []; p.pts = 0; } S.buzz = null; push(); }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (el && !el.disabled) actions[el.dataset.a](el.dataset.v, el); });
function buzz(e) {
  const el = e.target.closest?.('[data-buzz]'); if (!el || el.disabled) return;
  if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  if (ui.buzzed === S.bz) return;
  ui.buzzed = S.bz;
  toHost({ t: 'buzz', r: S.round, bz: S.bz, at: Date.now() + (H ? 0 : offset) });
  document.querySelector('[data-buzz]')?.classList.add('down'); navigator.vibrate?.(60);
}
document.addEventListener('pointerdown', buzz); document.addEventListener('keydown', buzz);
document.addEventListener('keydown', e => { if (e.key === 'Enter' && ['name', 'code'].includes(e.target.dataset?.in) && ui.code) join(); });
document.addEventListener('input', e => { const k = e.target.dataset?.in; if (k) ui[k] = e.target.value; });
document.addEventListener('change', e => {
  const k = e.target.dataset?.c, v = e.target.value; if (!k || !H) return;
  if (k === 'src') { S.src = v; H.next = null; if (v === 'spotify' && Spotify.connected) loadDevices(); }
  if (k === 'pack') H.packs = e.target.checked ? [...H.packs, v] : H.packs.filter(x => x !== v);
  if (k === 'board') { if (e.target.checked) S.players = S.players.filter(p => p.id !== ME); else if (!P(ME)) addPlayer(ME, ui.name || 'Host'); }
  if (k === 'target') S.target = +v;
  if (k === 'dev') Spotify.setDevice(v);
  push();
});

/* ---------- Start ---------- */
(async () => {
  const r = new URLSearchParams(location.search).get('r');
  ui.code = (r || store.get('room') || '').toUpperCase().slice(0, 5);
  const back = await Spotify.callback();
  render();
  if (back) { toast(back); if (store.get('host')) resumeHost(); }
})();
