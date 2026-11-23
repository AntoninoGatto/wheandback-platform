import fs from "fs"
import path from "path"
import { attive, fasciaDaCosto, preventivo, quotaResa } from "../calcolo"
import { DEMO_PILOT } from "../demo-pilot"
import { confronta, parseKitCsv, valutaScenario } from "../scenari-kit"

const kit = path.resolve(__dirname, "../../../../../../../../docs/kit-2026-11-20/03_Scenari.csv")

describe("kit scenarios S01-S94", () => {
  const rows = parseKitCsv(fs.readFileSync(kit, "utf8"))

  it("reads 94 cases and matches the dossier amounts", () => {
    expect(rows).toHaveLength(94)
    const failures = rows.flatMap((row) => {
      const actual = valutaScenario(row)
      const mismatches = confronta(row, actual)
      return mismatches.length ? [`${row.caso}: ${mismatches.join("; ")}`] : []
    })
    expect(failures).toEqual([])
  })

  it("matches the reference cart in file 14, including December per line", () => {
    const november = preventivo({
      righe: [
        { id: "r0", sku: "DEMO-L01", quantita: 1, prezzoUnitario: 12200, basePremioUnitaria: 10000, fascia: 3500 },
        { id: "r1", sku: "DEMO-B17", quantita: 1, prezzoUnitario: 6100, basePremioUnitaria: 5000, fascia: 2700 },
        { id: "r2", sku: "DEMO-C02", quantita: 1, prezzoUnitario: 2440, basePremioUnitaria: 2000, fascia: 2100 },
      ],
      modo: "sconti",
      codici: ["DEMO-LUCE13", "DEMO-CUCINA8", "DEMO-PET3"],
      offerte: [
        { sku: "DEMO-L01", codice: "DEMO-LUCE13", tasso: 1300 },
        { sku: "DEMO-B17", codice: "DEMO-CUCINA8", tasso: 800 },
        { sku: "DEMO-C02", codice: "DEMO-PET3", tasso: 300 },
      ],
    })
    expect(november.totali).toEqual({ prezzo: 20740, pagato: 18593, sconto: 2147, premio: 0, fondo: 0 })
    expect(november.righe.map((line) => line.sconto)).toEqual([1586, 488, 73])
    const december = preventivo({
      righe: [
        { id: "r0", sku: "DEMO-L01", quantita: 1, prezzoUnitario: 12200, basePremioUnitaria: 10000, fascia: 2700 },
        { id: "r1", sku: "DEMO-B17", quantita: 1, prezzoUnitario: 6100, basePremioUnitaria: 5000, fascia: 3500 },
        { id: "r2", sku: "DEMO-C02", quantita: 1, prezzoUnitario: 2440, basePremioUnitaria: 2000, fascia: 2100 },
      ],
      modo: "sconti",
      codici: ["LAMP7", "KET11"],
      offerte: [
        { sku: "DEMO-L01", codice: "LAMP7", tasso: 700 },
        { sku: "DEMO-B17", codice: "KET11", tasso: 1100 },
      ],
    })
    expect(december.righe.map((line) => [line.pagato, line.sconto])).toEqual([
      [11346, 854],
      [5429, 671],
      [2440, 0],
    ])
    expect(december.totali.pagato).toBe(19215)
    expect(fasciaDaCosto(10000, 4800)).toBe(3500)
    expect(fasciaDaCosto(10000, 5500)).toBe(2700)
    expect(quotaResa(100, 3, 0, 1)).toBe(33)
    const nov = { approvata: true, inizio: "2026-11-01T00:00:00+01:00", fine: "2026-12-01T00:00:00+01:00" }
    const dic = { approvata: true, inizio: nov.fine, fine: "2027-01-01T00:00:00+01:00" }
    expect(attive([nov, dic], dic.inizio)).toEqual([dic])
  })

  it("keeps the December pilot as draft demo data outside the public flags", () => {
    expect(DEMO_PILOT.published).toBe(false)
    expect(DEMO_PILOT.budget_cents).toBe(10000)
    expect(DEMO_PILOT.spent_cents).toBe(0)
    expect(DEMO_PILOT.lines).toHaveLength(10)
    expect(DEMO_PILOT.lines.map((line) => line.discount_bps).every((bps) => bps >= 300 && bps <= 1300)).toBe(true)
    expect(DEMO_PILOT.status).toBe("draft")
    expect(attive([{ approvata: true, inizio: DEMO_PILOT.starts_at, fine: DEMO_PILOT.ends_at }], "2026-11-23T12:00:00+01:00")).toEqual([])
  })
})
