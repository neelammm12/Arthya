"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ArrowDownUp, LayoutGrid, Plus, Settings2, Wallet } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { PrivacyToggle } from "@/components/privacy-mode";
import { Wordmark } from "@/components/brand";

const navigation = [
  { href: "/dashboard", label: "Overview", Icon: LayoutGrid },
  { href: "/transactions", label: "Transactions", Icon: ArrowDownUp },
  { href: "/accounts", label: "Accounts", Icon: Wallet },
  { href: "/settings", label: "Settings", Icon: Settings2 },
];
const spring = { type: "spring", stiffness: 380, damping: 30 };
const iconButton = "size-9 rounded-full";

export function WorkspaceShell({ username, children }) {
  const pathname = usePathname();
  const activeHref = pathname.startsWith("/account/") ? "/accounts" : pathname.replace("/transaction/create", "/transactions");
  const active = navigation.find(({ href }) => href === activeHref);

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <a href="#workspace-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">Skip to content</a>

      <aside className="sticky top-0 hidden h-svh flex-col gap-9 border-r border-border bg-sidebar px-4 pb-4 pt-5 lg:flex">
        <Wordmark className="px-2" />
        <nav aria-label="Workspace" className="grid gap-1">
          {navigation.map(({ href, label, Icon }) => {
            const current = activeHref === href;
            return (
              <Link key={href} href={href} aria-current={current ? "page" : undefined} className="relative flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground">
                {current && <motion.span layoutId="side-pill" transition={spring} className="absolute inset-0 rounded-xl bg-card shadow-soft ring-1 ring-border" />}
                <Icon className="relative size-[18px]" strokeWidth={1.9} aria-hidden="true" />
                <span className="relative">{label}</span>
                {current && <motion.span layoutId="side-dot" transition={spring} className="relative ml-auto size-1.5 rounded-full bg-primary" />}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto grid gap-3">
          <Link href="/transaction/create" className="btn-ember h-11 w-full">
            <Plus className="size-4" strokeWidth={2.4} aria-hidden="true" /> Add transaction
          </Link>
          <Link href="/settings" className="flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-card" title={username}>
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 font-display font-semibold text-income">{username?.[0]?.toUpperCase() || "A"}</span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{username}</span>
              <span className="block text-xs text-muted-foreground">Local profile</span>
            </span>
          </Link>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border/70 bg-background/80 px-4 backdrop-blur-xl sm:px-6 lg:px-10">
          <Wordmark className="lg:hidden" />
          <div className="hidden lg:block">
            <p className="text-xs text-muted-foreground">Workspace</p>
            <p className="font-display text-lg font-semibold leading-tight tracking-tight">{active?.label ?? "Workspace"}</p>
          </div>
          <div className="flex items-center gap-2">
            <PrivacyToggle className={iconButton} />
            <ThemeToggle className={iconButton} />
          </div>
        </header>
        <main id="workspace-content" className="mx-auto w-full max-w-[96rem] px-4 pb-32 pt-5 sm:px-6 lg:px-10 lg:pb-14 lg:pt-8">{children}</main>
      </div>

      <nav aria-label="Workspace" className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between rounded-[1.6rem] border border-border bg-card/85 p-1.5 shadow-float backdrop-blur-xl">
          {navigation.slice(0, 2).map((item) => <DockItem key={item.href} {...item} current={activeHref === item.href} />)}
          <Link href="/transaction/create" aria-label="Add transaction" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-ember transition-transform active:scale-95">
            <Plus className="size-5" strokeWidth={2.5} aria-hidden="true" />
          </Link>
          {navigation.slice(2).map((item) => <DockItem key={item.href} {...item} current={activeHref === item.href} />)}
        </div>
      </nav>
    </div>
  );
}

function DockItem({ href, label, Icon, current }) {
  return (
    <Link href={href} aria-current={current ? "page" : undefined} className="relative flex h-12 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[0.68rem] font-medium text-muted-foreground aria-[current=page]:text-foreground">
      {current && <motion.span layoutId="dock-pill" transition={spring} className="absolute inset-0 rounded-2xl bg-muted" />}
      <Icon className="relative size-[18px]" strokeWidth={1.9} aria-hidden="true" />
      <span className="relative truncate">{label}</span>
    </Link>
  );
}
