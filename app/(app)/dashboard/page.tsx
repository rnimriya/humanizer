import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { FileText, Sparkles, CreditCard } from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import { requireDb } from "@/lib/db";
import { humanizationJobs } from "@/lib/db/schema";
import { eq, count } from "drizzle-orm";
import { getUserPlanLimits } from "@/lib/usage/meter";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const planLimits = await getUserPlanLimits(userId);
  const db = requireDb();
  
  const jobsCountResult = await db
    .select({ count: count() })
    .from(humanizationJobs)
    .where(eq(humanizationJobs.userId, userId));
    
  const jobsCount = jobsCountResult[0]?.count ?? 0;
  const planName = planLimits.planId.charAt(0).toUpperCase() + planLimits.planId.slice(1);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Words This Month</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{planLimits.wordsUsedThisPeriod.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              of {planLimits.monthlyWordLimit.toLocaleString()} words limit
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Jobs Completed</CardTitle>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{jobsCount}</div>
            <p className="text-xs text-muted-foreground">
              All time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Plan</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{planName}</div>
            <p className="text-xs text-muted-foreground">
              {planLimits.monthlyWordLimit.toLocaleString()} words/month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold">Quick Actions</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Button asChild variant="outline" className="h-auto flex-col gap-2 p-6">
            <Link href="/editor">
              <Sparkles className="h-6 w-6" />
              <div>
                <div className="font-semibold">New Humanization</div>
                <div className="text-xs text-muted-foreground">
                  Transform AI text
                </div>
              </div>
            </Link>
          </Button>

          <Button asChild variant="outline" className="h-auto flex-col gap-2 p-6">
            <Link href="/billing">
              <CreditCard className="h-6 w-6" />
              <div>
                <div className="font-semibold">Manage Plan</div>
                <div className="text-xs text-muted-foreground">
                  Upgrade or add credits
                </div>
              </div>
            </Link>
          </Button>

          <Button asChild variant="outline" className="h-auto flex-col gap-2 p-6">
            <Link href="/api-keys">
              <FileText className="h-6 w-6" />
              <div>
                <div className="font-semibold">API Keys</div>
                <div className="text-xs text-muted-foreground">
                  Manage integrations
                </div>
              </div>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
