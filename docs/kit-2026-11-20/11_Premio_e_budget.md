# Codice segnalatore, campo vuoto o codice sconto

**Ultima decisione di Antonino Gatto, 20 novembre 2026.** Per ciascun ordine il cliente può usare il codice del suo segnalatore, lasciare vuoto il campo oppure scegliere uno o più codici sconto validi pubblicati nella pagina Bonus promozionali. Per la terza modalità si adotta in anteprima uno sconto immediato sul prezzo delle righe ammesse, secondo la richiesta di uno «sconto sull’acquisto». Il cliente vede il totale da pagare prima della conferma e non matura punti per lo stesso sconto.

## Scelta dell’ordine e attribuzione per variante

La modalità è una per ordine. In modalità segnalatore il cliente identifica una sola persona. La somma a suo favore viene dalle singole righe, ciascuna con la fascia della variante e della versione in corso. Senza codice si sommano al budget aziendale le medesime quote teoriche. In modalità promozioni l’acquirente aggiunge tutti i codici che intende usare, anche dalla scheda prodotto, e può rimuoverli singolarmente. Un codice può valere per più varianti con percentuali differenti.

Per il collaudo attribuire un solo sconto immediato a ciascuna riga. Quando più codici selezionati coprono la stessa riga, proporre il codice con lo sconto economicamente migliore e mostrare la scelta prima del pagamento. A parità indicare entrambi e proporre quello con codice alfabeticamente precedente. Le righe escluse di un ordine in modalità promozionale restano a prezzo intero senza ulteriori attribuzioni. Se si cambia modalità il cliente vede l’effetto sul prezzo e sul premio, quindi conferma.

Un link può preselezionare un segnalatore oppure aggiungere un coupon visibilmente. Per codice sconosciuto, proprio, scaduto o esaurito oppure per assenza di articoli applicabili, indicare quale voce richiede una correzione. Conservare gli altri codici validi e offrire la scelta di rimuovere il codice. La registrazione interna segue solo un acquisto esplicitamente confermato senza codici.

## Come calcolare una riga

| Sconto del fornitore sul prezzo di riferimento | Aliquota del prodotto |
| --- | --- |
| Dal 50% incluso | 35% |
| Dal 42% incluso a meno del 50% | 27% |
| Dal 36% incluso a meno del 42% | 21% |
| Sotto il 36% | Regola commerciale da decidere. In anteprima la riga resta senza attribuzione. |

Le fasce sopra si applicano agli ordini con segnalatore e agli ordini con campo vuoto. Su ogni riga idonea l’importo è la base idonea moltiplicata per la percentuale del prodotto. Il codice sconto apre un terzo percorso: conta la percentuale pubblicata per lo SKU, tra 3% e 13%. L’ammissibilità commerciale di una campagna va verificata sul margine di ogni articolo. Per un ordine con coupon non si genera il 21%, 27% o 35% in aggiunta allo sconto. La quota solidale e le condizioni dei punti già maturati hanno regole proprie.

**Base proposta per il collaudo.** Confrontare il costo netto del fornitore con il prezzo di riferimento cliente sulla medesima base IVA. Una volta determinata la fascia, calcolare la quota sul valore merce effettivamente addebitato, al netto di IVA, sconti commerciali e spese di spedizione. L’eventuale uso di punti WHB già maturati come mezzo di sconto richiede una regola esplicita di compatibilità e base di calcolo; non confonderlo con la terza modalità. Approvare con il commercialista il trattamento dei buoni e fissare prezzo di riferimento, arrotondamento e costi rilevanti prima della pubblicazione. Conservare per ogni riga il listino e la regola applicati all’ordine.

| Esempio, base idonea 100 € netti | Cliente | Segnalatore | Budget promozioni generato |
| --- | ---: | ---: | ---: |
| Costo 50 €, fascia 35%, codice valido | 0 € | 35 € in credito | 0 € |
| Stessa riga, senza codice | 0 € | 0 € | 35 € |
| Costo 58 €, fascia 27%, senza codice | 0 € | 0 € | 27 € |
| Costo 64 €, fascia 21%, codice valido | 0 € | 21 € in credito | 0 € |

Nella prima coppia di esempi rimangono 15 € sul prezzo netto dopo costo del prodotto e valore nominale della quota, prima di commissioni, resi, logistica e altre spese. Registrare tutti i 35 € come quota potenziale consente di misurarli. La spesa effettiva per campagne va programmata sulla liquidità disponibile e sul margine minimo dell’articolo.

**Codice sconto.** Un prodotto ammesso che costa 100 € al pubblico, con un codice di prova al 10%, scende a 90 €. Lo sconto è 10 € al checkout. Premio al segnalatore, punti personali e nuova quota aziendale sono zero. Nel carrello misto suggeriamo di mantenere gli articoli esclusi al loro prezzo corrente. Il file 12 riporta pubblicazione, validità, rinnovo e resi.

## Un’unica destinazione aziendale

**Raccomandazione tecnica.** Creare nel gestionale una sola destinazione riservata alla LTD, per esempio `PROMO_INTERNO`. Il server la sceglie quando l’ordine è confermato senza codice. Il campo relativo al segnalatore resta vuoto. Evitare così di creare un account cliente fittizio a cui potrebbero applicarsi crediti, scadenze e notifiche previsti per le persone. Il codice interno è inaccessibile nel campo del checkout e fuori dalle classifiche degli invitanti.

Il pannello «Budget promozioni» mostra, per periodo e campagna, la quota in attesa, la quota maturata al netto degli storni, il budget impegnato per campagne approvate, la spesa effettiva e il disponibile. **Disponibile = maturato netto degli storni − impegni ancora aperti − spese effettive.** Quando una spesa si realizza, ridurre il relativo impegno per lo stesso importo. Una campagna non può impegnare nuovamente un budget già assegnato. Per un coupon misurare l’utilizzo effettivo, collegato all’ordine, con un tetto di campagna.

Esempio: con 350 € maturati e 200 € prenotati per una campagna restano 150 € disponibili. Se si utilizzano 80 € di coupon, a campagna ancora aperta risultano 80 € spesi e 120 € ancora impegnati. Il disponibile resta 150 €. Alla chiusura della campagna si liberano i 120 € inutilizzati.

Il budget è un registro gestionale. Se la LTD desidera separare anche la liquidità, può trasferire periodicamente su un proprio conto dedicato l’importo approvato dopo riconciliazione con gli incassi, i rimborsi e gli impegni esistenti. Per ogni trasferimento conservare riferimento e importo. Un giroconto tra conti della LTD è un’operazione di tesoreria distinta dalla spesa di campagna. Sheltax determina le registrazioni e il trattamento fiscale nelle giurisdizioni applicabili. [HMRC, disciplina delle provisions](https://www.gov.uk/hmrc-internal-manuals/business-income-manual/bim46515)

## Pagamento, resi e controlli

1. Per segnalatore o campo vuoto, con il pagamento confermato creare la quota in attesa per riga, con ordine, valuta, importo, aliquota, destinazione e versione del regolamento. Il server usa gli importi verificati nel pagamento. Pagamento rifiutato o ordine non pagato generano zero.
2. Proposta da approvare: rendere utilizzabile il credito del segnalatore o il budget interno dopo consegna e termine resi concordato. La scadenza dei punti del segnalatore, ancora da scegliere tra 6 e 12 mesi, è distinta dal ciclo di pianificazione del budget aziendale.
3. Un rimborso totale storna l’intera quota originaria. Un rimborso parziale storna solo la parte relativa alla riga e alla quantità restituite, a carico della destinazione originaria. Su una base di 100 € in fascia 35%, un rimborso idoneo di 40 € riduce di 14 € i punti del segnalatore oppure il budget aziendale. Gli storni non devono eccedere la quota originaria. Se risorse già spese portano il budget sotto zero, mostrare la rettifica e sospendere nuovi impegni finché c’è copertura. Per i punti già utilizzati dal segnalatore occorre una regola di recupero nel regolamento.
4. Un identificativo univoco per ordine/riga, evento, rimborso e destinazione evita doppi accrediti e doppi storni. Usare unità monetarie esplicite e rettifiche collegate al movimento originario. Le notifiche tardive o ripetute devono produrre lo stesso saldo.
5. In modalità coupon salvare prezzo, sconto per riga, codice e versione della campagna. Un rimborso merce usa il prezzo effettivamente pagato e si ripartisce per quantità resa. Riconciliare una volta lo sconto con l’utilizzo di campagna.
6. Per migrare, applicare il nuovo regolamento da una versione e data di decorrenza registrate. Gli ordini precedenti conservano l’attribuzione e le regole della loro conferma. Verificare anche il caso di due ordini della stessa persona con codici diversi e quello di un secondo ordine senza codice.

## Esempio di campagna mirata

Antonino può riservare 200 € per finanziare una campagna di codici sconto, per esempio all’8% sugli SKU di una categoria con margine sufficiente. Definire categoria, periodo, limite di utilizzi e obiettivo. Misurare buoni utilizzati, spesa netta dei rimborsi, vendite e margine generato. Una campagna per prodotti o periodo può essere esposta direttamente sul sito. Per selezionare persone in base al comportamento occorre verificare le condizioni del trattamento. Per inviare offerte via email controllare il consenso o i presupposti della specifica eccezione per clienti e prodotti analoghi, con possibilità di opposizione. La scelta nel campo del checkout regola soltanto l’esito commerciale dell’ordine. [Garante per la protezione dei dati personali](https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/10197559)

## Testo per la pagina inviti

«Condividi il tuo codice. Quando qualcuno lo usa per un ordine, puoi maturare un premio in credito Whe&Back sugli articoli idonei. La percentuale dipende dal prodotto.»

Prima dell’attivazione, pubblicare la base di calcolo, i prodotti idonei, i tempi di maturazione, le regole sui resi e le condizioni d’uso dei punti. La bozza riguarda il credito di segnalazione. Lo studio e l’avvocata verificano l’inquadramento della promessa e il trattamento del segnalatore sul regolamento effettivo. Aggiornare anche il testo incorporato nelle immagini «sui tuoi acquisti e quelli dei tuoi amici», le FAQ, la scheda prodotto, le email e il simulatore.

## Pagina da consegnare

Aprire bonus-promozionali.html per la tabella e Schede_e_carrello_WheBack.html per le schede e il carrello. Nel kit, il file 12_Pagina_bonus_e_campagne.md descrive la tabella, le versioni mensili, l’integrazione nel progetto e la validazione sul server.
