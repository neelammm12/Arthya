"use client";

import { ChartNoAxesColumnIncreasing, LockKeyhole } from "lucide-react";
import { BarChart } from "@/components/charts/bar-chart";
import { usePrivacy } from "@/components/privacy-mode";
import { EmptyState } from "@/components/app-ui";

const full = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const compact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });

export function CashFlowBars({ series, label }) {
  const { hidden } = usePrivacy();
  if (hidden) return <EmptyState icon={LockKeyhole} title="Hidden in privacy mode">Turn off privacy mode to see your cash flow.</EmptyState>;
  if (!series.some(({ income, expense }) => income || expense)) {
    return <EmptyState icon={ChartNoAxesColumnIncreasing} title="No activity in this period">Income and spending will show up here as bars.</EmptyState>;
  }
  return (
    <BarChart
      label={label}
      categories={series.map(({ label: name }) => name)}
      series={[
        { id: "income", name: "Money in", values: series.map(({ income }) => income), color: "#ff6b2c" },
        { id: "expense", name: "Money out", values: series.map(({ expense }) => expense), color: "#8c8279" },
      ]}
      formatValue={(value) => full.format(value)}
      formatTick={(value) => compact.format(value)}
    />
  );
}
