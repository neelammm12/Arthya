"use client";

import { useState } from "react";
import { Money } from "@/components/privacy-mode";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { CashFlowBars } from "@/components/cash-flow-bars";
import { Panel } from "@/components/app-ui";
import { cn } from "@/lib/utils";

const dayMs = 86_400_000;
const dayLabel = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const ranges = {
  week: { short: "7D", label: "Last 7 days", days: 7 },
  month: { short: "30D", label: "Last 30 days", days: 30 },
  quarter: { short: "90D", label: "Last 90 days", days: 90 },
  half: { short: "180D", label: "Last 180 days", days: 180 },
  all: { short: "All", label: "All time", days: null },
};

function transactionTime(entry) {
  return Date.parse(entry.dateKey || new Date(entry.date).toISOString().slice(0, 10));
}

function cashFlow(transactions, today, days) {
  const earliest = transactions.reduce((time, entry) => Math.min(time, transactionTime(entry)), today);
  const span = days || Math.floor((today - earliest) / dayMs) + 1;
  const start = today - (span - 1) * dayMs;
  const bucket = span <= 7 ? 1 : Math.ceil(span / 6);
  const series = Array.from({ length: Math.ceil(span / bucket) }, (_, index) => {
    const time = start + index * bucket * dayMs;
    return { key: time, label: dayLabel.format(time), income: 0, expense: 0 };
  });
  const totals = { income: 0, expense: 0 };
  for (const entry of transactions) {
    const time = transactionTime(entry);
    if (time < start || time > today) continue;
    const row = series[Math.floor((time - start) / dayMs / bucket)];
    const type = entry.type === "INCOME" ? "income" : "expense";
    row[type] += Number(entry.amount);
    totals[type] += Number(entry.amount);
  }
  return { series, totals };
}

export function AccountChart({ transactions, todayKey }) {
  const [range, setRange] = useState("month");
  const { series, totals } = cashFlow(transactions, Date.parse(todayKey), ranges[range].days);
  return (
    <Panel
      title="Cash flow"
      description={ranges[range].label}
      action={
        <Tabs value={range} onValueChange={setRange} variant="segment">
          <TabsList aria-label="Date range">
            {Object.entries(ranges).map(([key, { short }]) => <TabsTrigger key={key} value={key}>{short}</TabsTrigger>)}
          </TabsList>
        </Tabs>
      }
    >
      <dl className="mb-5 grid grid-cols-3 gap-2 rounded-2xl bg-muted/60 p-3">
        {[["Money in", totals.income, "text-income"], ["Money out", totals.expense, ""], ["Net", totals.income - totals.expense, ""]].map(([label, value, tone]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className={cn("truncate font-display text-lg font-semibold tabular", tone)}><Money amount={value} sign={label === "Net"} /></dd>
          </div>
        ))}
      </dl>
      <CashFlowBars series={series} label="Account money in and out" />
    </Panel>
  );
}
