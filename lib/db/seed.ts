import { requireDb } from "./index";
import { plans } from "./schema";
import { SEED_PLANS } from "./seed-data";

async function seed() {
  const db = requireDb();

  for (const plan of SEED_PLANS) {
    await db
      .insert(plans)
      .values(plan)
      .onConflictDoUpdate({
        target: plans.id,
        set: {
          name: plan.name,
          monthlyWordLimit: plan.monthlyWordLimit,
          maxWordsPerRequest: plan.maxWordsPerRequest,
          priceMonthlyCents: plan.priceMonthlyCents,
          priceYearlyCents: plan.priceYearlyCents,
          features: plan.features,
        },
      });
  }

  console.log(`Seeded ${SEED_PLANS.length} plans`);
}

seed().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
