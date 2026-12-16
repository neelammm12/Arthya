"use client";;
import { useReducedMotion } from "motion/react";
import { createContext, useContext, useMemo, useState } from "react";
import { useHoverCapable } from "@/lib/hooks/use-hover-capable";
import { useMessages } from "@/lib/i18n";
import { xyChartMessages } from "../xy/messages";
import { normalizeXY } from "../xy/model";
import { niceDomain } from "../xy/scale";
import { useControllable, useInspection } from "../xy/use-inspection";

/** English defaults. Override per instance with `labels`, or app-wide with `LocaleProvider`. */
export const barChartMessages = {
  label: "Bar chart",
  inspect: "{label}: inspect categories",
};

const number = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const NONE = [];

export function useBarChartModel({
  series,
  categories,
  layout = "grouped",
  orientation = "vertical",
  sort = "none",
  max,
  activeId,
  defaultActiveId,
  onActiveChange,
  hiddenSeries,
  defaultHiddenSeries = NONE,
  onHiddenSeriesChange,
  formatValue = (value) => number.format(value),
  formatTick = (value) => compact.format(value),
  label,
  labels
}) {
  const t = useMessages("barChart", barChartMessages, labels);
  const xy = useMessages("xyChart", xyChartMessages, labels);
  const data = useMemo(
    () => normalizeXY(series, categories, { nonnegative: true }),
    [series, categories]
  );
  const [hidden, setHidden] = useControllable(hiddenSeries, defaultHiddenSeries, onHiddenSeriesChange);
  const visibleRows = data.rows.filter((row) => !hidden.includes(row.id));
  const [hovered, setHovered] = useState(null);
  const highlight = visibleRows.some((row) => row.id === hovered) ? hovered : null;
  const totals = data.categories.map((_, i) =>
    visibleRows.reduce((sum, row) => sum + (row.values[i] ?? 0), 0));
  // Visual order. Ties keep their given order so equal bars never swap places.
  const order = data.categories.map((_, i) => i);
  if (sort !== "none")
    order.sort(
      (a, b) => (sort === "ascending" ? totals[a] - totals[b] : totals[b] - totals[a]) || a - b
    );
  const domain = niceDomain(layout === "stacked"
    ? totals
    : visibleRows.flatMap((row) => row.values.filter(value => value !== null)), { includeZero: true, fixed: max !== undefined && max > 0 ? [0, max] : undefined });
  const inspection = useInspection({
    ids: data.categories,
    activeId,
    defaultActiveId,
    onActiveChange,
  });
  return {
    ...data,
    ...inspection,
    visibleRows,
    totals,
    order,
    hidden,
    toggle: (id) =>
      setHidden(hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id]),
    highlight,
    setHovered,
    domain,
    layout,
    orientation,
    formatValue,
    formatTick,
    label: label ?? t("label"),
    t,
    xy,
    reduce: useReducedMotion() ?? false,
    canHover: useHoverCapable(),
  };
}

export const BarChartContext = createContext(null);

export function useBarChart() {
  const context = useContext(BarChartContext);
  if (!context) throw new Error("Bar chart parts must be rendered inside BarChart.");
  return context;
}
