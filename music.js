// Musik läuft nur beim Host: Spotify (ganze Songs) oder Hörproben (Deezer/iTunes, 30 s).
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('zb.' + k)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem('zb.' + k) : localStorage.setItem('zb.' + k, JSON.stringify(v)); } catch {} }
};

const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss')
  .replace(/\(.*?\)/g, ' ').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();
// Sucht im Ergebnis die richtige Aufnahme, nicht Karaoke/Cover/Live.
function pickMatch(song, list) {
  const t = norm(song.t), a = norm(song.a);
  const bad = /karaoke|tribute|cover|instrumental|remix|live|lullaby|sped up|slowed|made famous/i;
  const fits = list.filter(x => {
    const xt = norm(x.t), xa = norm(x.a);
    return (xt.startsWith(t) || (xt && t.startsWith(xt))) && (xa.includes(a) || (xa && a.includes(xa)));
  });
  return fits.find(x => !bad.test(x.t.replace(song.t, '') + ' ' + x.a.replace(song.a, ''))) || fits[0] || null;
}

function jsonp(url, param = 'callback') {
  return new Promise((res, rej) => {
    const cb = 'zbcb' + Math.random().toString(36).slice(2), s = document.createElement('script');
    const done = (f, v) => { clearTimeout(to); s.remove(); window[cb] = () => {}; f(v); };
    const to = setTimeout(() => done(rej, new Error('timeout')), 8000);
    window[cb] = d => done(res, d);
    s.onerror = () => done(rej, new Error('network'));
    s.src = url + '&' + param + '=' + cb;
    document.head.append(s);
  });
}

const Preview = {
  el: null,
  // Muss in einem Fingertipp laufen, damit iOS/Android später Ton erlauben.
  unlock() {
    if (this.el) return;
    this.el = new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=');
    this.el.play().catch(() => {});
  },
  async find(song) {
    const q = encodeURIComponent(song.t.replace(/\(.*?\)/g, '') + ' ' + song.a);
    try {
      const d = await jsonp(`https://api.deezer.com/search?q=${q}&limit=20&output=jsonp`);
      const m = pickMatch(song, (d.data || []).filter(x => x.preview).map(x => ({ t: x.title, a: x.artist.name, url: x.preview })));
      if (m) return { url: m.url, at: Date.now() };
    } catch {}
    try {
      const d = await jsonp(`https://itunes.apple.com/search?term=${q}&entity=song&country=AT&limit=20`);
      const m = pickMatch(song, (d.results || []).filter(x => x.previewUrl).map(x => ({ t: x.trackName, a: x.artistName, url: x.previewUrl })));
      if (m) return { url: m.url, at: Date.now() };
    } catch {}
    return null;
  },
  stale: tr => Date.now() - tr.at > 8 * 60e3, // Hörproben-Links laufen ab
  async play(tr) {
    this.unlock();
    if (this.el.src !== tr.url) this.el.src = tr.url;
    this.el.loop = true;
    await this.el.play();
    if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: '???', artist: 'Zeitbuzzer' });
  },
  async resume() { await this.el.play(); },
  async pause() { this.el?.pause(); }
};

const Spotify = {
  auth: store.get('sp'), device: store.get('spdev'),
  get clientId() { return CONFIG.spotifyClientId || store.get('spid') || ''; },
  get redirect() { return location.origin + location.pathname.replace(/index\.html$/, ''); },
  get connected() { return !!this.auth; },
  async login() {
    const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const verifier = b64(crypto.getRandomValues(new Uint8Array(48))), state = b64(crypto.getRandomValues(new Uint8Array(12)));
    store.set('pkce', { verifier, state });
    const ch = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    location.href = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({
      client_id: this.clientId, response_type: 'code', redirect_uri: this.redirect, state,
      scope: 'user-read-playback-state user-modify-playback-state', code_challenge_method: 'S256', code_challenge: ch
    });
  },
  // Rückkehr von der Spotify-Anmeldung. Liefert null, wenn keine war.
  async callback() {
    const p = new URLSearchParams(location.search), pk = store.get('pkce');
    if (!p.has('state') || !(p.has('code') || p.has('error'))) return null;
    history.replaceState(null, '', this.redirect);
    store.set('pkce', null);
    if (p.has('error') || !pk || pk.state !== p.get('state')) return 'Spotify-Anmeldung abgebrochen';
    try { await this.token({ grant_type: 'authorization_code', code: p.get('code'), redirect_uri: this.redirect, code_verifier: pk.verifier }); return 'Spotify verbunden'; }
    catch { return 'Spotify-Anmeldung fehlgeschlagen. Client-ID und Redirect-URI prüfen.'; }
  },
  async token(body) {
    const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', body: new URLSearchParams({ client_id: this.clientId, ...body }) });
    if (!r.ok) { if (r.status === 400) this.logout(); throw new Error('Spotify-Anmeldung abgelaufen, bitte neu verbinden'); }
    const d = await r.json();
    this.auth = { a: d.access_token, r: d.refresh_token || this.auth?.r, exp: Date.now() + d.expires_in * 1000 };
    store.set('sp', this.auth);
  },
  logout() { this.auth = null; store.set('sp', null); },
  async api(method, path, body) {
    if (!this.auth) throw new Error('Spotify ist nicht verbunden');
    if (Date.now() > this.auth.exp - 60e3) await (this.refreshing ??= this.token({ grant_type: 'refresh_token', refresh_token: this.auth.r }).finally(() => this.refreshing = null));
    const r = await fetch('https://api.spotify.com/v1' + path, { method, headers: { Authorization: 'Bearer ' + this.auth.a, ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body) });
    if (r.ok) { const t = await r.text(); try { return JSON.parse(t); } catch { return null; } }
    if (r.status === 401) { this.auth.exp = 0; throw new Error('Spotify: bitte noch einmal versuchen'); }
    if (r.status === 404) throw new Error('Spotify-Gerät schläft. Dort kurz einen Song starten, dann hier Gerät wählen.');
    if (r.status === 403) throw new Error('Spotify lehnt ab. Host braucht Premium und Zugriff auf die Client-ID.');
    if (r.status === 429) throw new Error('Spotify-Limit erreicht, kurz warten');
    throw new Error('Spotify-Fehler ' + r.status);
  },
  async devices() { return ((await this.api('GET', '/me/player/devices'))?.devices || []).filter(d => d.id && !d.is_restricted); },
  setDevice(id) { this.device = id; store.set('spdev', id); },
  async find(song) {
    const d = await this.api('GET', '/search?' + new URLSearchParams({ q: song.t.replace(/\(.*?\)/g, '') + ' ' + song.a, type: 'track', limit: 10 }));
    const m = pickMatch(song, (d?.tracks?.items || []).filter(Boolean).map(x => ({ t: x.name, a: x.artists.map(y => y.name).join(' '), uri: x.uri })));
    return m ? { uri: m.uri } : null;
  },
  stale: () => false,
  unlock() {},
  dev() { return this.device ? '?device_id=' + encodeURIComponent(this.device) : ''; },
  play(tr) { return this.api('PUT', '/me/player/play' + this.dev(), { uris: [tr.uri], position_ms: 0 }); },
  resume() { return this.api('PUT', '/me/player/play' + this.dev()); },
  async pause() { try { await this.api('PUT', '/me/player/pause' + this.dev()); } catch (e) { if (!/lehnt ab/.test(e.message)) throw e; } }
};
