// Funzioni di riferimento per il preventivo. Usare listino, codici e costi convalidati dal server.
// Valuta singola, importi in centesimi. Tassi in punti base: 1% = 100.
const richiedi = (ok, messaggio) => { if (!ok) throw new Error(messaggio); };
function intero(value, nome) {
  richiedi(Number.isSafeInteger(value) && value >= 0, nome + ' deve essere un intero positivo o zero');
  return value;
}
function denaro(n) {
  const numero = Number(n);
  return intero(numero, 'Importo in centesimi');
}
function rapporto(base, moltiplicatore, divisore) {
  return denaro((2n * BigInt(base) * BigInt(moltiplicatore) + BigInt(divisore)) / (2n * BigInt(divisore)));
}
const somma = (a, b) => denaro(BigInt(a) + BigInt(b));
const totale = (unita, quantita) => denaro(BigInt(intero(unita, 'Prezzo o base')) * BigInt(quantita));

export function fasciaDaCosto(prezzoDiRiferimento, costo) {
  intero(prezzoDiRiferimento, 'Prezzo di riferimento');
  intero(costo, 'Costo');
  richiedi(prezzoDiRiferimento > 0, 'Prezzo di riferimento nullo');
  const prezzo = BigInt(prezzoDiRiferimento);
  const differenza = (prezzo - BigInt(costo)) * 100n;
  for (const [soglia, fascia] of [[50n, 3500], [42n, 2700], [36n, 2100]]) {
    if (differenza >= soglia * prezzo) return fascia;
  }
  return null;
}

// L’intervallo è [inizio, fine). Configurare istanti ISO con Z o offset esplicito.
// Al caricamento del catalogo occorre anche respingere date inesistenti, intervalli
// sovrapposti dello stesso SKU/codice e codici che coincidono con quelli personali.
export function attive(regole, istanteIso) {
  const millis = val => {
    richiedi(typeof val === 'string' && /(Z|[+-]\d\d:\d\d)$/.test(val), 'Istante senza fuso');
    const t = Date.parse(val);
    richiedi(Number.isFinite(t), 'Istante non valido');
    return t;
  };
  const t = millis(istanteIso);
  return regole.filter(regola => {
    if (!regola.approvata) return false;
    const inizio = millis(regola.inizio);
    const fine = millis(regola.fine);
    richiedi(fine > inizio, 'Periodo non valido');
    return inizio <= t && t < fine;
  });
}

// righe contiene le versioni SKU attive e già controllate per margine.
// Fascia null indica assenza di una quota autorizzata per il periodo.
// La modalità e le eventuali scelte tra coupon devono essere confermate dall’acquirente.
export function preventivo({righe, modo, segnalatore = null, codici = [], offerte = [], sceltePerRiga = {}}) {
  richiedi(['vuoto', 'segnalatore', 'sconti'].includes(modo), 'Modalità sconosciuta');
  richiedi(modo === 'segnalatore' ? typeof segnalatore === 'string' && segnalatore.trim().length > 0 : segnalatore === null, 'Verificare il segnalatore unico');
  const distinti = new Set(codici);
  richiedi((modo === 'sconti') === (distinti.size > 0), 'Verificare la modalità dei codici sconto');
  richiedi(righe.length > 0, 'Carrello vuoto');
  const richiesti = [...distinti], presenti = new Set(), ids = new Set();
  const risultati = righe.map(riga => {
    richiedi(typeof riga.id === 'string' && riga.id && !ids.has(riga.id), 'Identificativo di riga duplicato o mancante');
    ids.add(riga.id);
    const q = intero(riga.quantita, 'Quantità');
    richiedi(q > 0, 'Quantità nulla');
    const prezzo = totale(riga.prezzoUnitario, q), base = totale(riga.basePremioUnitaria, q);
    richiedi([null, 2100, 2700, 3500].includes(riga.fascia), 'Fascia non autorizzata');
    let importoSconto = 0, offerta = null;
    const applicabili = offerte.filter(o => distinti.has(o.codice) && o.sku === riga.sku);
    for (const o of applicabili) {
      richiedi(intero(o.tasso, 'Percentuale') >= 300 && o.tasso <= 1300, 'Percentuale promozionale fuori intervallo');
      presenti.add(o.codice);
    }
    richiedi(new Set(applicabili.map(o => o.codice)).size === applicabili.length, 'Versioni sovrapposte dello stesso codice e SKU');
    const scelta = sceltePerRiga[riga.id];
    if (scelta !== undefined) {
      offerta = applicabili.find(o => o.codice === scelta);
      richiedi(offerta, 'Scelta di riga scaduta o inapplicabile');
    } else if (applicabili.length > 1) {
      const suggerita = [...applicabili].sort((a,b) => b.tasso - a.tasso || a.codice.localeCompare(b.codice))[0];
      throw new Error('Confermare un solo codice sulla riga ' + riga.id + '. Proposta: ' + suggerita.codice);
    } else offerta = applicabili[0];
    if (offerta) importoSconto = rapporto(prezzo, offerta.tasso, 10000);
    const quota = rapporto(base, riga.fascia ?? 0, 10000);
    return {
      id:riga.id, sku:riga.sku, quantita:q, versioneSku:riga.versione, fascia:riga.fascia,
      codice:offerta?.codice ?? null, versioneOfferta:offerta?.versione ?? null,
      tassoSconto:offerta?.tasso ?? 0, basePremio:base, prezzo, pagato:prezzo - importoSconto,
      sconto:importoSconto, premio:modo === 'segnalatore' ? quota : 0, fondo:modo === 'vuoto' ? quota : 0
    };
  });
  for (const codice of richiesti) richiedi(presenti.has(codice), 'Codice scaduto o senza prodotti idonei: ' + codice);
  for (const id of Object.keys(sceltePerRiga)) richiedi(ids.has(id), 'Scelta su una riga rimossa');
  const totali = {};
  for (const key of ['prezzo','pagato','sconto','premio','fondo']) {
    totali[key] = risultati.reduce((n,r) => somma(n,r[key]), 0);
  }
  return {modo, segnalatore, codici:richiesti, righe:risultati, totali};
}

// Frazione cumulativa del totale originario della riga. Lo storno totale coincide
// sempre con la riga acquistata anche se la divisione per quantità lascia centesimi.
export function quotaResa(importoRiga, quantitaRiga, giaRese, nuoveRese) {
  [importoRiga,quantitaRiga,giaRese,nuoveRese].forEach(x => intero(x, 'Valore reso'));
  const quantitaTotaleResa = somma(giaRese, nuoveRese);
  richiedi(quantitaRiga > 0 && quantitaTotaleResa <= quantitaRiga, 'Reso oltre il venduto');
  return rapporto(importoRiga, quantitaTotaleResa, quantitaRiga) - rapporto(importoRiga, giaRese, quantitaRiga);
}
