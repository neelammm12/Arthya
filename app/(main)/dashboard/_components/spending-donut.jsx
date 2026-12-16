"use client";

import { useEffect, useState } from "react";
import { LockKeyhole, PieChart } from "lucide-react";
import { DonutChart, DonutChartCenter, DonutChartLegend, DonutChartPlot } from "@/components/charts/donut-chart";
import { usePrivacy } from "@/components/privacy-mode";
import { EmptyState, Panel } from "@/components/app-ui";
import { defaultCategories } from "@/data/categories";

const palette = ["#ff6b2c", "#f5a524", "#f43f5e", "#d946ef", "#b07a55", "#8c8279"];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const names = new Map(defaultCategories.map(({ id, name }) => [id, name]));

export function SpendingDonut({ transactions, monthKey }) {
  const { hidden } = usePrivacy();
  // Arc paths differ in the last float digits between Node and the browser, so draw after mount.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const totals = new Map();
  for (const entry of transactions) {
    const key = (entry.dateKey || new Date(entry.date).toISOString()).slice(0, 7);
    if (entry.type === "EXPENSE" && key === monthKey) totals.set(entry.category, (totals.get(entry.category) || 0) + Number(entry.amount));
  }
  const sorted = [...totals].sort((a, b) => b[1] - a[1]);
  const segments = sorted.slice(0, 5).map(([id, value], index) => ({ id, name: names.get(id) || id, value, color: palette[index] }));
  const rest = sorted.slice(5).reduce((sum, [, value]) => sum + value, 0);
  if (rest > 0) segments.push({ id: "rest", name: "Everything else", value: rest, color: palette[5] });

  return (
    <Panel title="Where it went" description="Spending by category this month">
      {hidden ? (
        <EmptyState icon={LockKeyhole} title="Hidden in privacy mode" />
      ) : segments.length === 0 ? (
        <EmptyState icon={PieChart} title="No spending yet">Categories fill in as you record expenses.</EmptyState>
      ) : !mounted ? (
        <div className="mx-auto aspect-square w-full max-w-[13rem] animate-pulse rounded-full border-[22px] border-muted" />
      ) : (
        <DonutChart segments={segments} formatValue={(value) => money.format(value)}>
          <div className="grid gap-5">
            <div className="mx-auto w-full max-w-[13rem]">
              <DonutChartPlot><DonutChartCenter totalLabel="Spent" /></DonutChartPlot>
            </div>
            <DonutChartLegend />
          </div>
        </DonutChart>
      )}
    </Panel>
  );
}
