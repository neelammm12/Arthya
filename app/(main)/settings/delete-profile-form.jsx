"use client";

import { useActionState, useState } from "react";
import { motion } from "motion/react";
import { Trash2 } from "lucide-react";
import { deleteProfile } from "@/actions/auth";
import { Field, inputClass } from "@/components/app-ui";

export function DeleteProfileForm() {
  const [state, action, pending] = useActionState(deleteProfile, null);
  const [open, setOpen] = useState(false);
  const showForm = open || Boolean(state?.error);

  return (
    <div>
      {showForm ? (
        <motion.form action={action} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="grid max-w-sm gap-3">
          <Field label="Enter your password to confirm">
            <input name="password" type="password" required maxLength={128} autoComplete="current-password" className={inputClass} />
          </Field>
          {state?.error && (
            <motion.p key={state.error} role="alert" animate={{ x: [0, -8, 8, -5, 5, 0] }} transition={{ duration: 0.4 }} className="text-sm text-destructive">{state.error}</motion.p>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setOpen(false)} className="btn-quiet h-10">Cancel</button>
            <button type="submit" disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-full bg-destructive px-4 text-sm font-semibold text-destructive-foreground disabled:opacity-60">
              <Trash2 className="size-4" aria-hidden="true" /> {pending ? "Deleting…" : "Delete permanently"}
            </button>
          </div>
        </motion.form>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-full border border-destructive/40 px-4 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10">
          <Trash2 className="size-4" aria-hidden="true" /> Delete my profile
        </button>
      )}
      <p className="mt-3 text-xs text-muted-foreground">CSV files you downloaded and any backups stay where you saved them.</p>
    </div>
  );
}
