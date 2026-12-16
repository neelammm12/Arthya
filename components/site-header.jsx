"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { Menu, X } from "lucide-react";
import { Wordmark } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { SharedLayoutBg } from "@/components/motion/shared-layout-bg";
import { ScrollProgress } from "@/components/motion/scroll-progress";
import { cn } from "@/lib/utils";

const links = [
  { href: "/#features", label: "Features" },
  { href: "/#how", label: "How it works" },
  { href: "/#privacy", label: "Privacy" },
  { href: "/#faq", label: "FAQ" },
];
const ease = [0.22, 1, 0.36, 1];

export function PublicHeader() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  return (
    <>
      <ScrollProgress className="z-[60] bg-primary" />
      <header className="sticky top-0 z-50 px-3 pt-3 sm:pt-4">
        <motion.nav
          aria-label="Main"
          animate={{ maxWidth: scrolled ? 900 : 1200 }}
          transition={{ type: "spring", stiffness: 260, damping: 32 }}
          className={cn(
            "mx-auto flex h-14 items-center justify-between gap-3 rounded-full border pl-4 pr-2 transition-[background-color,border-color,box-shadow] duration-300",
            scrolled || open ? "border-border bg-card/80 shadow-float backdrop-blur-xl" : "border-transparent",
          )}
        >
          <Wordmark />
          <SharedLayoutBg as="ul" inset={0} className="hidden w-auto flex-row items-center md:flex" pillClassName="rounded-full bg-muted">
            {links.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="block whitespace-nowrap px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">{label}</Link>
              </li>
            ))}
          </SharedLayoutBg>
          <div className="flex items-center gap-1.5">
            <ThemeToggle className="size-9 rounded-full" />
            <Link href="/sign-in" className="hidden h-9 items-center whitespace-nowrap rounded-full px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex">Sign in</Link>
            <Link href="/sign-up" className="btn-ember hidden h-9 whitespace-nowrap sm:inline-flex">Get started</Link>
            <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"} className="grid size-9 place-items-center rounded-full border bg-card md:hidden">
              {open ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </motion.nav>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease }}
              className="mx-auto mt-2 max-w-[1200px] origin-top rounded-[1.6rem] border bg-card/95 p-2 shadow-float backdrop-blur-xl md:hidden"
            >
              {links.map(({ href, label }, index) => (
                <motion.div key={href} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * index, ease }}>
                  <Link href={href} onClick={() => setOpen(false)} className="flex h-12 items-center rounded-2xl px-4 font-medium transition-colors hover:bg-muted">{label}</Link>
                </motion.div>
              ))}
              <div className="mt-1 grid grid-cols-2 gap-2 p-1">
                <Link href="/sign-in" className="btn-quiet h-11">Sign in</Link>
                <Link href="/sign-up" className="btn-ember h-11">Get started</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
