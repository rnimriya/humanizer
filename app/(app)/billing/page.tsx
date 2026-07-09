"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, CreditCard, Loader2, Package, Zap } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { formatNumber } from "@/lib/utils";

type PlanDef = {
  id: string;
  name: string;
  monthlyPrice: string;
  yearlyPrice: string;
  words: string;
  maxWords: string;
  features: string[];
  popular?: boolean;
};

const PLANS: PlanDef[] = [
  {
    id: "starter",
    name: "Starter",
    monthlyPrice: "$9.99",
    yearlyPrice: "$99.90",
    words: "20,000",
    maxWords: "500",
    features: ["All 8 modes", "File upload", "Detection scores"],
  },
  {
    id: "pro",
    name: "Pro",
    monthlyPrice: "$19.99",
    yearlyPrice: "$199.90",
    words: "200,000",
    maxWords: "1,000",
    features: ["All modes + custom", "Job history", "Priority support"],
    popular: true,
  },
  {
    id: "ultra",
    name: "Ultra",
    monthlyPrice: "$29.99",
    yearlyPrice: "$299.90",
    words: "1,000,000",
    maxWords: "2,000",
    features: ["REST API included", "Priority processing", "Dedicated support"],
  },
];

const CREDIT_PACKS = [
  { pack: "25k", label: "25,000 credits", price: "$4.99" },
  { pack: "100k", label: "100,000 credits", price: "$14.99" },
  { pack: "500k", label: "500,000 credits", price: "$39.99" },
] as const;

export default function BillingPage() {
  const searchParams = useSearchParams();
  const [loadingCheckout, setLoadingCheckout] = useState<string | null>(null);
  const [interval, setInterval] = useState<"monthly" | "yearly">("monthly");

  const { data: usage } = useQuery({
    queryKey: ["usage"],
    queryFn: async () => (await fetch("/api/usage")).json(),
  });

  useEffect(() => {
    if (searchParams.get("success") === "1") toast.success("Subscription updated!");
    if (searchParams.get("credits_success") === "1") toast.success("Credits added to your account!");
    if (searchParams.get("canceled") === "1") toast.info("Checkout canceled.");
  }, [searchParams]);

  const handleCheckout = async (type: "subscription" | "credits", id: string) => {
    setLoadingCheckout(id);
    try {
      const body =
        type === "subscription"
          ? { type: "subscription", planId: id, interval }
          : { type: "credits", pack: id };

      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else toast.error(data.message || "Failed to start checkout");
    } catch {
      toast.error("Failed to start checkout");
    } finally {
      setLoadingCheckout(null);
    }
  };

  const handlePortal = async () => {
    setLoadingCheckout("portal");
    try {
      const res = await fetch("/api/billing/portal", { method: "POST" });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else toast.error("Failed to open billing portal");
    } catch {
      toast.error("Failed to open billing portal");
    } finally {
      setLoadingCheckout(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Billing & Subscription</h1>
        <Button variant="outline" onClick={handlePortal} disabled={loadingCheckout === "portal"}>
          {loadingCheckout === "portal" ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <CreditCard className="h-4 w-4 mr-2" />}
          Manage subscription
        </Button>
      </div>

      {/* Current plan status */}
      {usage && (
        <Card className="mt-6">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Current plan</p>
                <p className="text-xl font-bold">{usage.planName}</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <p className="text-sm text-muted-foreground">Words used this period</p>
                <p className="text-xl font-bold">
                  {formatNumber(usage.wordsUsed)} / {formatNumber(usage.monthlyLimit)}
                </p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <p className="text-sm text-muted-foreground">API credits</p>
                <p className="text-xl font-bold">{formatNumber(usage.apiCredits)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Upgrade plans */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Upgrade plan</h2>
          <div className="flex items-center rounded-md border text-sm">
            <button
              onClick={() => setInterval("monthly")}
              className={`px-3 py-1.5 rounded-l-md transition-colors ${interval === "monthly" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setInterval("yearly")}
              className={`px-3 py-1.5 rounded-r-md border-l transition-colors ${interval === "yearly" ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
            >
              Yearly (save 17%)
            </button>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {PLANS.map((plan) => (
            <Card key={plan.id} className={plan.popular ? "border-primary relative" : ""}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="text-xs">Most popular</Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <div className="text-2xl font-bold">
                  {interval === "monthly" ? plan.monthlyPrice : plan.yearlyPrice}
                  <span className="text-sm font-normal text-muted-foreground">
                    /{interval === "monthly" ? "mo" : "yr"}
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-4">
                  <li className="text-sm">{plan.words} words/month</li>
                  <li className="text-sm">{plan.maxWords} words/request</li>
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className="h-3.5 w-3.5 text-primary shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                  disabled={loadingCheckout === plan.id}
                  onClick={() => handleCheckout("subscription", plan.id)}
                >
                  {loadingCheckout === plan.id ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : null}
                  Upgrade to {plan.name}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Credit packs */}
      <div className="mt-8">
        <h2 className="text-xl font-semibold mb-4">API credit packs</h2>
        <p className="text-sm text-muted-foreground mb-4">One-time purchases. 1 credit = 1 input word.</p>
        <div className="grid gap-4 md:grid-cols-3">
          {CREDIT_PACKS.map((pack) => (
            <Card key={pack.pack}>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base">{pack.label}</CardTitle>
                </div>
                <div className="text-2xl font-bold">{pack.price}</div>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full"
                  variant="outline"
                  disabled={loadingCheckout === pack.pack}
                  onClick={() => handleCheckout("credits", pack.pack)}
                >
                  {loadingCheckout === pack.pack ? <Loader2 className="animate-spin h-4 w-4 mr-2" /> : <Zap className="h-4 w-4 mr-2" />}
                  Buy {pack.label}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
