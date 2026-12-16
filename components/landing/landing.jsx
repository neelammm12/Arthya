"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowRight, ArrowUpRight, Banknote, ChartNoAxesColumnIncreasing, Check, CreditCard, Download, Eye, EyeOff,
  FileSpreadsheet, HardDrive, KeyRound, Landmark, Target, Wallet,
} from "lucide-react";
import { BorderBeam } from "border-beam";
import { TextReveal } from "@/components/motion/text-reveal";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { TiltCard } from "@/components/motion/tilt-card";
import { NumberTicker } from "@/components/motion/number-ticker";
import { Marquee } from "@/components/motion/marquee";
import { BouncyAccordion } from "@/components/motion/bouncy-accordion";
import { Magnetic } from "@/components/motion/magnetic";
import { DigitSwap } from "@/components/motion/digit-swap";
import { DonutChart, DonutChartCenter, DonutChartPlot } from "@/components/charts/donut-chart";
import { Sparkline } from "@/components/charts/sparkline";
import { BarChart } from "@/components/charts/bar-chart";
import { Wordmark } from "@/components/brand";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const C = { ember: "#ff6b2c", saffron: "#f5a524", rose: "#f43f5e", orchid: "#d946ef", stone: "#8c8279" };
const ease = [0.22, 1, 0.36, 1];
const usd = (value) => value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const rise = (delay = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.7, delay, ease } });

const spending = [
  { id: "housing", name: "Housing", value: 1450, color: C.ember },
  { id: "groceries", name: "Groceries", value: 520, color: C.saffron },
  { id: "dining", name: "Dining", value: 310, color: C.rose },
  { id: "transport", name: "Transport", value: 190, color: C.orchid },
  { id: "other", name: "Other", value: 240, color: C.stone },
];
const balanceTrend = [18.2, 18.9, 18.4, 19.6, 20.1, 19.8, 21.4, 22, 21.7, 23.1, 23.8, 24.86];
const flow = [
  { id: "in", name: "Money in", values: [5200, 5350, 5100, 6100, 5900, 6240], color: C.ember },
  { id: "out", name: "Money out", values: [3900, 4200, 3650, 4100, 3300, 2710], color: C.stone },
];
const activity = [
  { name: "Salary", meta: "Income · Checking", amount: "+$4,200.00", income: true },
  { name: "Corner Grocer", meta: "Groceries · Card", amount: "−$64.20" },
  { name: "City rail pass", meta: "Transport · Card", amount: "−$95.00" },
];

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden px-4 pb-20 pt-10 sm:px-6 sm:pt-16 lg:pb-28">
      <Backdrop />
      <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <motion.span {...rise()} className="inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur">
            <span className="size-1.5 animate-pulse-dot rounded-full bg-primary" /> Self-hosted · No bank logins · Free
          </motion.span>
          <h1 className="mt-6 font-display text-[clamp(2.9rem,8vw,5.6rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
            <TextReveal text="Money, in" className="block" />
            <span className="relative inline-block pb-2">
              <TextReveal text="plain sight." delay={0.25} className="text-income" />
              <svg viewBox="0 0 300 20" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-3 w-full text-primary" aria-hidden="true">
                <motion.path d="M3 14C70 4 150 4 297 10" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: 0.9, ease }} />
              </svg>
            </span>
          </h1>
          <motion.p {...rise(0.35)} className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
            {site.name} keeps your accounts, spending and budgets in one calm workspace that runs on your own machine. No bank connections, no trackers, nothing to pay.
          </motion.p>
          <motion.div {...rise(0.45)} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic strength={0.3}>
              <Link href="/sign-up" className="btn-ember h-12 px-6 text-[0.95rem]">Create your workspace <ArrowRight className="size-4" aria-hidden="true" /></Link>
            </Magnetic>
            <Link href="/sign-in" className="btn-quiet h-12 px-6 text-[0.95rem]">Sign in</Link>
          </motion.div>
          <motion.ul {...rise(0.55)} className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {["Runs locally", "CSV export", "Privacy mode"].map((item) => (
              <li key={item} className="flex items-center gap-1.5"><Check className="size-4 text-income" aria-hidden="true" />{item}</li>
            ))}
          </motion.ul>
        </div>
        <motion.div initial={{ opacity: 0, y: 32, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.9, delay: 0.2, ease }}>
          <ProductPreview />
        </motion.div>
      </div>
    </section>
  );
}

function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute -top-48 right-[-12%] size-[44rem] rounded-full bg-primary/25 blur-[130px] dark:bg-primary/15" />
      <div className="absolute -bottom-48 left-[-18%] size-[36rem] rounded-full bg-chart-2/20 blur-[130px] dark:bg-chart-2/10" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--foreground)/.05)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--foreground)/.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_72%)]" />
      <div className="grain absolute inset-0 opacity-[0.07] mix-blend-multiply dark:opacity-[0.05] dark:mix-blend-screen" />
    </div>
  );
}

function ProductPreview() {
  return (
    <TiltCard max={7} className="mx-auto w-full max-w-[34rem]">
      <Beam>
        <div className="rounded-[28px] border bg-card/90 p-4 shadow-float backdrop-blur-xl sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full bg-chart-3/70" /><span className="size-2.5 rounded-full bg-chart-2/70" /><span className="size-2.5 rounded-full bg-chart-6/60" />
            </div>
            <span className="rounded-full bg-muted px-2.5 py-1 text-[0.7rem] font-medium text-muted-foreground">Overview · November</span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1.25fr_1fr]">
            <div className="rounded-2xl bg-ink p-4 text-paper">
              <p className="text-xs text-paper/60">Total balance</p>
              <NumberTicker value={24860.42} decimals={2} prefix="$" locale="en-US" className="mt-1 font-display text-[2rem] font-semibold tracking-tight tabular" />
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/20 px-2 py-0.5 text-[0.7rem] font-semibold text-primary">
                <ArrowUpRight className="size-3" aria-hidden="true" /> 4.2% this month
              </span>
              <div className="mt-3 text-primary"><Sparkline data={balanceTrend} variant="area" height={56} strokeWidth={2} label="Balance trend" /></div>
            </div>
            <div className="grid place-items-center rounded-2xl border p-3">
              <DonutChart segments={spending} formatValue={usd} className="max-w-[11rem]">
                <DonutChartPlot><DonutChartCenter totalLabel="Spent" /></DonutChartPlot>
              </DonutChart>
            </div>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
            <MiniStat label="Money in" value="$6,240" tone="text-income" />
            <MiniStat label="Money out" value="$2,710" />
            <div className="rounded-2xl border p-3">
              <p className="text-[0.68rem] text-muted-foreground">Budget</p>
              <p className="mt-0.5 font-display text-lg font-semibold tabular">68%</p>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                <motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: "68%" }} transition={{ duration: 1.2, delay: 0.8, ease }} />
              </div>
            </div>
          </div>
          <ul className="mt-3 divide-y rounded-2xl border">
            {activity.map((item) => (
              <li key={item.name} className="flex items-center gap-3 px-3 py-2.5">
                <span className={cn("grid size-8 place-items-center rounded-xl", item.income ? "bg-primary/15 text-income" : "bg-muted text-muted-foreground")}>
                  {item.income ? <Banknote className="size-4" aria-hidden="true" /> : <CreditCard className="size-4" aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{item.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{item.meta}</span>
                </span>
                <span className={cn("font-mono text-sm tabular", item.income && "text-income")}>{item.amount}</span>
              </li>
            ))}
          </ul>
        </div>
      </Beam>
    </TiltCard>
  );
}

// The beam picks colors per theme, so render it after mount to keep SSR markup stable.
function Beam({ children }) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return children;
  return (
    <BorderBeam colorVariant="gold" theme={resolvedTheme === "light" ? "light" : "dark"} size="md" borderRadius={28} duration={9}>
      {children}
    </BorderBeam>
  );
}

function MiniStat({ label, value, tone }) {
  return (
    <div className="rounded-2xl border p-3">
      <p className="text-[0.68rem] text-muted-foreground">{label}</p>
      <p className={cn("mt-0.5 font-display text-lg font-semibold tabular", tone)}>{value}</p>
    </div>
  );
}

const chips = [
  ["Salary", 4200, true], ["Rent", 1450], ["Groceries", 64.2], ["Freelance", 900, true], ["Coffee", 4.8],
  ["Electricity", 58.1], ["Gym", 35], ["Dividends", 41.12, true], ["Train pass", 95], ["Books", 22.4],
];

export function TickerStrip() {
  return (
    <section aria-label="Sample activity" className="border-y bg-card/50 py-5">
      <Marquee speed={40} gap="0.75rem">
        {chips.map(([name, amount, income]) => (
          <span key={name} className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border bg-card px-4 py-2 text-sm shadow-soft">
            <span className={cn("size-2 rounded-full", income ? "bg-primary" : "bg-chart-6")} />
            <span className="font-medium">{name}</span>
            <span className={cn("font-mono text-xs tabular", income ? "text-income" : "text-muted-foreground")}>{income ? "+" : "−"}${amount.toFixed(2)}</span>
          </span>
        ))}
      </Marquee>
    </section>
  );
}

function SectionTitle({ eyebrow, title, body, className }) {
  return (
    <div className={cn("max-w-2xl", className)}>
      <p className="text-sm font-semibold text-income">{eyebrow}</p>
      <h2 className="mt-3 font-display text-[clamp(2rem,4.5vw,3.4rem)] font-semibold leading-none tracking-[-0.045em]">{title}</h2>
      {body && <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{body}</p>}
    </div>
  );
}

function Tile({ className, delay = 0, children }) {
  return (
    <ScrollReveal delay={delay} className={cn("min-w-0", className)}>
      <div className="group relative h-full overflow-hidden rounded-[1.75rem] border bg-card p-6 shadow-soft transition-[translate,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-input">{children}</div>
    </ScrollReveal>
  );
}

function TileHead({ icon: Icon, title, body }) {
  return (
    <div>
      <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground"><Icon className="size-5" aria-hidden="true" /></span>
      <h3 className="mt-4 font-display text-xl font-semibold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}

export function Features() {
  return (
    <section id="features" className="scroll-mt-24 px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-[1200px]">
        <SectionTitle eyebrow="Features" title="Everything your money needs. Nothing it doesn’t." body="A small set of tools that do their job well, with motion that tells you what changed." />
        <div className="mt-12 grid gap-4 md:grid-cols-6">
          <Tile className="md:col-span-4">
            <TileHead icon={ChartNoAxesColumnIncreasing} title="Cash flow you can read in a second" body="Six months of money in and out, side by side. Hover a month for the exact numbers." />
            <div className="mt-6"><BarChart series={flow} categories={["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]} formatValue={usd} label="Money in and out, last six months" /></div>
          </Tile>
          <Tile className="md:col-span-2" delay={0.08}><PrivacyDemo /></Tile>
          <Tile className="md:col-span-2"><BudgetDemo /></Tile>
          <Tile className="md:col-span-2" delay={0.08}><AccountsDemo /></Tile>
          <Tile className="md:col-span-2" delay={0.16}>
            <TileHead icon={FileSpreadsheet} title="Your data, your file" body="Export every entry as CSV whenever you like, or delete your profile in one step." />
            <div className="mt-6 flex items-center gap-3 rounded-2xl border bg-muted/60 p-3">
              <span className="grid size-10 place-items-center rounded-xl bg-card shadow-soft"><FileSpreadsheet className="size-5 text-income" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{site.name.toLowerCase()}-export.csv</span>
                <span className="block text-xs text-muted-foreground">482 entries · 38 KB</span>
              </span>
              <span className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-700 ease-out group-hover:rotate-[360deg]"><Download className="size-4" aria-hidden="true" /></span>
            </div>
          </Tile>
        </div>
      </div>
    </section>
  );
}

function PrivacyDemo() {
  const [hidden, setHidden] = useState(false);
  return (
    <>
      <TileHead icon={hidden ? EyeOff : Eye} title="Privacy mode" body="One tap hides every amount. Handy on the train or when sharing your screen." />
      <div className="mt-6 rounded-2xl bg-muted p-4">
        <p className="text-xs text-muted-foreground">Everyday checking</p>
        <DigitSwap value={hidden ? "$••,•••.••" : "$12,480.00"} className="font-display text-3xl font-semibold tabular" />
      </div>
      <button type="button" role="switch" aria-checked={hidden} onClick={() => setHidden((value) => !value)} className="mt-3 flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium transition-colors hover:bg-muted/60">
        Hide amounts
        <span className={cn("flex h-6 w-11 rounded-full p-0.5 transition-colors duration-300", hidden ? "justify-end bg-primary" : "justify-start bg-input")}>
          <motion.span layout transition={{ type: "spring", stiffness: 500, damping: 32 }} className="size-5 rounded-full bg-card shadow" />
        </span>
      </button>
    </>
  );
}

function BudgetDemo() {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  return (
    <>
      <TileHead icon={Target} title="Budgets that nudge" body="Set one monthly limit and see what’s left before you cross it." />
      <div className="mt-6 flex items-center gap-5">
        <svg viewBox="0 0 120 120" className="size-28 shrink-0 -rotate-90" aria-hidden="true">
          <circle cx="60" cy="60" r={radius} fill="none" strokeWidth="12" className="stroke-muted" />
          <motion.circle cx="60" cy="60" r={radius} fill="none" strokeWidth="12" strokeLinecap="round" className="stroke-primary" strokeDasharray={circumference} initial={{ strokeDashoffset: circumference }} whileInView={{ strokeDashoffset: circumference * 0.32 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 1.4, ease }} />
        </svg>
        <div>
          <NumberTicker value={68} suffix="%" className="font-display text-4xl font-semibold tabular" />
          <p className="text-sm text-muted-foreground">of $4,000 used</p>
          <p className="mt-1 text-sm font-medium text-income">$1,280 left</p>
        </div>
      </div>
    </>
  );
}

const cards = [
  { name: "Everyday checking", amount: "$8,214.50", icon: CreditCard, className: "scale-[0.92] bg-chart-2 text-ink group-hover:-translate-y-3" },
  { name: "Rainy-day savings", amount: "$14,920.00", icon: Landmark, className: "scale-[0.96] bg-primary text-primary-foreground" },
  { name: "Cash", amount: "$1,725.92", icon: Wallet, className: "bg-ink text-paper group-hover:translate-y-3" },
];

function AccountsDemo() {
  return (
    <>
      <TileHead icon={Wallet} title="Every account, one total" body="Checking, savings, cash. Balances move as you record entries." />
      <div className="relative mt-6 h-40">
        {cards.map(({ name, amount, icon: Icon, className }, index) => (
          <div key={name} style={{ top: index * 28 }} className={cn("absolute inset-x-0 flex items-start justify-between rounded-2xl p-4 shadow-float transition-[translate,scale] duration-500 ease-out", className)}>
            <span>
              <span className="block text-xs opacity-70">{name}</span>
              <span className="mt-0.5 block font-display text-xl font-semibold tabular">{amount}</span>
            </span>
            <Icon className="size-5 opacity-80" aria-hidden="true" />
          </div>
        ))}
      </div>
    </>
  );
}

const steps = [
  { title: "Create a local profile", body: "Pick a username and password. Everything lives in a SQLite file on this machine." },
  { title: "Add your accounts", body: "Enter today’s balance for checking, savings or cash. No bank login, ever." },
  { title: "Record, budget, review", body: "Log income and spending in seconds, set a monthly budget and watch the overview update." },
];

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-24 border-y bg-sidebar px-4 py-24 sm:px-6">
      <div className="mx-auto grid max-w-[1200px] gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <SectionTitle eyebrow="How it works" title="Up and running before your coffee cools." body="Three steps. No onboarding calls, no connected banks, no waiting." className="lg:sticky lg:top-28 lg:self-start" />
        <div className="grid gap-4">
          {steps.map((step, index) => (
            <ScrollReveal key={step.title} delay={index * 0.06}>
              <div className="flex gap-5 rounded-[1.75rem] border bg-card p-6 shadow-soft sm:p-7">
                <span className="font-display text-5xl font-semibold leading-none tracking-tight text-primary tabular">0{index + 1}</span>
                <div>
                  <h3 className="font-display text-xl font-semibold tracking-tight">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{step.body}</p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const promises = [
  { icon: HardDrive, title: "Stored on your machine", body: "One SQLite file in the .arthya folder. Back it up or delete it like any other file." },
  { icon: KeyRound, title: "Hashed passwords", body: "Passwords are salted and hashed, and repeated failed sign-ins are slowed down." },
  { icon: EyeOff, title: "No trackers", body: "No analytics or ad scripts. Fonts ship with the app, so pages make no outside requests." },
  { icon: Download, title: "Leave any time", body: "Export everything as CSV and delete your profile from Settings." },
];

export function PrivacyPromise() {
  return (
    <section id="privacy" className="scroll-mt-24 px-4 py-24 sm:px-6">
      <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[2.25rem] bg-ink p-7 text-paper sm:p-12 lg:p-16">
        <div aria-hidden="true" className="absolute -right-24 -top-24 size-96 rounded-full bg-primary/30 blur-[110px]" />
        <div className="relative grid gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-paper/10 px-3.5 py-2 text-xs font-medium">
              <span className="size-1.5 animate-pulse-dot rounded-full bg-primary" /> Privacy mode on · amounts hidden
            </span>
            <h2 className="mt-6 font-display text-[clamp(2rem,4.5vw,3.4rem)] font-semibold leading-none tracking-[-0.045em]">Your ledger never leaves this computer.</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-paper/70">{site.name} has no cloud and no account with us. What you record stays where you run it.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {promises.map(({ icon: Icon, title, body }, index) => (
              <ScrollReveal key={title} delay={index * 0.06}>
                <div className="h-full rounded-3xl border border-paper/10 bg-paper/[0.04] p-5">
                  <Icon className="size-5 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 font-semibold">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-paper/65">{body}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const faqs = [
  { id: "bank", title: "Do I need to connect my bank?", description: "No. You add accounts with a starting balance and record entries yourself. Nothing talks to your bank." },
  { id: "where", title: "Where is my data stored?", description: "In a SQLite database inside the .arthya folder on the computer running the app." },
  { id: "free", title: "Is it really free?", description: "Yes. No paid services and no API keys. Clone it, install it, run it." },
  { id: "phone", title: "Does it work on my phone?", description: "Yes. Screens are designed for small displays first, with a bottom dock for quick navigation." },
  { id: "out", title: "How do I get my data out?", description: "Open Settings and export a CSV. You can delete your profile from the same page." },
];

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-24 px-4 pb-24 sm:px-6">
      <div className="mx-auto grid max-w-[1200px] gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionTitle eyebrow="FAQ" title="Questions, answered." body="Still curious? The privacy notice covers the details." />
        <BouncyAccordion items={faqs} defaultValue="bank" />
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="px-4 pb-16 sm:px-6">
      <ScrollReveal className="mx-auto max-w-[1200px]">
        <div className="relative flex flex-col gap-5 overflow-hidden rounded-[1.75rem] bg-primary px-6 py-7 text-primary-foreground sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-8">
          <div aria-hidden="true" className="grain absolute inset-0 opacity-20 mix-blend-multiply" />
          <div className="relative">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">Start with today’s balance.</h2>
            <p className="mt-1 text-sm opacity-80 sm:text-base">Takes about a minute. Your data stays on your machine.</p>
          </div>
          <Magnetic strength={0.25} className="relative shrink-0">
            <Link href="/sign-up" className="inline-flex h-11 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-paper transition-transform duration-200 hover:-translate-y-0.5 active:scale-95">
              Create your workspace <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Magnetic>
        </div>
      </ScrollReveal>
    </section>
  );
}

const footerLinks = [
  { title: "Product", links: [["Features", "/#features"], ["How it works", "/#how"], ["FAQ", "/#faq"]] },
  { title: "Workspace", links: [["Sign in", "/sign-in"], ["Create account", "/sign-up"], ["Privacy", "/privacy"]] },
];

export function SiteFooter() {
  return (
    <footer className="border-t bg-sidebar px-4 sm:px-6">
      <div className="mx-auto grid max-w-[1200px] grid-cols-2 gap-x-6 gap-y-10 py-12 md:grid-cols-[1.6fr_1fr_1fr]">
        <div className="col-span-2 max-w-xs md:col-span-1">
          <Wordmark />
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{site.tagline} A private money workspace that runs on your own machine.</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" /> No bank logins · No trackers
          </p>
        </div>
        {footerLinks.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <p className="text-sm font-semibold">{title}</p>
            <ul className="mt-3 grid gap-2.5 text-sm text-muted-foreground">
              {links.map(([label, href]) => (
                <li key={href}><Link href={href} className="transition-colors hover:text-foreground">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 border-t py-5 text-xs text-muted-foreground">
        <p>© 2026 {site.name}</p>
        <p>Built to run on your own machine.</p>
      </div>
    </footer>
  );
}
