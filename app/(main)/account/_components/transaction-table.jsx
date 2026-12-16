"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDownLeft, ArrowUpRight, ChevronLeft, ChevronRight, Pencil, Receipt, Repeat, Search, SlidersHorizontal, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { bulkDeleteTransactions } from "@/actions/account";
import { Money, usePrivacy } from "@/components/privacy-mode";
import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs";
import { EmptyState, inputClass } from "@/components/app-ui";
import { defaultCategories } from "@/data/categories";
import { cn } from "@/lib/utils";

const perPage = 12;
const ease = [0.22, 1, 0.36, 1];
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const categories = new Map(defaultCategories.map((category) => [category.id, category]));
const selectClass = "h-10 rounded-xl border bg-background px-3 text-sm outline-none transition-[border-color,box-shadow] focus:border-primary focus:ring-4 focus:ring-primary/15";
const rowGrid = "grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-3 xl:grid-cols-[1.5rem_minmax(0,1fr)_7.5rem_9rem_8rem_2rem]";
const sorters = {
  newest: (a, b) => b.dateKey.localeCompare(a.dateKey),
  oldest: (a, b) => a.dateKey.localeCompare(b.dateKey),
  highest: (a, b) => Number(b.amount) - Number(a.amount),
  lowest: (a, b) => Number(a.amount) - Number(b.amount),
  category: (a, b) => a.categoryName.localeCompare(b.categoryName),
};

export function TransactionTable({ transactions, accounts = [] }) {
  const confirmDialog = useRef(null);
  const { hidden } = usePrivacy();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [accountId, setAccountId] = useState("");
  const [recurring, setRecurring] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [pending, startTransition] = useTransition();

  const accountNames = new Map(accounts.map(({ id, name }) => [id, name]));
  const query = search.trim().toLowerCase();
  const activeSort = hidden && ["highest", "lowest"].includes(sort) ? "newest" : sort;
  const filtered = transactions.map((entry) => {
    const category = categories.get(entry.category);
    return {
      ...entry,
      dateKey: entry.dateKey || new Date(entry.date).toISOString().slice(0, 10),
      accountName: accountNames.get(entry.accountId) || "",
      categoryName: category?.name || entry.category,
      color: category?.color || "#8c8279",
    };
  }).filter((entry) => (
    (!query || [entry.description, entry.categoryName, entry.accountName].some((value) => value?.toLowerCase().includes(query))) &&
    (!type || type === entry.type) &&
    (!accountId || accountId === entry.accountId) &&
    (!recurring || (recurring === "recurring") === Boolean(entry.isRecurring))
  )).sort(sorters[activeSort]);

  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const activePage = Math.min(page, pages);
  const start = (activePage - 1) * perPage;
  const rows = filtered.slice(start, start + perPage);
  const selectedRows = rows.filter(({ id }) => selected.includes(id)).map(({ id }) => id);
  const allSelected = rows.length > 0 && rows.length === selectedRows.length;
  const extraFilters = [accountId, recurring, activeSort !== "newest"].filter(Boolean).length;
  const filterActive = Boolean(query || type || extraFilters);

  function changeFilter(setter, value) {
    setter(value);
    setPage(1);
    setSelected([]);
  }
  function resetFilters() {
    setSearch("");
    setType("");
    setAccountId("");
    setRecurring("");
    setSort("newest");
    setPage(1);
    setSelected([]);
  }
  function goToPage(next) {
    setPage(next);
    setSelected([]);
  }
  function toggleSelected(id) {
    setSelected((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]));
  }
  function deleteSelected(event) {
    event.preventDefault();
    startTransition(async () => {
      try {
        const result = await bulkDeleteTransactions(selectedRows);
        if (!result.success) throw new Error(result.error);
        toast.success(selectedRows.length === 1 ? "Transaction deleted." : "Transactions deleted.");
        confirmDialog.current?.close();
        setSelected([]);
      } catch (error) {
        toast.error(error.message || "Could not delete the selected transactions.");
      }
    });
  }

  return (
    <div className="grid min-w-0 gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-[13rem] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <span className="sr-only">Search transactions</span>
          <input type="search" value={search} onChange={(event) => changeFilter(setSearch, event.target.value)} placeholder="Search description, category or account" className={cn(inputClass, "pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden")} />
          <AnimatePresence>
            {search && (
              <motion.button
                type="button"
                aria-label="Clear search"
                onClick={() => changeFilter(setSearch, "")}
                initial={{ opacity: 0, scale: 0.6, filter: "blur(4px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.6, filter: "blur(4px)" }}
                className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </motion.button>
            )}
          </AnimatePresence>
        </label>
        <Tabs value={type || "ALL"} onValueChange={(value) => changeFilter(setType, value === "ALL" ? "" : value)} variant="segment">
          <TabsList aria-label="Transaction type">
            <TabsTrigger value="ALL">All</TabsTrigger>
            <TabsTrigger value="INCOME">Income</TabsTrigger>
            <TabsTrigger value="EXPENSE">Spending</TabsTrigger>
          </TabsList>
        </Tabs>
        <button type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)} className={cn("btn-quiet h-11", filtersOpen && "border-primary")}>
          <SlidersHorizontal className="size-4" aria-hidden="true" /> Filters
          {extraFilters > 0 && <span className="grid size-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground">{extraFilters}</span>}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {filtersOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28, ease }} className="overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border bg-muted/40 p-2">
              {accounts.length > 1 && (
                <select aria-label="Account" value={accountId} onChange={(event) => changeFilter(setAccountId, event.target.value)} className={selectClass}>
                  <option value="">All accounts</option>
                  {accounts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              )}
              <select aria-label="Recurrence" value={recurring} onChange={(event) => changeFilter(setRecurring, event.target.value)} className={selectClass}>
                <option value="">Any recurrence</option>
                <option value="recurring">Recurring</option>
                <option value="one-time">One-time</option>
              </select>
              <select aria-label="Sort transactions" value={activeSort} onChange={(event) => changeFilter(setSort, event.target.value)} className={selectClass}>
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                {!hidden && <option value="highest">Highest amount</option>}
                {!hidden && <option value="lowest">Lowest amount</option>}
                <option value="category">Category</option>
              </select>
              {filterActive && <button type="button" onClick={resetFilters} className="px-2 text-sm font-medium text-income">Clear all</button>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {filtered.length === 0 ? (
        <EmptyState icon={Receipt} title={filterActive ? "No matches" : "No transactions yet"}>
          {filterActive ? "Try another search or clear the filters." : "Add your first entry to start the ledger."}
        </EmptyState>
      ) : (
        <div className="overflow-hidden rounded-2xl border">
          <div className={cn(rowGrid, "hidden border-b bg-muted/50 px-4 py-2.5 text-xs font-medium text-muted-foreground xl:grid")}>
            <input type="checkbox" aria-label="Select all transactions on this page" checked={allSelected} onChange={() => setSelected(allSelected ? [] : rows.map(({ id }) => id))} className="size-4 accent-primary" />
            <span>Transaction</span>
            <span>Date</span>
            <span>Category</span>
            <span className="text-right">Amount</span>
            <span className="sr-only">Edit</span>
          </div>
          <ul className="divide-y">
            {rows.map((entry, index) => {
              const income = entry.type === "INCOME";
              const Icon = income ? ArrowDownLeft : ArrowUpRight;
              const isSelected = selected.includes(entry.id);
              const label = entry.description || entry.categoryName;
              return (
                <motion.li
                  key={entry.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(index, 10) * 0.02, ease }}
                  className={cn(rowGrid, "px-3 py-3 transition-colors hover:bg-muted/50 xl:px-4", isSelected && "bg-accent/70 hover:bg-accent/70")}
                >
                  <input type="checkbox" checked={isSelected} onChange={() => toggleSelected(entry.id)} aria-label={`Select ${label}`} className="size-4 accent-primary" />
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `${entry.color}22`, color: entry.color }}>
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <Link href={`/transaction/create?edit=${entry.id}`} className="block truncate text-sm font-medium hover:underline">{label}</Link>
                      <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted-foreground">
                        <time dateTime={entry.dateKey} className="xl:hidden">{dayFormat.format(new Date(entry.dateKey))}</time>
                        <span className="xl:hidden">· {entry.categoryName}</span>
                        {entry.accountName && <span className="truncate">{entry.accountName}</span>}
                        {entry.isRecurring && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-muted px-1.5 py-0.5 capitalize">
                            <Repeat className="size-3" aria-hidden="true" /> {entry.recurringInterval?.toLowerCase() || "recurring"}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                  <time dateTime={entry.dateKey} className="hidden text-sm text-muted-foreground xl:block">{dayFormat.format(new Date(entry.dateKey))}</time>
                  <span className="hidden truncate text-sm text-muted-foreground xl:block">{entry.categoryName}</span>
                  <Money amount={income ? entry.amount : -entry.amount} sign className={cn("text-right font-mono text-sm tabular", income && "text-income")} />
                  <Link href={`/transaction/create?edit=${entry.id}`} aria-label={`Edit ${label}`} className="hidden size-8 place-items-center justify-self-end rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground xl:grid">
                    <Pencil className="size-3.5" aria-hidden="true" />
                  </Link>
                </motion.li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3">
            <p className="text-xs text-muted-foreground" aria-live="polite">{start + 1}–{Math.min(start + perPage, filtered.length)} of {filtered.length}</p>
            {pages > 1 && (
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Previous page" onClick={() => goToPage(activePage - 1)} disabled={activePage <= 1} className="grid size-9 place-items-center rounded-full border transition-colors hover:bg-muted disabled:opacity-40"><ChevronLeft className="size-4" aria-hidden="true" /></button>
                <span className="text-xs text-muted-foreground tabular">{activePage} / {pages}</span>
                <button type="button" aria-label="Next page" onClick={() => goToPage(activePage + 1)} disabled={activePage >= pages} className="grid size-9 place-items-center rounded-full border transition-colors hover:bg-muted disabled:opacity-40"><ChevronRight className="size-4" aria-hidden="true" /></button>
              </div>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>
        {selectedRows.length > 0 && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
            className="fixed inset-x-0 bottom-24 z-40 mx-auto flex w-fit items-center gap-1.5 rounded-full border bg-card/95 p-1.5 pl-4 shadow-float backdrop-blur-xl lg:bottom-8 lg:pl-5"
          >
            <span className="text-sm font-medium tabular" aria-live="polite">{selectedRows.length} selected</span>
            <button type="button" onClick={() => setSelected([])} className="h-9 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">Clear</button>
            <button type="button" onClick={() => confirmDialog.current?.showModal()} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-destructive px-4 text-sm font-semibold text-destructive-foreground">
              <Trash2 className="size-4" aria-hidden="true" /> Delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <dialog ref={confirmDialog} aria-labelledby="delete-heading" className="m-auto w-[min(92vw,26rem)] rounded-3xl border bg-card p-6 text-foreground shadow-float backdrop:bg-black/50 backdrop:backdrop-blur-sm">
        <form onSubmit={deleteSelected} className="grid gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-destructive/10 text-destructive"><Trash2 className="size-5" aria-hidden="true" /></span>
          <h3 id="delete-heading" className="font-display text-2xl font-semibold tracking-tight">Delete {selectedRows.length === 1 ? "this transaction" : `${selectedRows.length} transactions`}?</h3>
          <p className="text-sm text-muted-foreground">Account balances are recalculated. This can’t be undone.</p>
          <div className="mt-2 flex justify-end gap-2">
            <button type="button" onClick={() => confirmDialog.current?.close()} disabled={pending} className="btn-quiet h-10">Cancel</button>
            <button type="submit" disabled={pending || selectedRows.length === 0} className="inline-flex h-10 items-center rounded-full bg-destructive px-4 text-sm font-semibold text-destructive-foreground disabled:opacity-50">{pending ? "Deleting…" : "Delete"}</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
