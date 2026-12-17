"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import { site } from "@/config/site";
import { cn } from "@/lib/utils";

export function AppHeader() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();

  return (
    <header className="sticky top-0 z-40 border-b bg-card">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 rounded-md px-1 font-display text-2xl leading-none tracking-wide outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {/* El punto late suave: es el "pulso" del nombre. */}
          <motion.span
            aria-hidden
            className="size-2.5 shrink-0 rounded-full bg-brand"
            animate={reduceMotion ? undefined : { scale: [1, 1.35, 1], opacity: [1, 0.65, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          />
          <span className="truncate pt-0.5">{site.name}</span>
        </Link>
        <nav aria-label="Principal" className="flex h-full min-w-0 flex-1 gap-1 overflow-x-auto">
          {site.nav.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center rounded-md px-3 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
                  active &&
                    "text-foreground after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-primary",
                )}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
      </div>
    </header>
  );
}
