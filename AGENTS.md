# Working rules for coding agents

## Brand
- Product name: **Arthya** (lowercase wordmark "arthya"). Name, tagline and description live in `lib/site.js`; import them, never hard-code.

## Palette: Paper & Ember
- Tokens live in `app/globals.css` (light `:root`, dark `.dark`). Use tokens (`bg-card`, `text-muted-foreground`, `text-income`, `bg-primary`, `chart-1..6`), not raw colors.
- Banned everywhere (UI, charts, SVGs, focus rings, category colors): green, emerald, lime, teal, cyan, sky, blue, indigo, violet, purple, slate, gray, zinc, and any color with saturation >= 10% and hue between 75 and 285 degrees.
- Third-party components ship blue/purple defaults: override them.
- Income is `text-income` with "+"; spending is plain text with a minus sign. Never green/red.
- `npm run check:palette` must pass (it runs inside `npm run lint`).

## Components
- Prefer free registry components over hand-rolled look-alikes: beUI (`npx shadcn@latest add @beui/<name>`, list with `npx shadcn@latest search @beui`), libraries.dev packages (`border-beam`, `thinking-orbs`, `metal-fx`), transitions.dev patterns rebuilt with `motion`.
- Restyle every installed component with the tokens; record its source and license in `THIRD_PARTY_NOTICES.md`.

## Motion
- `motion/react` only. Animate transform/opacity/filter. Ease `cubic-bezier(.22,1,.36,1)`, spring stiffness 380 / damping 30.
- Respect `prefers-reduced-motion`.

## Quality gates
- `npm run lint` and `npm run build` pass. Check 390px and 1440px widths in light and dark.
- Keep `lib/db.js`, `lib/auth.js`, `lib/ledger.js`, `actions/*` working; no paid services or API keys.
