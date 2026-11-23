# Bonus promozionali · pagina pubblica e checkout

## Decisione da applicare

Per ciascun ordine il cliente seleziona un segnalatore, uno o più codici sconto promozionali, oppure prosegue senza codice. La campagna sconto è l’unica delle tre modalità che riduce il prezzo pagato da chi compra. Nei messaggi pubblici chiamarla «sconto immediato». Questa interpretazione deriva dalle parole di Antonino «sconto sull’acquisto». Un credito per un acquisto futuro richiederebbe condizioni e calcoli differenti.

| Scelta confermata dal cliente | Prezzo pagato | Premio personale al segnalatore | Budget promozioni della LTD |
| --- | --- | --- | --- |
| Codice di un segnalatore diretto valido | Prezzo corrente del carrello | 21%, 27% o 35% sulle sole righe idonee | Zero quota generata |
| Campo vuoto | Prezzo corrente del carrello | Zero | Aumenta della quota teorica sulle sole righe idonee. Il margine eccedente resta all’azienda. |
| Uno o più codici promozionali validi | Prezzo ridotto dal 3% al 13% sui prodotti ammessi | Zero | Zero quota generata. Per le campagne finanziate dal budget, il gestionale consuntiva l’utilizzo secondo la metrica della campagna. |

I tre esiti sono alternativi sull’intero ordine. Proposta per il carrello misto con codice sconto: le righe escluse restano al prezzo corrente, senza una seconda attribuzione automatica. Se nessuna riga è idonea, segnalare l’esito e chiedere se cambiare codice o proseguire senza. L’ordine successivo ha una nuova scelta.

## Cosa trova il cliente nella pagina

La pagina allegata è una bozza HTML autonoma. L’indirizzo proposto per il negozio è **/it/bonus-promozionali**. La tabella elenca, per prodotto e variante, codice copiabile, sconto, prodotti ammessi e validità. Ogni scheda prodotto mostra in due voci distinte il premio destinato al segnalatore e lo sconto al cliente con il relativo codice, con le rispettive condizioni e date. Prima del pagamento il modulo identifica il codice e riepiloga la scelta. Se non ci sono campagne reali attive, mostrare uno stato vuoto. Il sito di produzione riceve solo le campagne approvate; nessun codice dimostrativo va importato nel catalogo operativo.

## Come pubblicare e rinnovare il mese

1. Antonino sceglie il codice, l’elenco esatto degli articoli o varianti, la percentuale tra 3% e 13% inclusi, il periodo e le condizioni. Per categoria occorre risolvere un elenco di prodotti verificabile. Se previsti, specificare limite utilizzi, massimale e budget della campagna.
2. Gabriele prepara una bozza con ID campagna e versione, data/ora di inizio, data/ora di fine e fuso Europe/Rome. Conservare tempi con fuso esplicito e usare l’ora del server. Se il pubblico legge «fino al 30 novembre incluso», per il server la scadenza esclusiva è il 1º dicembre alle 00:00 in Italia.
3. Dopo l’approvazione di Antonino rendere visibili solo le versioni pubblicate e in corso. Pagina, schede prodotto e checkout devono leggere lo stesso catalogo di campagne. Un aggiornamento deve raggiungere anche le pagine in cache.
4. Alla scadenza il codice smette di funzionare e l’offerta esce dalla tabella delle offerte attive. Per il rinnovo mensile, creare una nuova versione approvata con le date successive. È possibile mantenere la stessa stringa in periodi consecutivi senza sovrapposizioni. Gli ordini passati conservano la versione iniziale.
5. Se una campagna cambia o scade prima dell’autorizzazione del pagamento, mostrare i nuovi importi e ottenere una nuova conferma. Una notifica bancaria ricevuta più tardi per un pagamento già autorizzato usa la versione confermata con l’ordine.

## Prezzi e margine

Uno sconto pubblico annunciato mediante codice può rientrare nelle regole sul prezzo precedente. Per i beni interessati predisporre lo storico prezzi per articolo e canale, il prezzo precedente pertinente e il prezzo promozionale. In via generale il riferimento è il minimo applicato alla generalità dei consumatori nei 30 giorni precedenti, con le eccezioni previste. Per un annuncio generale mostrare le informazioni richieste sui singoli beni nel punto di vendita online. Verificare anche le campagne rinnovate: spostare la data di fine non azzera lo storico. Prima dell’annuncio verificare che la percentuale pubblicizzata e i prezzi esposti siano coerenti, evitando di usare un listino teorico per esagerare lo sconto. [Codice del consumo, art. 17-bis](https://www.normattiva.it/atto/caricaDettaglioAtto?art.versione=1&atto.articolo.numero=17&atto.articolo.sottoArticolo=2&atto.codiceRedazionale=005G0232&atto.dataPubblicazioneGazzetta=2005-10-08) · [Commissione europea, orientamenti sui codici pubblici e sugli annunci generali](https://eur-lex.europa.eu/legal-content/IT/TXT/?uri=celex%3A52021XC1229%2806%29)

Per il cliente usare prezzi dei prodotti IVA inclusa quando dovuta. Proposta: calcolare lo sconto sulle sole righe ammesse e tenere fuori la spedizione, salvo diversa condizione espressa. Per il controllo di redditività usare il corrispettivo netto dopo lo sconto, il costo di acquisto, i costi vivi e il margine minimo scelto da Antonino. La quota teorica per segnalazione e l’importo dello sconto al cliente hanno basi e finalità distinte.

## Due esempi per il collaudo

- **Un articolo e un codice sconto.** Prezzo al pubblico 100 €, codice di prova al 10%, articolo ammesso. Riga sconto 10 €, merce da pagare 90 €, premio al segnalatore 0 €, nuova quota promozioni 0 €. Nel reso integrale della riga, il rimborso merce è 90 €. Eventuali spese di spedizione o di recesso seguono le condizioni applicabili. Valori dimostrativi.
- **Carrello misto.** Articolo A da 80 € ammesso, articolo B da 20 € escluso, codice di prova al 10%. La riduzione è 8 € su A. Il totale merce diventa 92 €. Per un reso totale del solo B si rimborsano 20 € di merce e si conserva lo sconto di A. Se si rende invece A si rimborsano 72 € di merce, con rettifica dell’utilizzo della campagna secondo le sue condizioni. Nessuna quota del 21/27/35% matura in questo ordine.

## Dove collegarla nella versione di collaudo

- Nella testata Next, aggiungere «Bonus promozionali» accanto alle voci negozio e inviti e usare il percorso localizzato. Il file HTML consegnato è riutilizzabile come riferimento di interfaccia. [Testata del negozio, versione esaminata](https://github.com/AntoninoGatto/wheandback-platform/blob/c8d186ca4572a2e315bd1b30ad244aefabffcbf6/apps/storefront-next/src/components/StorefrontHeader.tsx)
- Nel carrello offrire un identificativo segnalatore oppure un elenco di coupon modificabile uno per volta. Permettere più coupon su SKU diversi. Se più coupon selezionati coprono uno SKU, proporre quello più conveniente, mostrarne gli effetti e ottenere la scelta. Un cambio di modalità richiede il ricalcolo e conferma. Ogni codice deve avere un tipo univoco. [Checkout della versione esaminata](https://github.com/AntoninoGatto/wheandback-platform/blob/c8d186ca4572a2e315bd1b30ad244aefabffcbf6/apps/storefront-next/src/app/%5Blocale%5D/checkout/page.tsx)
- Il server convalida codice, data, ammissibilità per riga e disponibilità. Ricalcolare al cambio quantità, sostituzione codice o scadenza. Prima di creare o aggiornare la sessione Stripe, far coincidere gli importi di carrello, pagamento, conferma e documenti fiscali. Collegare allo sconto un aggiustamento di prezzo per riga per evitare di sottrarlo due volte.
- Se esistono limiti o budget, riservare e rilasciare l’importo in modo atomico; confermare l’utilizzo una sola volta per pagamento riuscito e stornare la parte corretta in caso di reso. Impedire che il medesimo ordine con codice sconto attivi il vecchio flusso referral o aumenti il fondo interno. I dati nel browser servono alla visualizzazione. [Flussi documentati nella versione esaminata](https://github.com/AntoninoGatto/wheandback-platform/blob/c8d186ca4572a2e315bd1b30ad244aefabffcbf6/docs/BLOCCO-4-REFERRAL.md)
- Nel gestionale distinguere sconto concesso al cliente, utilizzo del budget di campagna e quota generata dagli ordini vuoti. Una campagna può usare il budget già maturato senza generare nuovo budget sul medesimo ordine. Il giroconto bancario e le rilevazioni contabili della LTD restano eventi distinti.

## Modello mensile e alimentazione della pagina

Usare 13_Modello_bonus_mensili.xlsx per raccogliere le decisioni di Antonino. Compilare una riga per ciascun articolo e versione di campagna. Una nuova versione serve per il rinnovo. Prima della pubblicazione verificare approvazione, margini, prezzi di riferimento e limiti. Il modello è vuoto e non attiva offerte.

Nella pagina HTML il blocco JSON published-campaigns contiene un elenco inizialmente vuoto. Il servizio del catalogo può popolarlo con le sole versioni pubblicate, associando code al codice, sku alla variante, product al nome pubblico e percent al numero percentuale da 3 a 13. start ed end sono date ISO nel formato anno-mese-giorno, entrambe incluse, fuso Europe/Rome. category e productPath sono facoltativi. Esporre i limiti d’uso eventualmente scelti prima dell’acquisto. Nel negozio escludere gli esempi dalla pubblicazione e collegare la convalida dei prezzi e del codice al server del checkout.

## Schede prodotto e aggiornamento automatico

Una sola pubblicazione per periodo contiene due insiemi indipendenti. Il primo assegna a ciascuno SKU/variante la fascia premio sostenibile e approvata, con il suo intervallo e l’eventuale regola ordinaria valida. Il secondo abbina codice + versione + SKU allo sconto percentuale e al periodo. Lo stesso codice può avere più righe per varianti differenti. Ogni regola indica la fonte del costo/listino. Le condizioni di ammissibilità e il margine residuo si verificano prima di pubblicare. Un cambiamento del 3–13% per il consumatore, preso da solo, lascia invariato il calcolo della fascia referral.

All’avvio o alla fine di una finestra valida, e in caso di sospensione, le nuove regole sono effettive in scheda, tabella pubblica, carrello e checkout. La scheda della variante mostra «Premio al segnalatore», aliquota e base dichiarata, quindi «Sconto per te con codice», percentuale, codice, prezzo scontato e validità. Se ci sono diverse offerte, mostrarle con i rispettivi prezzi. Una variante scoperta mostra «Nessuna promozione attiva». Se la fascia referral è senza regola valida, mostrare «Premio non disponibile». Vietare il riuso automatico delle percentuali di un mese scaduto. Se esiste una regola ordinaria approvata e in corso, usarla per il referral.

Un servizio centrale risolve i dati per canale, valuta, SKU e istante del server. Dopo la pubblicazione atomica invalida le pagine e cache interessate. Il termine di cache deve cadere entro il prossimo inizio o scadenza. Su scheda o carrello lasciati aperti ripetere la lettura al prossimo cambio e quando l’utente ritorna alla pagina. Il checkout rilegge termini, prezzi ed eventuali riserve prima del pagamento. Una variazione rispetto al preventivo già visto va mostrata anche quando cambia soltanto il premio al segnalatore. L’ordine confermato conserva codice segnalatore o elenco dei coupon, identificativi e versioni, quantità, basi, aliquote, importi precedenti e finali e scomposizione IVA per riga. I rimborsi riprendono le condizioni originali.

## Carrello di controllo a novembre

Simulazione su tre articoli con quantità uno. Prezzi merce al pubblico 122 €, 61 € e 24,40 €. Basi premio ipotizzate 100 €, 50 € e 20 €. I tre premi teorici al 35%, 27% e 21% sono 35 €, 13,50 € e 4,20 €. Con segnalatore, totale merce 207,40 € e 52,70 € allo stesso segnalatore. Senza codice, totale merce 207,40 € e 52,70 € nel registro interno. In modalità coupon, i tre codici del 13%, 8% e 3% scontano rispettivamente 15,86 €, 4,88 € e 0,73 €. La somma sconti è 21,47 € e si pagano 185,93 € di merce. In caso di reso integrale del terzo articolo, rimborsare 23,67 € di merce nel caso coupon. Nel caso referral o interno, rimborsare 24,40 € di merce e stornare i 4,20 € della destinazione originaria.

Per il calcolo di riferimento eseguire `node 15_Verifica_calcolo.mjs` nella cartella del kit. La funzione in `14_Calcolo_per_riga.mjs` opera in centesimi, somma dopo l’arrotondamento per riga, gestisce proposte e conflitti e ripartisce i rimborsi cumulativi senza perdere centesimi. Usa listini, versioni e codici personali già autenticati e convalidati dal backend. La verifica eseguibile controlla il modulo dimostrativo; per il negozio occorrono anche i casi 03 e una prova sul pagamento e sui documenti emessi.
