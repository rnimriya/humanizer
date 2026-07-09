"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";

interface DetectionPanelProps {
  before: number | null;
  after: number | null;
}

export function DetectionPanel({ before, after }: DetectionPanelProps) {
  const delta =
    before !== null && after !== null ? ((after - before) * 100).toFixed(1) : null;

  const getDeltaBadge = () => {
    if (!delta) return null;
    const deltaNum = parseFloat(delta);

    if (deltaNum > 10) {
      return (
        <Badge variant="default" className="gap-1">
          <TrendingUp className="h-3 w-3" />
          +{delta}% human
        </Badge>
      );
    } else if (deltaNum < -10) {
      return (
        <Badge variant="secondary" className="gap-1 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
          <TrendingDown className="h-3 w-3" />
          {delta}% human
        </Badge>
      );
    }
    return (
      <Badge variant="secondary" className="gap-1">
        ~{delta}% change
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between text-base">
          <span>Detection Risk Estimate</span>
          {getDeltaBadge()}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Before (Input)</span>
              <span className="font-medium">
                {before !== null ? `${(before * 100).toFixed(1)}%` : "—"}
              </span>
            </div>
            {before !== null && (
              <Progress value={before * 100} className="h-2" />
            )}
          </div>

          <div className="flex items-center justify-center">
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">After (Output)</span>
              <span className="font-medium">
                {after !== null ? `${(after * 100).toFixed(1)}%` : "—"}
              </span>
            </div>
            {after !== null && <Progress value={after * 100} className="h-2" />}
          </div>
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          This is an internal estimate based on text patterns. Detection tools vary
          in accuracy. No bypass guarantee.
        </p>
      </CardContent>
    </Card>
  );
}
