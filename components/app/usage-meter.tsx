"use client";

import { useQuery } from "@tanstack/react-query";
import { Progress } from "@/components/ui/progress";
import { formatNumber } from "@/lib/utils";

export function UsageMeter() {
  const { data } = useQuery({
    queryKey: ["usage"],
    queryFn: async () => {
      const res = await fetch("/api/usage");
      if (!res.ok) throw new Error("Failed to fetch usage");
      return res.json();
    },
    refetchInterval: 30000, // Refetch every 30s
  });

  if (!data) {
    return (
      <div className="hidden min-w-[140px] text-xs text-muted-foreground sm:block">
        Loading...
      </div>
    );
  }

  const { wordsUsed, monthlyLimit, planName } = data;
  const percentage = Math.min((wordsUsed / monthlyLimit) * 100, 100);

  return (
    <div className="hidden min-w-[140px] sm:block">
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          {formatNumber(wordsUsed)} / {formatNumber(monthlyLimit)}
        </span>
        <span className="text-xs font-medium text-muted-foreground">
          {planName}
        </span>
      </div>
      <Progress value={percentage} className="h-1.5" />
    </div>
  );
}
