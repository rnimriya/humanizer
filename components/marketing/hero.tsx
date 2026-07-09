"use client";

import Link from "next/link";
import { ArrowRight, Shield, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { APP_TAGLINE } from "@/lib/constants";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />

      <div className="mx-auto max-w-4xl text-center">
        <Badge variant="secondary" className="mb-6">
          AI humanization with transparent scores
        </Badge>

        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          Turn AI drafts into writing that{" "}
          <span className="text-primary">reads like you</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
          {APP_TAGLINE} Preserve meaning, tone, and SEO keywords with 8 writing
          modes and before/after detection risk scores.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button size="lg" asChild>
            <Link href="/sign-up">
              Start free — 500 words/mo
              <ArrowRight className="ml-1" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/#demo">Try demo</Link>
          </Button>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {[
            { icon: Zap, label: "Sub-5s processing", desc: "Fast mode for everyday drafts" },
            { icon: Shield, label: "Detection scores", desc: "Before/after risk reduction" },
            { icon: Sparkles, label: "8 writing modes", desc: "Academic to informal & more" },
          ].map(({ icon: Icon, label, desc }) => (
            <div
              key={label}
              className="rounded-xl border bg-card/50 p-4 text-left backdrop-blur-sm"
            >
              <Icon className="mb-2 h-5 w-5 text-primary" />
              <p className="font-medium">{label}</p>
              <p className="text-sm text-muted-foreground">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
