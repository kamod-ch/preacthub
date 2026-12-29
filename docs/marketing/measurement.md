# Nutzaktionen

CI aktiviert auf main ein Matomo-Bild für Seitenaufrufe. Ein Bild verarbeitet keine JavaScript-Queue. Plausible ist ein optionaler Skript-Tag ohne garantierte Queue. Der einzige Ereignisweg ist eine getrennte Matomo-HTTP-Anfrage mit e_c=PreactHub, e_a=Ereignis und e_n=Seitenart oder Demo. Kein zusätzlicher Seitenaufruf. Keine URL der Seite, Referrer, Cookies, Texte, Paketnamen oder eigenen IDs. Der Server sieht technisch notwendige Netzwerkinformationen.

| Ereignis | Auslöser | erlaubtes e_n |
|---|---|---|
| install_copy | Installationsbefehl kopiert | profile, footer |
| docs_open | Dokumentationslink angeklickt | profile, footer |
| demo_start | erste Änderung oder Öffnung je montierter Demo | native, kamod, radix, nano, signals |
| checker_complete | gültige Eingabe ausgewertet | checker |
| badge_copy | Markdown erfolgreich kopiert | profile |
| feed_open | RSS-Link angeklickt | archive, comparison, footer |

Nur nach geklärter Freigabe PREACTPRESS_INCLUDE_MATOMO=true, PREACTHUB_EVENTS=matomo und PREACTHUB_EVENT_APPROVAL=true beim Build setzen. PREACTHUB_ANALYTICS muss leer bleiben. off, false und Plausible sperren diesen Weg. DNT und GPC sperren Ereignisse. Es gibt keine bestehende individuelle Einwilligungsverwaltung. Falls erforderlich, vor Aktivierung eine solche integrieren. Der Bildtracker hat eine eigene bestehende Freigabe und bleibt unabhängig. Standardmäßig keine Ereignisse, CI setzt die beiden neuen Schalter nicht.

Lokal mit pnpm test tests/events.test.ts gegen Mock prüfen. Kein Testversand. Spezifikation https://developer.matomo.org/api-reference/tracking-api

Keine verlässliche Sitzungsverknüpfung zwischen Bild und Ereignis belegt. Getrennt je Ereignis zählen, keine Personen, Abos oder Einbindungen ableiten. Nutzungsquote und Aufteilung nach Herkunft bleiben offen, bis der Anbieter sie aggregiert belegen kann.
