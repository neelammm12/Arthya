"use client";

import { createContext, useContext, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedNumber } from "@/components/motion/animated-number";

const PrivacyContext = createContext({ hidden: false, toggle: () => {} });
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const signedCurrency = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", signDisplay: "exceptZero",
});

export function PrivacyProvider({ children, initialHidden = false }) {
  const [hidden, setHidden] = useState(initialHidden);

  function toggle() {
    const next = !hidden;
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `arthya-hide-amounts=${Number(next)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    setHidden(next);
  }

  return (
    <PrivacyContext.Provider value={{ hidden, toggle }}>
      {children}
    </PrivacyContext.Provider>
  );
}

export function usePrivacy() {
  return useContext(PrivacyContext);
}

export function PrivacyToggle({ className }) {
  const { hidden, toggle } = usePrivacy();
  const Icon = hidden ? EyeOff : Eye;
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggle}
      aria-label="Hide amounts"
      aria-pressed={hidden}
      title={hidden ? "Show amounts" : "Hide amounts"}
      className={className}
    >
      <Icon aria-hidden="true" />
    </Button>
  );
}

export function Money({ amount, sign = false, className }) {
  const { hidden } = usePrivacy();
  return (
    <span className={className} aria-label={hidden ? "Amount hidden" : undefined}>
      {hidden ? "••••" : (sign ? signedCurrency : currency).format(amount)}
    </span>
  );
}

export function AnimatedMoney({ amount, className }) {
  const { hidden } = usePrivacy();
  if (hidden) return <span className={className} aria-label="Amount hidden">••••</span>;
  return <AnimatedNumber value={Number(amount) || 0} format={(value) => currency.format(value)} className={className} />;
}
