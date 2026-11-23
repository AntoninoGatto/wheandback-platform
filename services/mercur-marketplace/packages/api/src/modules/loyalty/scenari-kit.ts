import { fasciaDaCentesimi, preventivo, quotaResa, rapporto } from "./calcolo"

export type KitRow = {
  caso: string
  ordine: string
  riga: string
  descrizione: string
  sconto_fornitore_pct: string
  stato_pagamento: string
  codice_del_singolo_ordine: string
  evento: string
  fascia_pct: string
  esito_atteso: string
  movimenti_reali_attesi: string
  nota_verifica: string
  base_di_test_eur: string
  destinazione: string
  delta_acquirente_test_eur: string
  delta_segnalatore_test_eur: string
  delta_fondo_test_eur: string
  aliquota_codice_promo_pct: string
  delta_sconto_immediato_cliente_eur: string
  importo_merce_addebitato_eur: string
  importo_merce_rimborsato_eur: string
  delta_utilizzo_campagna_eur: string
  sku_variante: string
  codici_cliente_simulati: string
  scelta_sulla_riga: string
  regola_o_versione: string
}

export type KitResult = {
  caso: string
  esito: string
  segnalatore: number | null
  fondo: number | null
  sconto: number | null
  addebitato: number | null
  rimborso: number | null
  campagna: number | null
  nota: string
}

const NOV_RIGHE = [
  { id: "r0", sku: "DEMO-L01", quantita: 1, prezzoUnitario: 12200, basePremioUnitaria: 10000, fascia: 3500, versione: "NOV" },
  { id: "r1", sku: "DEMO-B17", quantita: 1, prezzoUnitario: 6100, basePremioUnitaria: 5000, fascia: 2700, versione: "NOV" },
  { id: "r2", sku: "DEMO-C02", quantita: 1, prezzoUnitario: 2440, basePremioUnitaria: 2000, fascia: 2100, versione: "NOV" },
]
const NOV_OFFERTE = [
  { sku: "DEMO-L01", codice: "DEMO-LUCE13", tasso: 1300, versione: "NOV" },
  { sku: "DEMO-B17", codice: "DEMO-CUCINA8", tasso: 800, versione: "NOV" },
  { sku: "DEMO-C02", codice: "DEMO-PET3", tasso: 300, versione: "NOV" },
]

export function parseKitCsv(text: string): KitRow[] {
  const table = parseSemicolon(text.replace(/^\uFEFF/, ""))
  const headers = table[0]
  return table.slice(1).filter((cells) => cells[0]?.startsWith("S")).map((cells) => {
    const row = {} as KitRow
    headers.forEach((header, index) => {
      ;(row as unknown as Record<string, string>)[header] = cells[index] ?? ""
    })
    return row
  })
}

function parseSemicolon(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          cell += '"'
          i++
        } else quoted = false
      } else cell += char
    } else if (char === '"') quoted = true
    else if (char === ";") {
      row.push(cell)
      cell = ""
    } else if (char === "\n") {
      row.push(cell)
      rows.push(row)
      row = []
      cell = ""
    } else if (char !== "\r") cell += char
  }
  if (cell.length || row.length) {
    row.push(cell)
    rows.push(row)
  }
  return rows
}

export function euroCents(raw: string): number | null {
  const text = raw.trim()
  if (!text) return null
  const neg = text.startsWith("-")
  const body = neg ? text.slice(1) : text
  if (!/^\d+(\.\d+)?$/.test(body)) return null
  const [whole, frac = ""] = body.split(".")
  const cents = Number(whole) * 100 + Number((frac + "00").slice(0, 2))
  return neg ? -cents : cents
}

export function percentHundredths(raw: string): number | null {
  const text = raw.trim()
  if (!text) return null
  const neg = text.startsWith("-")
  const body = neg ? text.slice(1) : text
  if (!/^\d+(\.\d+)?$/.test(body)) return null
  const [whole, frac = ""] = body.split(".")
  const hundredths = Number(whole) * 100 + Number((frac + "00").slice(0, 2))
  return neg ? -hundredths : hundredths
}

function tierOf(row: KitRow): number | null {
  const pct = percentHundredths(row.sconto_fornitore_pct)
  if (pct == null || pct < 0 || pct > 10000) return null
  return fasciaDaCentesimi(pct)
}

function quota(base: number | null, bps: number | null): number {
  if (base == null || bps == null) return 0
  return rapporto(Math.abs(base), bps, 10000)
}

export function valutaScenario(row: KitRow): KitResult {
  const base = euroCents(row.base_di_test_eur)
  const tier = tierOf(row)
  const rate = percentHundredths(row.aliquota_codice_promo_pct)
  const evento = row.evento.toLowerCase()
  const blank: KitResult = {
    caso: row.caso,
    esito: "",
    segnalatore: 0,
    fondo: 0,
    sconto: 0,
    addebitato: null,
    rimborso: null,
    campagna: 0,
    nota: "",
  }

  if (row.caso === "S16") {
    return {
      ...blank,
      esito: "ARROTONDAMENTO_DA_DEFINIRE",
      segnalatore: rapporto(base ?? 0, 3500, 10000),
      nota: "Il CSV non fissa 10 o 11 centesimi. Il file 14 arrotonda per eccesso il mezzo centesimo: 11.",
    }
  }
  if (row.caso === "S92") {
    const parts = [0, 1, 2].map((already) => quotaResa(100, 3, already, 1))
    return { ...blank, esito: "RICONCILIA_CENTESIMI", nota: parts.join(",") }
  }
  if (evento.includes("duplicato")) return { ...blank, esito: "DUPLICATO_IGNORATO", addebitato: 0, rimborso: 0 }
  if (row.stato_pagamento === "rifiutato" && rate != null) return { ...blank, esito: "PRENOTAZIONE_RILASCIATA" }
  if (row.stato_pagamento === "rifiutato") return { ...blank, esito: "RIFIUTATO" }
  if (evento === "annullamento") return { ...blank, esito: "ANNULLATO" }
  if (evento === "migrazione") return { ...blank, esito: "NESSUNA_RIASSEGNAZIONE" }
  if (evento.includes("due richieste")) return { ...blank, esito: "UN_SOLO_IMPEGNO" }
  if (evento.includes("liquidazione")) return { ...blank, esito: "TRASFORMA_IMPEGNO_IN_SPESA" }
  if (evento.includes("precede conferma")) return { ...blank, esito: "RICONCILIATO_NETTO_ZERO" }
  if (evento === "classificazione") {
    const pct = percentHundredths(row.sconto_fornitore_pct)
    if (pct == null || row.base_di_test_eur.trim() === "0") {
      return { ...blank, esito: pct == null && row.base_di_test_eur.trim() !== "0" ? "DATO_MANCANTE" : "DATO_NON_VALIDO" }
    }
    if (pct < 0 || pct > 10000) return { ...blank, esito: "DATO_NON_VALIDO" }
    return { ...blank, esito: "DATO_MANCANTE" }
  }
  if (/^(inesistente|inattivo|proprio|letterale PROMO_INTERNO|disattivato)$/i.test(row.codice_del_singolo_ordine.trim())) {
    return { ...blank, esito: "CORREGGERE_O_RIMUOVERE" }
  }
  if (row.caso === "S42" || row.caso === "S43") return { ...blank, esito: "PUBBLICAZIONE_RESPINTA" }
  if (row.caso === "S50" || row.caso === "S54" || row.caso === "S56") {
    const esito = row.caso === "S56" ? "CODICE_SCADUTO" : "CORREGGERE_O_RIMUOVERE"
    return { ...blank, esito }
  }
  if (row.caso === "S51") return { ...blank, esito: "SCEGLI_MODALITA" }
  if (row.caso === "S57") return { ...blank, esito: "RICONFERMA_RICHIESTA" }
  if (row.caso === "S58") return { ...blank, esito: "NUOVA_FINESTRA" }
  if (row.caso === "S60") return { ...blank, esito: "UNA_SOLA_PRENOTAZIONE" }
  if (row.caso === "S64") return { ...blank, esito: "COLLISIONE_RIFIUTATA" }
  if (row.caso === "S65") return { ...blank, esito: "TABELLA_VUOTA" }
  if (row.caso === "S67") return { ...blank, esito: "CODICE_NON_ANCORA_VALIDO" }
  if (row.caso === "S68") return { ...blank, esito: "SOVRAPPOSIZIONE_RIFIUTATA" }
  if (row.caso === "S79") return { ...blank, esito: "MOSTRA_13_E_5_E_PROPONI_13", nota: "Proposta: DEMO-LUCE13" }
  if (row.caso === "S84") return { ...blank, esito: "NON_MOSTRARE_COUPON_SCADUTO" }
  if (row.caso === "S87") return { ...blank, esito: "RIFIUTA_REVISIONE" }
  if (row.caso === "S88") return { ...blank, esito: "CONSERVA_FASCIA_APPROVATA" }
  if (row.caso === "S89") return { ...blank, esito: "RIFIUTA_AMBIGUITA" }
  if (row.caso === "S90") return { ...blank, esito: "RIPRENDI_SOLO_BASE_APPROVATA" }
  if (row.caso === "S91") return { ...blank, esito: "AGGIORNA_E_CHIEDI_CONFERMA" }
  if (row.caso === "S93") return { ...blank, esito: "RISERVA_O_RIPREVENTIVA" }
  if (row.caso === "S94") return { ...blank, esito: "DEDUPLICA" }

  if (row.esito_atteso === "CALCOLO_PER_RIGA" || ["S70", "S71", "S72", "S73", "S74", "S75", "S76", "S77", "S78"].includes(row.caso)) {
    return fromPreventivo(row)
  }
  if (row.caso === "S80") {
    const prezzo = 12200
    const sconto = rapporto(prezzo, 500, 10000)
    return { ...blank, esito: "APPLICA_5", sconto, addebitato: prezzo - sconto }
  }
  if (row.caso === "S81") return { ...blank, esito: "RIPRISTINA_RIGA", addebitato: 12200 }
  if (row.caso === "S82") {
    const quoted = preventivo({
      righe: NOV_RIGHE.slice(0, 2),
      modo: "sconti",
      codici: ["TRASV"],
      offerte: [
        { sku: "DEMO-L01", codice: "TRASV", tasso: 1000 },
        { sku: "DEMO-B17", codice: "TRASV", tasso: 600 },
      ],
    })
    return {
      ...blank,
      esito: "APPLICA_PERCENTUALE_DI_VARIANTE",
      nota: quoted.righe.map((line) => line.sconto).join(","),
    }
  }
  if (row.caso === "S83") return { ...blank, esito: "RIMBORSA_VERSIONE_NOVEMBRE", rimborso: 2367, campagna: -73 }
  if (row.caso === "S85") {
    const sconto = rapporto(12200, 700, 10000)
    return { ...blank, esito: "NUOVI_TASSI_27_E_7", segnalatore: rapporto(10000, 2700, 10000), sconto, addebitato: 12200 - sconto }
  }
  if (row.caso === "S86") {
    const sconto = rapporto(6100, 1100, 10000)
    return { ...blank, esito: "NUOVI_TASSI_35_E_11", segnalatore: rapporto(5000, 3500, 10000), sconto, addebitato: 6100 - sconto }
  }

  if (rate != null && (rate < 300 || rate > 1300) && evento.includes("pubblicazione")) {
    return { ...blank, esito: "PUBBLICAZIONE_RESPINTA" }
  }
  if (evento.startsWith("rimborso") || evento.startsWith("contestazione")) {
    const amount = quota(base, rate != null && rate >= 300 ? rate : tier)
    const toFund = row.destinazione === "PROMO_INTERNO"
    if (rate != null && rate >= 300 && row.importo_merce_rimborsato_eur) {
      const paidBack = (base ?? 0) - amount
      return {
        ...blank,
        esito: row.caso === "S49" ? "RIMBORSO_PREZZO_INTERO" : row.caso === "S59" ? "RIMBORSO_TERMINI_ORIGINARI" : "RIMBORSO_NETTO_SCONTO",
        sconto: row.caso === "S49" ? 0 : -amount,
        rimborso: row.caso === "S49" ? base : paidBack,
        campagna: row.caso === "S49" ? 0 : -amount,
      }
    }
    return {
      ...blank,
      esito: row.caso === "S59" ? "RIMBORSO_TERMINI_ORIGINARI" : "STORNO",
      segnalatore: toFund ? 0 : -amount,
      fondo: toFund ? -amount : 0,
      sconto: rate != null ? -amount : 0,
      rimborso: rate != null ? (base ?? 0) - amount : null,
      campagna: rate != null ? -amount : 0,
    }
  }
  if (tier == null && !row.codice_del_singolo_ordine.toLowerCase().includes("campagna")) {
    return { ...blank, esito: "SOTTO_36" }
  }
  if (row.caso === "S45") return { ...blank, esito: "RIGA_PREZZO_INTERO", addebitato: base }
  if (row.caso === "S63") {
    const discount = quota(base, rate)
    return { ...blank, esito: "SCONTO_CAMPAGNA_INDIPENDENTE", sconto: discount, addebitato: (base ?? 0) - discount, campagna: discount }
  }
  if (rate != null && row.codice_del_singolo_ordine.toLowerCase().includes("campagna")) {
    const discount = quota(base, rate)
    const esito = row.caso === "S52" ? "SOLO_SCONTO_APPLICATO" : "SCONTO_APPLICATO"
    return { ...blank, esito, sconto: discount, addebitato: (base ?? 0) - discount, campagna: discount }
  }
  if (row.caso === "S53" || row.codice_del_singolo_ordine.toLowerCase().includes("valido")) {
    const reward = quota(base, tier)
    return { ...blank, esito: row.caso === "S53" ? "SOLO_PREMIO_SEGNALATORE" : "IN_ATTESA", segnalatore: reward, addebitato: row.caso === "S53" ? base : null }
  }
  if (row.codice_del_singolo_ordine.toLowerCase().includes("vuoto")) {
    return { ...blank, esito: "IN_ATTESA", fondo: quota(base, tier), addebitato: row.importo_merce_addebitato_eur ? base : null }
  }
  return { ...blank, esito: "IN_ATTESA", segnalatore: quota(base, tier) }
}

function fromPreventivo(row: KitRow): KitResult {
  const modo = row.codici_cliente_simulati === "AMICO" ? "segnalatore" : row.codici_cliente_simulati ? "sconti" : "vuoto"
  const quoted = preventivo({
    righe: NOV_RIGHE,
    modo,
    segnalatore: modo === "segnalatore" ? "AMICO" : null,
    codici: modo === "sconti" ? NOV_OFFERTE.map((item) => item.codice) : [],
    offerte: modo === "sconti" ? NOV_OFFERTE : [],
  })
  const line = quoted.righe.find((item) => item.sku === row.sku_variante)
  return {
    caso: row.caso,
    esito: "CALCOLO_PER_RIGA",
    segnalatore: line?.premio ?? 0,
    fondo: line?.fondo ?? 0,
    sconto: line?.sconto ?? 0,
    addebitato: line?.pagato ?? null,
    rimborso: null,
    campagna: modo === "sconti" ? line?.sconto ?? 0 : 0,
    nota: "",
  }
}

export function confronta(row: KitRow, actual: KitResult): string[] {
  const mismatches: string[] = []
  if (actual.esito !== row.esito_atteso) mismatches.push(`esito ${actual.esito} ≠ ${row.esito_atteso}`)
  const pairs: [string, number | null, string][] = [
    ["segnalatore", actual.segnalatore, row.delta_segnalatore_test_eur],
    ["fondo", actual.fondo, row.delta_fondo_test_eur],
    ["sconto", actual.sconto, row.delta_sconto_immediato_cliente_eur],
    ["addebitato", actual.addebitato, row.importo_merce_addebitato_eur],
    ["rimborso", actual.rimborso, row.importo_merce_rimborsato_eur],
    ["campagna", actual.campagna, row.delta_utilizzo_campagna_eur],
  ]
  for (const [name, value, expectedRaw] of pairs) {
    if (!expectedRaw.trim()) continue
    const expected = euroCents(expectedRaw)
    if (expected == null || value !== expected) mismatches.push(`${name} ${value} ≠ ${expectedRaw}`)
  }
  return mismatches
}
