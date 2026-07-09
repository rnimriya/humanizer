import { plans } from "./schema";

export const SEED_PLANS: (typeof plans.$inferInsert)[] = [
  {
    id: "free",
    name: "Free",
    monthlyWordLimit: 500,
    maxWordsPerRequest: 100,
    priceMonthlyCents: 0,
    priceYearlyCents: 0,
    features: ["Standard mode only", "500 words/month", "100 words per request"],
  },
  {
    id: "starter",
    name: "Starter",
    monthlyWordLimit: 20_000,
    maxWordsPerRequest: 500,
    priceMonthlyCents: 999,
    priceYearlyCents: 9990,
    features: ["All 8 modes", "20,000 words/month", "500 words per request"],
  },
  {
    id: "pro",
    name: "Pro",
    monthlyWordLimit: 200_000,
    maxWordsPerRequest: 1_000,
    priceMonthlyCents: 1999,
    priceYearlyCents: 19990,
    features: [
      "All modes + custom instructions",
      "200,000 words/month",
      "1,000 words per request",
      "Job history (50 jobs)",
    ],
  },
  {
    id: "ultra",
    name: "Ultra",
    monthlyWordLimit: 1_000_000,
    maxWordsPerRequest: 2_000,
    priceMonthlyCents: 2999,
    priceYearlyCents: 29990,
    features: [
      "All modes + custom instructions",
      "1,000,000 words/month",
      "2,000 words per request",
      "REST API included",
      "Priority processing",
    ],
  },
];
