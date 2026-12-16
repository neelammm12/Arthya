"use client";

import { motion } from "motion/react";
import { NumberTicker } from "@/components/motion/number-ticker";
import { Sparkline } from "@/components/charts/sparkline";

const ease = [0.22, 1, 0.36, 1];
const trend = [18.2, 18.9, 18.4, 19.6, 20.1, 19.8, 21.4, 22, 21.7, 23.1, 23.8, 24.86];
const notes = ["Rent paid · −$1,450", "Budget 68% used", "Salary · +$4,200"];

export function AuthShowcase() {
  return (
    <aside aria-hidden="true" className="relative isolate m-3 hidden items-center justify-center overflow-hidden rounded-[2rem] bg-ink text-paper lg:flex">
      <div className="absolute -right-24 -top-24 -z-10 size-[28rem] rounded-full bg-primary/40 blur-[120px]" />
      <div className="absolute -bottom-32 -left-20 -z-10 size-[22rem] rounded-full bg-chart-2/25 blur-[110px]" />
      <div className="grain absolute inset-0 -z-10 opacity-[0.08] mix-blend-screen" />
      <div className="w-full max-w-md px-8">
        <motion.h2 initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }} className="font-display text-5xl font-semibold leading-[0.95] tracking-[-0.05em]">
          Your ledger<br />stays <span className="text-primary">here.</span>
        </motion.h2>
        <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease }} className="mt-4 max-w-sm text-paper/65">
          Entries live in a SQLite file on the computer running the app. Export a copy whenever you like.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2, ease }} className="mt-10 rounded-3xl border border-paper/10 bg-paper/[0.06] p-5 backdrop-blur">
          <p className="text-xs text-paper/60">Total balance</p>
          <NumberTicker value={24860.42} decimals={2} prefix="$" locale="en-US" className="mt-1 font-display text-4xl font-semibold tabular" />
          <div className="mt-3 text-primary"><Sparkline data={trend} variant="area" height={64} strokeWidth={2} label="Balance trend" /></div>
        </motion.div>
        <div className="mt-4 flex flex-wrap gap-2">
          {notes.map((note, index) => (
            <motion.span key={note} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + index * 0.08, ease }} className="rounded-full border border-paper/10 bg-paper/[0.06] px-3 py-1.5 text-xs">
              {note}
            </motion.span>
          ))}
        </div>
      </div>
    </aside>
  );
}
