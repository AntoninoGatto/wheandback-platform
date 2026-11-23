import type { ExecArgs } from "@medusajs/framework/types"
import { LOYALTY_MODULE } from "../modules/loyalty"
import { DEMO_PILOT } from "../modules/loyalty/demo-pilot"

/** Draft only. Does not approve and does not turn public flags on. */
export default async function seedDemoPilot({ container }: ExecArgs) {
  const loyalty = container.resolve(LOYALTY_MODULE) as {
    listPromoCampaigns: (filters: { public_code?: string }) => Promise<{ id: string }[]>
    createPromoCampaigns: (data: Record<string, string | null>) => Promise<{ id: string }>
    createPromoCampaignLines: (data: Record<string, string | null>) => Promise<unknown>
  }
  const created: string[] = []
  for (const line of DEMO_PILOT.lines) {
    const existing = await loyalty.listPromoCampaigns({ public_code: line.code })
    if (existing[0]) continue
    const campaign = await loyalty.createPromoCampaigns({
      public_code: line.code,
      version: DEMO_PILOT.version,
      status: "draft",
      starts_at: DEMO_PILOT.starts_at,
      ends_at: DEMO_PILOT.ends_at,
      timezone: DEMO_PILOT.timezone,
      budget_cents: String(DEMO_PILOT.budget_cents),
      max_uses: null,
      created_by: "demo-pilot",
      approved_by: null,
      activated_at: null,
    })
    await loyalty.createPromoCampaignLines({
      campaign_id: campaign.id,
      variant_id: line.sku,
      discount_bps: String(line.discount_bps),
      referral_bps_override: null,
    })
    created.push(line.code)
  }
  process.stdout.write(
    `${JSON.stringify({ demo: true, published: false, created, budget_cents: DEMO_PILOT.budget_cents, spent_cents: 0 })}\n`
  )
}
