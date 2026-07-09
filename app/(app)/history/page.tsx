import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { requireDb } from "@/lib/db";
import { humanizationJobs, users } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";

export const metadata = {
  title: "History",
};

export default async function HistoryPage() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const db = requireDb();

  // Validate plan (only paid plans have history according to PRD)
  const userRows = await db.select({ planId: users.planId }).from(users).where(eq(users.id, userId)).limit(1);
  const planId = userRows[0]?.planId ?? "free";
  
  if (planId === "free") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <h1 className="text-3xl font-bold">Job History</h1>
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Premium Feature</CardTitle>
            <CardDescription>
              Job history is only available on paid plans.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const jobs = await db
    .select()
    .from(humanizationJobs)
    .where(eq(humanizationJobs.userId, userId))
    .orderBy(desc(humanizationJobs.createdAt))
    .limit(50);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <h1 className="text-3xl font-bold">Job History</h1>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Recent Jobs</CardTitle>
          <CardDescription>
            View your last 50 humanization jobs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {jobs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No jobs found.</p>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div key={job.id} className="rounded-lg border p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-sm mr-2">{new Date(job.createdAt!).toLocaleDateString()}</span>
                      <Badge variant="outline">{job.mode}</Badge>
                      {job.status === "completed" ? (
                        <Badge variant="secondary" className="ml-2 bg-emerald-100 text-emerald-800 border-emerald-200">Completed</Badge>
                      ) : (
                        <Badge variant="secondary" className="ml-2 text-red-600 bg-red-100 border-red-200">{job.status}</Badge>
                      )}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {job.inputWordCount} words
                    </div>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-2 text-sm">
                    <div>
                      <span className="font-semibold text-muted-foreground">Input:</span>
                      <p className="line-clamp-2 mt-1 bg-muted p-2 rounded">{job.inputText}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-muted-foreground">Output:</span>
                      <p className="line-clamp-2 mt-1 bg-muted p-2 rounded">{job.outputText || "N/A"}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
