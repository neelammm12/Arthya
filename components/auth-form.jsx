"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { signIn, signUp } from "@/actions/auth";
import { Field, inputClass } from "@/components/app-ui";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1];

export default function AuthForm({ isSignUp = false }) {
  const [state, action, pending] = useActionState(isSignUp ? signUp : signIn, null);
  const [username, setUsername] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease }}>
      <h1 className="font-display text-4xl font-semibold leading-none tracking-[-0.045em]">{isSignUp ? "Create your workspace" : "Welcome back"}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{isSignUp ? "A local profile. No email, no bank login." : `Sign in to your ${site.name} workspace.`}</p>
      <form action={action} className="mt-8 grid gap-4" aria-busy={pending}>
        <Field label="Username" hint={isSignUp ? "3–32 characters: letters, numbers, periods, underscores or hyphens." : undefined}>
          <input
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            minLength={isSignUp ? 3 : undefined}
            maxLength={32}
            pattern={isSignUp ? "[A-Za-z0-9._\\-]{3,32}" : undefined}
            className={cn(inputClass, "h-12")}
            required
          />
        </Field>
        <Field label="Password" hint={isSignUp ? "Use 12–128 characters." : undefined}>
          <span className="relative">
            <input
              name="password"
              type={passwordVisible ? "text" : "password"}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              autoCapitalize="none"
              spellCheck={false}
              minLength={isSignUp ? 12 : undefined}
              maxLength={128}
              className={cn(inputClass, "h-12 pr-12")}
              required
            />
            <button
              type="button"
              className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground"
              aria-label={passwordVisible ? "Hide password" : "Show password"}
              aria-pressed={passwordVisible}
              onClick={() => setPasswordVisible((visible) => !visible)}
            >
              {passwordVisible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
            </button>
          </span>
        </Field>
        {state?.error && (
          <motion.p key={state.error} role="alert" animate={{ x: [0, -8, 8, -5, 5, 0] }} transition={{ duration: 0.4 }} className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
            {state.error}
          </motion.p>
        )}
        <button type="submit" disabled={pending} className="btn-ember mt-1 h-12 w-full text-[0.95rem] disabled:opacity-70">
          {pending ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}
          {pending ? (isSignUp ? "Creating workspace…" : "Signing in…") : (isSignUp ? "Create workspace" : "Sign in")}
          {!pending && <ArrowRight className="size-4" aria-hidden="true" />}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted-foreground">
        {isSignUp ? "Already have a profile?" : `New to ${site.name}?`}{" "}
        <Link className="font-semibold text-income underline-offset-4 hover:underline" href={isSignUp ? "/sign-in" : "/sign-up"}>
          {isSignUp ? "Sign in" : "Create a workspace"}
        </Link>
      </p>
    </motion.div>
  );
}
