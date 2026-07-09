import {
  pgTable,
  text,
  integer,
  timestamp,
  jsonb,
  uuid,
  real,
  boolean,
  varchar,
} from "drizzle-orm/pg-core";

export const plans = pgTable("plans", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  monthlyWordLimit: integer("monthly_word_limit").notNull(),
  maxWordsPerRequest: integer("max_words_per_request").notNull(),
  priceMonthlyCents: integer("price_monthly_cents"),
  priceYearlyCents: integer("price_yearly_cents"),
  features: jsonb("features").$type<string[]>().default([]),
});

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name"),
  planId: text("plan_id")
    .references(() => plans.id)
    .default("free"),
  wordsUsedThisPeriod: integer("words_used_this_period").default(0).notNull(),
  apiCreditsBalance: integer("api_credits_balance").default(500).notNull(),
  apiCreditsUsedTotal: integer("api_credits_used_total").default(0).notNull(),
  periodStart: timestamp("period_start").defaultNow(),
  defaultMode: text("default_mode").default("standard"),
  isSuspended: boolean("is_suspended").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const humanizationJobs = pgTable("humanization_jobs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id").references(() => users.id),
  inputText: text("input_text").notNull(),
  outputText: text("output_text"),
  mode: text("mode").notNull(),
  customInstructions: text("custom_instructions"),
  preserveKeywords: text("preserve_keywords").array(),
  model: text("model").default("fast"),
  inputWordCount: integer("input_word_count").notNull(),
  outputWordCount: integer("output_word_count"),
  detectionBefore: real("detection_before"),
  detectionAfter: real("detection_after"),
  status: text("status").notNull(),
  errorMessage: text("error_message"),
  latencyMs: integer("latency_ms"),
  source: text("source").default("web"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const apiKeys = pgTable("api_keys", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .references(() => users.id)
    .notNull(),
  name: varchar("name", { length: 64 }).notNull(),
  keyPrefix: varchar("key_prefix", { length: 12 }).notNull(),
  keyHash: text("key_hash").notNull(),
  lastUsedAt: timestamp("last_used_at"),
  revokedAt: timestamp("revoked_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const creditTransactions = pgTable("credit_transactions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .references(() => users.id)
    .notNull(),
  amount: integer("amount").notNull(),
  source: text("source").notNull(),
  referenceId: text("reference_id"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .references(() => users.id)
    .notNull(),
  stripeCustomerId: text("stripe_customer_id").notNull(),
  stripeSubscriptionId: text("stripe_subscription_id").unique(),
  planId: text("plan_id").references(() => plans.id),
  status: text("status").notNull(),
  billingInterval: text("billing_interval"),
  currentPeriodEnd: timestamp("current_period_end"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Plan = typeof plans.$inferSelect;
export type User = typeof users.$inferSelect;
export type HumanizationJob = typeof humanizationJobs.$inferSelect;
export type ApiKey = typeof apiKeys.$inferSelect;
export type CreditTransaction = typeof creditTransactions.$inferSelect;
export type Subscription = typeof subscriptions.$inferSelect;
