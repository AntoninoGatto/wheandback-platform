/**
 * Port of docs/kit-2026-11-20/14_Calcolo_per_riga.mjs.
 * Amounts are integer cents. Rates are basis points. Rounding is half-up via BigInt.
 */

function richiedi(ok: boolean, messaggio: string): void {
  if (!ok) throw new Error(messaggio)
}

function intero(value: number, nome: string): number {
  richiedi(Number.isSafeInteger(value) && value >= 0, `${nome} deve essere un intero positivo o zero`)
  return value
}

export function denaro(n: number | bigint): number {
  const numero = typeof n === "bigint" ? Number(n) : Number(n)
  return intero(numero, "Importo in centesimi")
}

/** Half-up rounding of (base × moltiplicatore) / divisore. */
export function rapporto(base: number, moltiplicatore: number, divisore: number): number {
  return denaro(
    (2n * BigInt(base) * BigInt(moltiplicatore) + BigInt(divisore)) / (2n * BigInt(divisore))
  )
}

export function somma(a: number, b: number): number {
  return denaro(BigInt(a) + BigInt(b))
}

export function totale(unita: number, quantita: number): number {
  return denaro(BigInt(intero(unita, "Prezzo o base")) * BigInt(quantita))
}

/**
 * Supplier discount on two ex-VAT amounts.
 * >=50% → 3500, >=42% and <50% → 2700, >=36% and <42% → 2100, else null.
 * Compared before any rounding of the percentage.
 */
export function fasciaDaCosto(prezzoDiRiferimento: number, costo: number): number | null {
  intero(prezzoDiRiferimento, "Prezzo di riferimento")
  intero(costo, "Costo")
  richiedi(prezzoDiRiferimento > 0, "Prezzo di riferimento nullo")
  const prezzo = BigInt(prezzoDiRiferimento)
  const differenza = (prezzo - BigInt(costo)) * 100n
  for (const [soglia, fascia] of [
    [50n, 3500],
    [42n, 2700],
    [36n, 2100],
  ] as const) {
    if (differenza >= soglia * prezzo) return fascia
  }
  return null
}

/** Percent already expressed in hundredths of a percent (3599 = 35.99%). */
export function fasciaDaCentesimi(centesimiDiPunto: number): number | null {
  if (!Number.isInteger(centesimiDiPunto) || centesimiDiPunto < 0 || centesimiDiPunto > 10000) return null
  if (centesimiDiPunto >= 5000) return 3500
  if (centesimiDiPunto >= 4200) return 2700
  if (centesimiDiPunto >= 3600) return 2100
  return null
}

/** A campaign may publish a lower allowed tier, never one above the supplier cap. */
export function fasciaPubblicabile(cap: number | null, proposta: number): boolean {
  return cap != null && (proposta === 2100 || proposta === 2700 || proposta === 3500) && proposta <= cap
}

export function fasciaEffettiva(cap: number | null, proposta: number | null | undefined): number | null {
  if (cap == null) return null
  if (proposta == null) return cap
  if (!fasciaPubblicabile(cap, proposta)) return cap
  return proposta
}

export type RegolaFinestra = {
  approvata: boolean
  inizio: string
  fine: string
  nome?: string
}

export function attive<T extends RegolaFinestra>(regole: T[], istanteIso: string): T[] {
  const millis = (val: string) => {
    richiedi(typeof val === "string" && /(Z|[+-]\d\d:\d\d)$/.test(val), "Istante senza fuso")
    const t = Date.parse(val)
    richiedi(Number.isFinite(t), "Istante non valido")
    return t
  }
  const t = millis(istanteIso)
  return regole.filter((regola) => {
    if (!regola.approvata) return false
    const inizio = millis(regola.inizio)
    const fine = millis(regola.fine)
    richiedi(fine > inizio, "Periodo non valido")
    return inizio <= t && t < fine
  })
}

export type RigaPreventivo = {
  id: string
  sku: string
  quantita: number
  prezzoUnitario: number
  basePremioUnitaria: number
  fascia: number | null
  versione?: string
}

export type OffertaPreventivo = {
  sku: string
  codice: string
  tasso: number
  versione?: string
}

export type RigaQuotata = {
  id: string
  sku: string
  quantita: number
  versioneSku?: string
  fascia: number | null
  codice: string | null
  versioneOfferta: string | null
  tassoSconto: number
  basePremio: number
  prezzo: number
  pagato: number
  sconto: number
  premio: number
  fondo: number
}

export function preventivo(input: {
  righe: RigaPreventivo[]
  modo: "vuoto" | "segnalatore" | "sconti"
  segnalatore?: string | null
  codici?: string[]
  offerte?: OffertaPreventivo[]
  sceltePerRiga?: Record<string, string>
}): {
  modo: "vuoto" | "segnalatore" | "sconti"
  segnalatore: string | null
  codici: string[]
  righe: RigaQuotata[]
  totali: { prezzo: number; pagato: number; sconto: number; premio: number; fondo: number }
} {
  const segnalatore = input.segnalatore ?? null
  const codici = input.codici ?? []
  const offerte = input.offerte ?? []
  const sceltePerRiga = input.sceltePerRiga ?? {}
  richiedi(["vuoto", "segnalatore", "sconti"].includes(input.modo), "Modalità sconosciuta")
  richiedi(
    input.modo === "segnalatore" ? typeof segnalatore === "string" && segnalatore.trim().length > 0 : segnalatore === null,
    "Verificare il segnalatore unico"
  )
  const distinti = new Set(codici)
  richiedi((input.modo === "sconti") === (distinti.size > 0), "Verificare la modalità dei codici sconto")
  richiedi(input.righe.length > 0, "Carrello vuoto")
  const richiesti = [...distinti]
  const presenti = new Set<string>()
  const ids = new Set<string>()
  const risultati = input.righe.map((riga) => {
    richiedi(typeof riga.id === "string" && riga.id.length > 0 && !ids.has(riga.id), "Identificativo di riga duplicato o mancante")
    ids.add(riga.id)
    const q = intero(riga.quantita, "Quantità")
    richiedi(q > 0, "Quantità nulla")
    const prezzo = totale(riga.prezzoUnitario, q)
    const base = totale(riga.basePremioUnitaria, q)
    richiedi([null, 2100, 2700, 3500].includes(riga.fascia), "Fascia non autorizzata")
    let importoSconto = 0
    let offerta: OffertaPreventivo | undefined
    const applicabili = offerte.filter((o) => distinti.has(o.codice) && o.sku === riga.sku)
    for (const o of applicabili) {
      richiedi(intero(o.tasso, "Percentuale") >= 300 && o.tasso <= 1300, "Percentuale promozionale fuori intervallo")
      presenti.add(o.codice)
    }
    richiedi(new Set(applicabili.map((o) => o.codice)).size === applicabili.length, "Versioni sovrapposte dello stesso codice e SKU")
    const scelta = sceltePerRiga[riga.id]
    if (scelta !== undefined) {
      offerta = applicabili.find((o) => o.codice === scelta)
      richiedi(Boolean(offerta), "Scelta di riga scaduta o inapplicabile")
    } else if (applicabili.length > 1) {
      const suggerita = [...applicabili].sort((a, b) => b.tasso - a.tasso || a.codice.localeCompare(b.codice))[0]
      throw new Error(`Confermare un solo codice sulla riga ${riga.id}. Proposta: ${suggerita.codice}`)
    } else {
      offerta = applicabili[0]
    }
    if (offerta) importoSconto = rapporto(prezzo, offerta.tasso, 10000)
    const quota = rapporto(base, riga.fascia ?? 0, 10000)
    return {
      id: riga.id,
      sku: riga.sku,
      quantita: q,
      versioneSku: riga.versione,
      fascia: riga.fascia,
      codice: offerta?.codice ?? null,
      versioneOfferta: offerta?.versione ?? null,
      tassoSconto: offerta?.tasso ?? 0,
      basePremio: base,
      prezzo,
      pagato: prezzo - importoSconto,
      sconto: importoSconto,
      premio: input.modo === "segnalatore" ? quota : 0,
      fondo: input.modo === "vuoto" ? quota : 0,
    }
  })
  for (const codice of richiesti) richiedi(presenti.has(codice), `Codice scaduto o senza prodotti idonei: ${codice}`)
  for (const id of Object.keys(sceltePerRiga)) richiedi(ids.has(id), "Scelta su una riga rimossa")
  const totali = { prezzo: 0, pagato: 0, sconto: 0, premio: 0, fondo: 0 }
  for (const key of ["prezzo", "pagato", "sconto", "premio", "fondo"] as const) {
    totali[key] = risultati.reduce((n, r) => somma(n, r[key]), 0)
  }
  return { modo: input.modo, segnalatore, codici: richiesti, righe: risultati, totali }
}

/** Cumulative quantity return. The parts of a line always sum back to the original cents. */
export function quotaResa(importoRiga: number, quantitaRiga: number, giaRese: number, nuoveRese: number): number {
  ;[importoRiga, quantitaRiga, giaRese, nuoveRese].forEach((x) => intero(x, "Valore reso"))
  const quantitaTotaleResa = somma(giaRese, nuoveRese)
  richiedi(quantitaRiga > 0 && quantitaTotaleResa <= quantitaRiga, "Reso oltre il venduto")
  return rapporto(importoRiga, quantitaTotaleResa, quantitaRiga) - rapporto(importoRiga, giaRese, quantitaRiga)
}

/** Residual margin on net merchandise actually taken, after the commercial discount. */
export function margineResiduoBps(nettoIncassato: number, costo: number): number | null {
  if (!Number.isInteger(nettoIncassato) || nettoIncassato <= 0) return null
  if (!Number.isInteger(costo) || costo < 0) return null
  return Number(((BigInt(nettoIncassato) - BigInt(costo)) * 10000n) / BigInt(nettoIncassato))
}

export function margineSufficiente(nettoIncassato: number, costo: number, minimoBps = 1000): boolean {
  const margin = margineResiduoBps(nettoIncassato, costo)
  return margin != null && margin >= minimoBps
}

/** disponibile = maturato − storni − impegni aperti − spesa effettiva. */
export function budgetDisponibile(input: {
  maturato: number
  storni: number
  impegni: number
  speso: number
}): number {
  return input.maturato - input.storni - input.impegni - input.speso
}

export const MODE_API_TO_KIT = {
  referrer: "segnalatore",
  none: "vuoto",
  coupons: "sconti",
} as const
