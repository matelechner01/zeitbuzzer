// Sprache: Oberfläche ist auf Deutsch geschrieben und wird hier ins Ungarische übersetzt.
// Jedes Gerät merkt sich seine eigene Wahl. Songtitel und Namen bleiben unangetastet.
let LANG = (() => { try { return JSON.parse(localStorage.getItem('zb.lang')) || 'hu'; } catch { return 'hu'; } })();
const HU = {
  'Song hören, ins richtige Jahr einordnen. Wer zuerst buzzert, holt den Bonuspunkt.': 'Hallgasd meg a dalt, és tedd a megfelelő évhez. Aki a leggyorsabban csenget, bónuszpontot szerezhet.',
  'Dein Name': 'A neved', 'Raumcode': 'Szobakód', 'Mitspielen': 'Belépek a játékba',
  'Dashboard öffnen (Laptop, TV)': 'Kijelző megnyitása (laptop, tévé)', 'Raum am Handy öffnen und mitspielen': 'Szoba nyitása telefonon, én is játszom',
  'Das Dashboard zeigt allen den Spielstand und steuert das Spiel, du spielst zusätzlich mit dem Handy mit. Die Seite des Hosts muss offen bleiben.': 'A kijelző mindenkinek mutatja az állást, és innen irányítod a játékot. Te is a telefonoddal játszol. A házigazda oldala maradjon nyitva.',
  'Verbinde …': 'Csatlakozás…', 'Abbrechen': 'Mégse', 'Host': 'Házigazda',
  'Du bist dabei. Gleich startet der Host das Spiel.': 'Bent vagy! A házigazda mindjárt indítja a játékot.', 'Raum verlassen': 'Kilépés a szobából',
  'Scannen oder Code eingeben': 'Olvasd be, vagy írd be a kódot', 'Einladungslink teilen': 'Meghívó link megosztása',
  'Dieses Gerät ist nur Dashboard, spielt nicht mit': 'Ez az eszköz csak kijelző, nem játszik',
  'Musik': 'Zene', 'Spotify, ganze Songs': 'Spotify, teljes dalok', 'Hörproben (30 Sekunden)': 'Részletek (30 másodperc)', 'Echte Karten, eigene Musik': 'Igazi kártyák, saját zene',
  'Ihr scannt eure Karten wie gewohnt. Beim Auflösen trägt der Host das Jahr ein.': 'A kártyákat a szokásos módon olvassátok be. A megfejtésnél a házigazda írja be az évet.',
  'Songs': 'Dalok', 'International': 'Nemzetközi', 'Ungarisch': 'Magyar', 'Weihnachten': 'Karácsonyi',
  'Karten zum Sieg': 'Ennyi kártya kell a győzelemhez', 'Spiel starten': 'Játék indítása', 'Raum schließen': 'Szoba bezárása', 'Wirklich schließen? Alle fliegen raus': 'Biztosan bezárod? Mindenki kiesik',
  'So bekommst du die Client-ID (einmalig)': 'Így szerzel Client ID-t (egyszer kell)', 'öffnen und mit dem Premium-Konto anmelden.': 'megnyitása, belépés a Premium fiókkal.',
  '„Create app“ wählen, Name egal, „Web API“ ankreuzen.': 'Válaszd a „Create app” gombot, a név mindegy, pipáld be: „Web API”.', 'Als Redirect URI genau das eintragen:': 'Redirect URI-nak pontosan ezt írd be:', 'Speichern, Client ID kopieren und oben einfügen.': 'Mentsd el, másold ki a Client ID-t, és illeszd be fent.',
  'Mit Spotify verbinden': 'Spotify csatlakoztatása', 'Musik läuft auf': 'A zene itt szól', 'Suche Geräte …': 'Eszközök keresése…', 'Kein Gerät gefunden': 'Nincs eszköz',
  'Gerät fehlt? Dort Spotify öffnen, kurz einen Song abspielen, dann neu suchen. Am besten ein Gerät, dessen Bildschirm keiner sieht, sonst steht dort der Titel.': 'Hiányzik az eszköz? Nyisd meg rajta a Spotifyt, indíts el egy dalt, majd keress újra. Olyan eszközt válassz, amelynek a képernyőjét senki sem látja, mert ott a dal címe is megjelenik.',
  'Neu suchen': 'Új keresés', 'Spotify trennen': 'Spotify leválasztása',
  'Deine Timeline': 'A te idővonalad', 'Hier': 'Ide',
  'Wo gehört der Song wirklich hin?': 'Hová való igazából a dal?', 'Wird für dich eingeordnet.': 'A dal magától a helyére kerül.', 'Eingeordnet. Gleich wird aufgelöst.': 'Megvan! Mindjárt jön a megfejtés.', 'Du bist dran. Wo gehört der Song hin?': 'Te jössz! Hová való a dal?',
  'Song wird geladen …': 'Dal betöltése…', 'Karte scannen und Musik starten': 'Olvasd be a kártyát, és indítsd a zenét', 'Musik läuft': 'Szól a zene', 'Musik pausiert': 'A zene szünetel', 'Musik läuft. Buzzern am Handy!': 'Szól a zene. Csengess a telefonodon!',
  'Du': 'Te', 'Spieler': 'Játékosok', 'Verbindung unterbrochen, verbinde neu …': 'Megszakadt a kapcsolat, újracsatlakozás…',
  'Hitster! Du schnappst dir die Karte.': 'Hitster! Tiéd a kártya.', 'Hitster! hat diesmal nichts gebracht.': 'A Hitster! most nem jött be.',
  'Gewusst: 1 Bonuspunkt': 'Tudta: 1 bónuszpont', 'Nicht gewusst, kein Bonuspunkt': 'Nem tudta, nincs bónuszpont', 'Titel und Interpret gewusst?': 'Tudta a címet és az előadót?',
  'Gebuzzert!': 'Csengettél!', 'Buzzer!': 'Csengő!', 'Wer war am schnellsten?': 'Ki volt a leggyorsabb?', 'Jetzt bist du dran!': 'Most te jössz!', 'Du warst am schnellsten!': 'Te voltál a leggyorsabb!',
  'Antwort steht, warten auf die Auflösung.': 'Megvan a válasz, jön a megfejtés.', 'Antwort steht. Jetzt auflösen.': 'Megvan a válasz. Jöhet a megfejtés.', 'Sag laut Titel und Interpret.': 'Mondd ki hangosan a címet és az előadót.', 'Sagt jetzt Titel und Interpret.': 'Most mondja a címet és az előadót.',
  'Gesagt!': 'Kimondtam!', 'Gesagt': 'Kimondta', 'Nächster': 'Következő', 'Falsch, Nächster': 'Rossz, jöjjön a következő',
  'Keiner hat’s gewusst': 'Senki sem tudta', 'Wer noch nicht dran war, kann buzzern.': 'Aki még nem próbálta, csengethet.', 'Wer noch nicht dran war, kann weiter buzzern.': 'Aki még nem próbálta, csengethet.', 'Alle waren dran.': 'Már mindenki próbálta.',
  'BUZZER': 'CSENGŐ', 'Zeit um!': 'Lejárt!', 'Hier einordnen': 'Ide teszem', 'Hitster! setzen': 'Hitster! ide', 'Hitster! (1 Punkt)': 'Hitster! (1 pont)', 'Dein Hitster! ist gesetzt.': 'A Hitster! jelzésed él.', 'Hitster! (diese Runde nicht möglich)': 'Hitster! (ebben a körben nem lehet)', 'Hitster! (1 Punkt nötig)': 'Hitster! (1 pont kell hozzá)', 'Hitster! (gleich nach dem Einordnen)': 'Hitster! (várd meg a választást)',
  'Song tauschen (1 Punkt)': 'Másik dal (1 pont)', 'Einordnen lassen (3 Punkte)': 'Biztos hely (3 pont)',
  'Der Host startet die nächste Runde.': 'A házigazda indítja a következő kört.', 'Der Host entscheidet.': 'A házigazda dönt.', 'Nein': 'Nem', 'Ja, 1 Punkt': 'Igen, 1 pont', 'Nächste Runde': 'Következő kör', 'Musik aus': 'Zene ki', 'Musik an': 'Zene be', 'Pause': 'Szünet', 'Auflösen': 'Megfejtés',
  'Jahr': 'Év', 'Titel': 'Cím', 'Titel (optional)': 'Cím (nem kötelező)', 'Buzzer wieder freigeben': 'Csengő újraindítása',
  'Falsch? Jetzt am Handy „Hitster!“ drücken (1 Punkt), dann auflösen.': 'Rossz helyen van? Nyomj Hitster!-t a telefonodon (1 pont), utána jön a megfejtés.',
  'Du gewinnst!': 'Te nyertél!', 'Noch ein Spiel': 'Új játék', 'Der Host kann ein neues Spiel starten.': 'A házigazda új játékot indíthat.',
  'Keine Verbindung zum Spielserver. Internet prüfen.': 'Nincs kapcsolat a szerverrel. Ellenőrizd az internetet.', 'Keine Musik gefunden. Internet oder Werbeblocker prüfen.': 'Nem található zene. Ellenőrizd az internetet vagy a reklámblokkolót.', 'Tippe auf „Musik an“': 'Koppints a „Zene be” gombra',
  'Noch niemand da. Mit dem Handy den QR-Code scannen.': 'Még nincs itt senki. Olvassátok be a QR-kódot telefonnal.', 'Wähle mindestens ein Song-Paket': 'Válassz legalább egy dalcsomagot', 'Bitte das Jahr von der Karte eintragen': 'Írd be a kártyán lévő évet',
  'Der Code hat 5 Buchstaben und steht beim Host.': 'A kód 5 betűből áll, a házigazdánál látod.', 'Der Host hat dich aus dem Raum entfernt.': 'A házigazda eltávolított a szobából.', 'Raum nicht gefunden. Ist die Seite beim Host noch offen?': 'Nincs ilyen szoba. Nyitva van még a házigazda oldala?', 'Wie heißt du?': 'Hogy hívnak?', 'Link kopiert': 'Link kimásolva', 'Die Client-ID hat 32 Zeichen (0–9, a–f)': 'A Client ID 32 karakterből áll (0–9, a–f)',
  'Spotify-Anmeldung abgebrochen': 'A Spotify-belépés megszakadt', 'Spotify verbunden': 'Spotify csatlakoztatva', 'Spotify-Anmeldung fehlgeschlagen. Client-ID und Redirect-URI prüfen.': 'Nem sikerült a Spotify-belépés. Ellenőrizd a Client ID-t és a Redirect URI-t.', 'Spotify-Anmeldung abgelaufen, bitte neu verbinden': 'Lejárt a Spotify-belépés, csatlakoztasd újra', 'Spotify ist nicht verbunden': 'A Spotify nincs csatlakoztatva', 'Spotify: bitte noch einmal versuchen': 'Spotify: próbáld újra',
  'Spotify-Gerät schläft. Dort kurz einen Song starten, dann hier Gerät wählen.': 'A Spotify-eszköz alszik. Indíts el rajta egy dalt, majd válaszd ki itt.', 'Spotify lehnt ab. Host braucht Premium und Zugriff auf die Client-ID.': 'A Spotify elutasította. A házigazdának Premium és hozzáférés kell a Client ID-hoz.', 'Spotify-Limit erreicht, kurz warten': 'Elérted a Spotify-korlátot, várj egy kicsit'
};
const HU_RE = [
  [/^Mein Raum (\w+) weiterspielen$/, 'A(z) $1 szobám folytatása'], [/^Raum (\w+)$/, 'Szoba: $1'], [/^(.+) entfernen$/, '$1 eltávolítása'],
  [/^(\d+) Spieler$/, '$1 játékos'], [/^(\d+) Karten?$/, '$1 kártya'], [/^(\d+) Punkte?$/, '$1 pont'], [/^(\d+) Karten?, (\d+) Punkte?$/, '$1 kártya, $2 pont'],
  [/^Richtig! Die Karte geht an (.+)\.$/, 'Helyes! A kártya nyertese: $1'], [/^(.+) hat nicht eingeordnet\.$/, '$1 nem választott helyet.'], [/^Falsch(?: eingeordnet)?, (.+) bekommt keine Karte\.$/, 'Rossz hely, $1 nem kap kártyát.'],
  [/^Hitster! (.+) schnappt sich die Karte\.$/, 'Hitster! $1 viszi a kártyát.'], [/^(?:Du siehst die )?Timeline von (.+)$/, '$1 idővonala'],
  [/^(.*?)vor (\d+)$/, '$1$2 előtt'], [/^(.*?)nach (\d+)$/, '$1$2 után'], [/^(.*?)(\d+) bis (\d+)$/, '$1$2 és $3 között'],
  [/^(.+) lässt einordnen$/, '$1 biztos helyet kért'], [/^(.+) hat eingeordnet$/, '$1 már választott'], [/^Jetzt ist (.+) dran$/, 'Most $1 jön'], [/^(.+) ist dran$/, '$1 következik'],
  [/^(.+) war am schnellsten$/, '$1 volt a leggyorsabb'], [/^Danach: (.+)$/, 'Utána: $1'], [/^(.+) gewinnt!$/, '$1 nyert!'], [/^(.+) überspringen$/, '$1 kihagyása'], [/^Spotify-Fehler (\d+)$/, 'Spotify-hiba: $1']
];
function tr(text) {
  if (LANG !== 'hu') return text;
  const s = String(text), t = s.trim(); if (!t) return s;
  const one = x => { if (Object.hasOwn(HU, x)) return HU[x]; for (const [re, to] of HU_RE) if (re.test(x)) return x.replace(re, to); return null; };
  const out = one(t) ?? t.split(' · ').map(x => one(x) ?? x).join(' · ');
  return s.replace(t, () => out);
}
function localize(root) {
  document.documentElement.lang = LANG;
  if (LANG === 'hu') {
    const skip = '.card,.cell,.reveal,.who b,.mark,code,.join b,.people li > span:first-child:not(:has(span))', w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
    while (w.nextNode()) if (!w.currentNode.parentElement.closest(skip)) list.push(w.currentNode);
    for (const n of list) { const t = tr(n.data); if (t !== n.data) n.data = t; }
    for (const a of ['placeholder', 'aria-label']) for (const el of root.querySelectorAll(`[${a}]`)) el.setAttribute(a, tr(el.getAttribute(a)));
  }
  const b = document.createElement('button');
  b.className = 'lang'; b.dataset.a = 'lang'; b.textContent = LANG === 'hu' ? 'Deutsch' : 'Magyar'; b.lang = LANG === 'hu' ? 'de' : 'hu';
  const p = root.querySelector('.page'); if (p) p.prepend(b); else root.querySelector('.tabs, .board .bs')?.append(b);
}
