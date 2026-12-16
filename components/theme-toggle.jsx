"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Monitor, Moon, Sun } from "lucide-react";
import { ThemeProvider, useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const modes = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

export function AppTheme({ children }) {
  return (
    <ThemeProvider attribute="class" storageKey="arthya-theme" defaultTheme="system" disableTransitionOnChange>
      {children}
    </ThemeProvider>
  );
}

export function ThemeToggle({ className }) {
  const { theme, resolvedTheme, systemTheme, setTheme } = useTheme();
  const trigger = useRef(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ActiveIcon = (mounted && modes.find(({ value }) => value === theme)?.Icon) || Monitor;

  function changeTheme(next) {
    const nextAppearance = next === "system" ? systemTheme : next;
    const root = document.documentElement;
    if (
      !document.startViewTransition || root.hasAttribute("data-theme-reveal")
      || window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || nextAppearance === resolvedTheme || !trigger.current
    ) {
      setTheme(next);
      return;
    }

    // The circular reveal adapts beUI's MIT-licensed Theme Toggle.
    const { left, top, width, height } = trigger.current.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--theme-reveal-origin", `${x}px ${y}px`);
    root.style.setProperty("--theme-reveal-radius", `${Math.ceil(radius)}px`);
    root.setAttribute("data-theme-reveal", "");
    const transition = document.startViewTransition(() => flushSync(() => setTheme(next)));
    transition.finished.catch(() => {}).finally(() => {
      root.removeAttribute("data-theme-reveal");
      root.style.removeProperty("--theme-reveal-origin");
      root.style.removeProperty("--theme-reveal-radius");
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button ref={trigger} type="button" variant="outline" size="icon" aria-label="Appearance" className={className}>
          <ActiveIcon aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup value={mounted ? theme : undefined} onValueChange={changeTheme}>
          {modes.map(({ value, label, Icon }) => (
            <DropdownMenuRadioItem key={value} value={value} className="gap-2">
              <Icon className="size-4" aria-hidden="true" /> {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
