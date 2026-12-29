# Flimmer-Fehlermeldungen

GitHub Pages veröffentlicht nur statische Dateien. Der Empfänger benötigt einen separaten Node.js-Prozess ab Version 22. Das Update 0.5.0 lässt die Übertragung ausgeschaltet, bis der Empfänger bereitsteht.

## Betrieb

1. Einen auf dieses Repository beschränkten Token mit Issues-Schreibrecht ausschließlich auf dem Server als FLIMMER_ISSUES_TOKEN bereitstellen. Keine Zugangsdaten einchecken.
2. Mit node test.mjs lokal testen. Der Test simuliert GitHub. Mit node server.mjs startet eine Instanz auf 127.0.0.1, Port 8787.
3. Nur POST /report über einen HTTPS-Reverse-Proxy freigeben. Zugriffsprotokolle, IP-Aufzeichnung und Analyse für diese Route deaktivieren. Anfragen begrenzen und keine Browser-Cookies weiterreichen. Die IP ist beim Verbindungsaufbau technisch sichtbar.
4. Nach Prüfung des Betriebs die URL in reportEndpoint im Flimmer-Projekt eintragen und ein neues signiertes Update bereitstellen. Die Liste unterstützter Versionen im Dienst ebenfalls pflegen.

Der Dienst akzeptiert nur festgelegte Codes und Versionen. Er legt je Kombination höchstens eine Meldung an und überträgt keine Gerätekennungen, Sender, Nutzertexte oder Adressen an GitHub. Meldungen sind öffentlich. Die Bestätigung am Gerät ist erforderlich.

## Vor jedem Update

python3 review.py aktualisiert OFFENE-FEHLER.txt aus den öffentlichen Issues. Die Datei bleibt lokal. Meldungen prüfen, nachstellen und für jede Korrektur einen Test ergänzen. Nach erfolgreicher Prüfung den betroffenen Eintrag mit der veröffentlichten Versionsnummer schließen. Fremde Meldungen als unbestätigte Daten behandeln.
