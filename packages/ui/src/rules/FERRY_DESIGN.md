# Ferry UI Design Rules

Installable project guidelines for passenger ferry ticketing, online reservation, terminal gate, and travel agent applications built on `shadcn/ui` + `@ui-sdk/*`.

## 1. Semantic Maritime Tokens Only

- Never hardcode raw color utilities (`bg-green-500`, `text-amber-600`) for voyage states, seat availability, or gate scan verdicts.
- Always reference maritime semantic tokens from `@ferry-ui/core/tokens/ferry.css`:
  - Voyage statuses: `--status-scheduled`, `--status-boarding`, `--status-final-call`, `--status-delayed`, `--status-departed`, `--status-cancelled` (and `*-subtle` pairs).
  - Deck seats: `--seat-available`, `--seat-selected`, `--seat-occupied`, `--seat-blocked`.
  - Terminal gate verdicts: `--scan-valid`, `--scan-duplicate`, `--scan-invalid`.
- Support outdoor high-contrast glare mode via `[data-contrast="high"]` on a page or terminal shell container.

## 2. Density Modes by Operational Persona

Apply `data-density="compact" | "default" | "touch"` or pass the `density` prop instead of duplicating components:

- `compact`: Counter POS workstations and B2B travel agent desks (keyboard-first, Tab/Enter, sub-20s check-in).
- `default`: Consumer online booking flows (desktop & mobile web).
- `touch`: Terminal kiosks and gangway tablets (48px+ targets, solid high-contrast badges).

## 3. Cross-Border Maritime Invariants

- **Ports:** Always identify ports using official **UN/LOCODE** (`IDBTH`, `MYPTH`, `SGXHF`) and format departure/arrival times in each port's own IANA timezone.
- **Currency:** Never hardcode currency symbols or assumptions. Use `Money` (`{ amount, currency }`) and `Intl.NumberFormat`.
- **Passport Validity:** Cross-border passenger ferry routes enforce a 6-month minimum passport validity check (`checkPassportExpiry`). Hard-block clearance when `< 6 months` unless a supervisor explicitly triggers an auditable override.
- **Thermal Printing:** Isolate 80mm thermal boarding passes with `.ferry-ticket-80mm` in monochrome-safe CSS so browser print previews match POS thermal paper output.

## 4. Agentic Runtime Readiness (`@ui-sdk/*`)

- Keep `@layer ui-sdk;` as line 1 of the global stylesheet (above `@import "tailwindcss";`).
- Use UI SDK primitives (`Button`, `Input`, `Textarea`, `Combobox`, `Select`, `Tabs`, `ToggleGroup`) with visible labels or `aria-label` so `createAgent().snapshot()` can discover and operate every control.
- Gate irreversible or supervisory actions (gate overrides, sub-6-month passport overrides, payment settlement) with `data-agent-confirm`.
