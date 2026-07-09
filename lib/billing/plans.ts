import "server-only";
import { requireDb } from "@/lib/db";
import { plans } from "@/lib/db/schema";

export async function getAllPlans() {
  const db = requireDb();
  return db.select().from(plans);
}
