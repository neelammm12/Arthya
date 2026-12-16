"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowRight, ArrowUpRight, Receipt } from "lucide-react";
import { Money } from "@/components/privacy-mode";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { CashFlowBars } from "@/components/cash-flow-bars";
import { EmptyState, Panel } from "@/components/app-ui";
import { defaultCategories } from "@/data/categories";
import { cn } from "@/lib/utils";

const shortDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const shortMonth = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const categories = new Map(defaultCategories.map((category) => [category.id, category]));

function monthlySeries(transactions, monthKey, months) {
  const [year, month] = monthKey.split("-").map(Number);
  const bins = Array.from({ length: months }, (_, index) => {
    const date = new Date(Date.UTC(year, month - months + index, 1));
    return { key: date.toISOString().slice(0, 7), label: shortMonth.format(date), income: 0, expense: 0 };
  });
  const byKey = new Map(bins.map((bin) => [bin.key, bin]));
  for (const entry of transactions) {
    const bin = byKey.get((entry.dateKey || new Date(entry.date).toISOString()).slice(0, 7));
    if (bin) bin[entry.type === "INCOME" ? "income" : "expense"] += Number(entry.amount);
  }
  return bins;
}

export function DashboardOverview({ transactions, monthKey }) {
  const [months, setMonths] = useState("6");
  return (
    <Panel
      title="Cash flow"
      description="Money in and out by month"
      action={
        <Tabs value={months} onValueChange={setMonths} variant="segment">
          <TabsList aria-label="Cash flow period">
            {["3", "6", "12"].map((value) => <TabsTrigger key={value} value={value}>{value}M</TabsTrigger>)}
          </TabsList>
        </Tabs>
      }
    >
      <CashFlowBars series={monthlySeries(transactions, monthKey, Number(months))} label="Money in and out by month" />
    </Panel>
  );
}

export function RecentActivity({ accounts, transactions }) {
  const names = new Map(accounts.map(({ id, name }) => [id, name]));
  return (
    <Panel
      title="Recent activity"
      description="Your latest entries"
      action={
        <Link href="/transactions" className="group inline-flex items-center gap-1 text-sm font-medium text-income">
          View all <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      }
    >
      {transactions.length === 0 ? (
        <EmptyState icon={Receipt} title="Nothing recorded yet">Transactions appear here once you add income or spending.</EmptyState>
      ) : (
        <ul className="-mx-2 grid">
          {transactions.map((entry) => <li key={entry.id}><ActivityRow entry={entry} accountName={names.get(entry.accountId)} /></li>)}
        </ul>
      )}
    </Panel>
  );
}

function ActivityRow({ entry, accountName }) {
  const income = entry.type === "INCOME";
  const category = categories.get(entry.category);
  const color = category?.color ?? "#8c8279";
  const date = entry.dateKey || new Date(entry.date).toISOString().slice(0, 10);
  const Icon = income ? ArrowDownLeft : ArrowUpRight;
  return (
    <Link href={`/transaction/create?edit=${entry.id}`} className="flex items-center gap-3 rounded-2xl px-2 py-2.5 transition-colors hover:bg-muted/70">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `${color}22`, color }}><Icon className="size-4" aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{entry.description || category?.name || entry.category}</span>
        <span className="block truncate text-xs text-muted-foreground">{category?.name ?? entry.category}{accountName ? ` · ${accountName}` : ""}</span>
      </span>
      <span className="shrink-0 text-right">
        <Money amount={income ? entry.amount : -entry.amount} sign className={cn("block font-mono text-sm tabular", income && "text-income")} />
        <time dateTime={date} className="block text-xs text-muted-foreground">{shortDate.format(new Date(date))}</time>
      </span>
    </Link>
  );
}
