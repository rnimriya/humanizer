import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { requireDb } from "@/lib/db";
import { users, humanizationJobs } from "@/lib/db/schema";
import { count, gte } from "drizzle-orm";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Admin",
};

export default async function AdminPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const adminIds = process.env.ADMIN_USER_IDS?.split(",") ?? [];
  if (!adminIds.includes(userId)) {
    redirect("/dashboard"); // Not an admin
  }

  const db = requireDb();

  const totalUsersRes = await db.select({ count: count() }).from(users);
  const totalUsers = totalUsersRes[0]?.count ?? 0;

  const totalJobsRes = await db.select({ count: count() }).from(humanizationJobs);
  const totalJobs = totalJobsRes[0]?.count ?? 0;

  // Jobs today
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const jobsTodayRes = await db
    .select({ count: count() })
    .from(humanizationJobs)
    .where(gte(humanizationJobs.createdAt, startOfDay));
  const jobsToday = jobsTodayRes[0]?.count ?? 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>

      <div className="mt-6 grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers.toLocaleString()}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalJobs.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Jobs Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{jobsToday.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>System Overview</CardTitle>
          <CardDescription>Platform statistics and management</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Basic admin features implemented. User management and revenue charts coming in v1.1.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
