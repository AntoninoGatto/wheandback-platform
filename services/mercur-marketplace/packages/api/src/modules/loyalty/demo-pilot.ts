/**
 * Demo pilot only. Not published: status stays draft and the public flags stay off.
 * Window is 1 December 2026 00:00 Europe/Rome through 1 January 2027 00:00, end exclusive.
 * Renewal is a new version, not an edit of this one. Virtual cap 100 €, spend 0.
 */
export const DEMO_PILOT = {
  demo: true,
  published: false,
  version: "1",
  status: "draft" as const,
  timezone: "Europe/Rome",
  starts_at: "2026-12-01T00:00:00+01:00",
  ends_at: "2027-01-01T00:00:00+01:00",
  budget_cents: 10000,
  spent_cents: 0,
  lines: [
    { sku: "DEMO-P01", name: "Lampadina LED", code: "DEMO-PIL01", discount_bps: 700 },
    { sku: "DEMO-P02", name: "Bollitore", code: "DEMO-PIL02", discount_bps: 800 },
    { sku: "DEMO-P03", name: "Presa multipla", code: "DEMO-PIL03", discount_bps: 500 },
    { sku: "DEMO-P04", name: "Lampada da tavolo", code: "DEMO-PIL04", discount_bps: 1300 },
    { sku: "DEMO-P05", name: "Timer da presa", code: "DEMO-PIL05", discount_bps: 600 },
    { sku: "DEMO-P06", name: "Ciotola in acciaio", code: "DEMO-PIL06", discount_bps: 500 },
    { sku: "DEMO-P07", name: "Guinzaglio", code: "DEMO-PIL07", discount_bps: 700 },
    { sku: "DEMO-P08", name: "Spazzola per cani", code: "DEMO-PIL08", discount_bps: 800 },
    { sku: "DEMO-P09", name: "Tappetino per ciotole", code: "DEMO-PIL09", discount_bps: 1000 },
    { sku: "DEMO-P10", name: "Gioco in gomma", code: "DEMO-PIL10", discount_bps: 300 },
  ],
}
