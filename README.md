# Zeitbuzzer

Musik-Timeline-Partyspiel fürs Wohnzimmer. Jeder hat seine Karten am eigenen Handy, und der schnellste Buzzer bekommt die Chance auf den Bonuspunkt.

**Spielen:** https://matelechner01.github.io/zeitbuzzer/

## So läuft eine Runde

1. Der Host öffnet einen Raum, alle anderen scannen den QR-Code.
2. Ein Song läuft. Wer dran ist, ordnet ihn in seine Timeline ein.
3. Gleichzeitig dürfen alle buzzern. Der Schnellste sagt laut Titel und Interpret, die Musik pausiert.
4. Der Host löst auf und bestätigt, ob der Buzzer richtig lag (1 Bonuspunkt).
5. Wer zuerst die eingestellte Kartenzahl hat, gewinnt.

Nach dem Buzzern bleiben 15 Sekunden zum Antworten („Gesagt!“ stoppt den Timer). Danach ist automatisch der Nächstschnellste dran, und wer noch nicht gebuzzert hat, kann es weiter tun.

Bonuspunkte: 1 Punkt tauscht den Song, für 3 Punkte wird der Song automatisch richtig eingeordnet. „Hitster!“ kostet 1 Punkt: Nach dem Einordnen tippt man eine andere Stelle. War die Einordnung falsch und die eigene richtig, bekommt man die Karte.

## Dashboard für alle

Am Laptop oder TV „Dashboard öffnen“ wählen. Es zeigt alle Timelines, Punkte und den schnellsten Buzzer und steuert das Spiel. Der Host spielt zusätzlich am eigenen Handy mit.

## Spotify einrichten (einmalig, Premium nötig)

1. Im [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) eine App anlegen, „Web API“ ankreuzen.
2. Redirect URI: `https://matelechner01.github.io/zeitbuzzer/`
3. Client ID in `config.js` eintragen oder beim ersten Verbinden in der App eingeben. Das Client Secret wird nicht gebraucht.

Nur der Host meldet sich an. Ohne Spotify laufen 30-Sekunden-Hörproben von Deezer bzw. iTunes.

## Technik

Statische Seite ohne Build. Der Browser des Hosts führt das Spiel, die Handys sprechen über öffentliche MQTT-Server (EMQX, HiveMQ, Mosquitto) mit ihm. Darüber laufen nur Vornamen und Spielstand, keine Spotify-Daten. Jedes Handy gleicht seine Uhr mit dem Host ab, damit beim Buzzern der Moment des Drückens zählt und nicht die Verbindung.

Songs stehen in `songs.js` und lassen sich zeilenweise ergänzen.

## Sprache

Standard ist Ungarisch, jedes Gerät kann auf Deutsch oder Englisch umschalten. Übersetzungen stehen in `lang.js`.

## Erklärvideo

Auf der Startseite und in der Lobby unter „So geht’s“. Dateien: `video/zeitbuzzer-hu.mp4`, `-en.mp4`, `-de.mp4`.
