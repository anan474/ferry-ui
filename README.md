# ferry-ui

Open-source, agentic-dev-ready UI component library and `shadcn` GitHub Registry for the **passenger ferry industry** (online booking, Counter POS ticketing, ferry terminal gates, and travel agent portals).

Built on `shadcn/ui` (`--base ui-sdk`), Tailwind CSS v4, and a framework-agnostic `@ferry-ui/core` layer shared across React 19 and Vue 3.5+ applications.

## Monorepo Structure

```text
ferry-ui/
├── registry.json               # Root shadcn GitHub Registry manifest
├── packages/
│   ├── core/                   # Framework-agnostic tokens, TS schemas, MRZ/expiry utils & fixtures
│   └── ui/                     # shadcn (--base ui-sdk) primitives, ferry domain components & rules
└── apps/
    └── web/                    # Interactive showcase workbench, /llms.txt & built /r/*.json registry
```

## Quick Start

```bash
pnpm install
pnpm run dev                 # Start interactive showcase (Vite)
pnpm run typecheck           # Typecheck all packages
pnpm run lint                # Lint all packages
pnpm run test                # Run core unit + UI SDK agent tests
pnpm run registry:validate   # Validate root registry.json
pnpm run registry:build      # Build static /r/*.json into apps/web/public/r
```

## Installing Components in External Apps

Configure `ferry-ui` via GitHub Registry or install items directly with `shadcn`:

```bash
pnpm dlx shadcn@latest add anan474/ferry-ui/ferry-tokens
pnpm dlx shadcn@latest add anan474/ferry-ui/port-selector
pnpm dlx shadcn@latest add anan474/ferry-ui/voyage-card
pnpm dlx shadcn@latest add anan474/ferry-ui/passport-mrz-input
pnpm dlx shadcn@latest add anan474/ferry-ui/fare-tax-breakdown
pnpm dlx shadcn@latest add anan474/ferry-ui/boarding-pass-80mm
pnpm dlx shadcn@latest add anan474/ferry-ui/gate-scan-hud
pnpm dlx shadcn@latest add anan474/ferry-ui/ferry-agent-rules
```
