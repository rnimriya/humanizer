import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { relations } from "drizzle-orm";

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    return null;
  }
  const sql = neon(url);
  return drizzle(sql, { schema });
}

export const db = createDb();

export function requireDb() {
  if (!db) {
    throw new Error("DATABASE_URL is not configured");
  }
  return db;
}

// Define relations
export const usersRelations = relations(schema.users, ({ one }) => ({
  plan: one(schema.plans, {
    fields: [schema.users.planId],
    references: [schema.plans.id],
  }),
}));

export * from "./schema";
