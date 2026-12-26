# ferry-ui

Open-source, agentic-dev-ready UI component library and `shadcn` GitHub Registry for the **passenger ferry industry** (online booking, Counter POS ticketing, ferry terminal gates, and travel agent portals).

Built on `shadcn/ui` (`--base ui-sdk`), Tailwind CSS v4, and a framework-agnostic `@ferry-ui/core` layer shared across React 19 and Vue 3.5+ applications.

## Live Demo & Registry

- **Interactive Showcase:** [https://anan474.github.io/ferry-ui/](https://anan474.github.io/ferry-ui/)
- **Registry Manifest:** [https://anan474.github.io/ferry-ui/r/registry.json](https://anan474.github.io/ferry-ui/r/registry.json)
- **LLM Guide (`llms.txt`):** [https://anan474.github.io/ferry-ui/llms.txt](https://anan474.github.io/ferry-ui/llms.txt)

Deployed automatically to GitHub Pages via [.github/workflows/pages.yml](./.github/workflows/pages.yml) on pushes to `master`.

## System Overview

`ferry-ui` is structured as a pnpm + Turborepo monorepo with a strict dependency direction:

```text
packages/core (@ferry-ui/core)
  └── packages/ui (@workspace/ui)
        └── apps/web (interactive showcase & /r/*.json registry host)
scripts/postbuild-registry.mjs  ──> rewrites & validates apps/web/public/r/*.json
```

## Subdirectories & System Boundaries

- [apps](./apps/README.md): Runnable web showcase application (`apps/web`).
- [packages](./packages/README.md): Shared `@ferry-ui/core` (framework-agnostic domain schemas/utils/fixtures/tokens) and `@workspace/ui` (`ui-sdk` primitives, ferry domain components, composite blocks, and layouts).
- [scripts](./scripts/README.md): Registry post-build import rewriter and validation guard (`postbuild-registry.mjs`).
- [ROADMAP.md](./ROADMAP.md): Shipped milestones, 35-item registry status, and open follow-ups.
- [docs/designs/](./docs/designs/README.md): Approved EGM design specifications.

## Global Invariants

- `@ferry-ui/core` remains framework-agnostic (zero React/Vue/DOM imports).
- All published registry JSON items under `apps/web/public/r/*.json` must contain zero internal `@workspace/` or `@ferry-ui/` imports after `pnpm registry:build`.
- Supervisory/destructive override actions in ferry components carry `data-agent-confirm` attributes for safe agentic execution.

## Global Side Effects

- `pnpm registry:build` generates and overwrites static JSON artifacts in `apps/web/public/r/*.json`.
- `pnpm build` compiles TypeScript and outputs Vite production bundles into `apps/web/dist/`.

## Monorepo Structure

```text
ferry-ui/
├── registry.json               # Root shadcn GitHub Registry manifest
├── packages/
│   ├── core/                   # Framework-agnostic tokens, TS schemas, MRZ/expiry utils & fixtures
│   └── ui/                     # shadcn (--base ui-sdk) primitives, ferry domain components & rules
├── apps/
│   └── web/                    # Interactive showcase workbench, /llms.txt & built /r/*.json registry
└── scripts/                    # Registry post-build import rewriting & assertions
```

## Quick Start & System Verification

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
