import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UsageMeter } from "@/components/app/usage-meter";
import { APP_NAME } from "@/lib/constants";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/editor" className="flex items-center gap-2 font-semibold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="hidden sm:inline">{APP_NAME}</span>
        </Link>

        <nav className="hidden items-center gap-4 md:flex">
          <Link
            href="/editor"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Editor
          </Link>
          <Link
            href="/dashboard"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Dashboard
          </Link>
          <Link
            href="/billing"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Billing
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <UsageMeter />
          <Button size="sm" variant="outline" asChild>
            <Link href="/billing">Upgrade</Link>
          </Button>
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </header>
  );
}
