"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";

const plans = [
  {
    id: "free",
    name: "Free",
    monthlyPrice: 0,
    yearlyPrice: 0,
    description: "Try it out",
    features: [
      "500 words/month",
      "100 words per request",
      "Standard mode only",
      "Detection scores",
    ],
    cta: "Get started free",
    href: "/sign-up",
    highlighted: false,
  },
  {
    id: "starter",
    name: "Starter",
    monthlyPrice: 999,
    yearlyPrice: 9990,
    description: "For individuals",
    features: [
      "20,000 words/month",
      "500 words per request",
      "All 8 modes",
      "Detection scores",
      "File upload",
    ],
    cta: "Start 7-day trial",
    href: "/sign-up",
    highlighted: false,
  },
  {
    id: "pro",
    name: "Pro",
    monthlyPrice: 1999,
    yearlyPrice: 19990,
    description: "For professionals",
    features: [
      "200,000 words/month",
      "1,000 words per request",
      "All modes + custom",
      "Job history (50)",
      "Priority support",
    ],
    cta: "Start 7-day trial",
    href: "/sign-up",
    highlighted: true,
  },
  {
    id: "ultra",
    name: "Ultra",
    monthlyPrice: 2999,
    yearlyPrice: 29990,
    description: "For teams",
    features: [
      "1,000,000 words/month",
      "2,000 words per request",
      "REST API included",
      "Priority processing",
      "Dedicated support",
    ],
    cta: "Start 7-day trial",
    href: "/sign-up",
    highlighted: false,
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Transparent pricing
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            Start free. Upgrade anytime. Cancel anytime.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <Card
              key={plan.id}
              className={
                plan.highlighted
                  ? "relative border-primary shadow-lg"
                  : "border-border"
              }
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                  Most popular
                </div>
              )}
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <span className="text-3xl font-bold">
                    {formatPrice(plan.monthlyPrice)}
                  </span>
                  <span className="text-muted-foreground">/month</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  asChild
                  className="w-full"
                  variant={plan.highlighted ? "default" : "outline"}
                >
                  <Link href={plan.href}>{plan.cta}</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-muted-foreground">
          Need more? Buy API credit packs: 25K/$4.99, 100K/$14.99, 500K/$39.99
        </p>
      </div>
    </section>
  );
}
