# passenger

## Overview
Domain UI components for passenger categorization, ICAO TD3 passport MRZ capture, two-tier passport validity alerts, and travel clearance / visa exemption overrides.

## Interface
- `PassengerCategoryToggle`, `PassengerCategoryToggleProps`: `ToggleGroup` selector for `adult`, `child`, `infant`, optional `foc` (default `true`), and optional `senior` (default `false`) [`passenger-category-toggle.tsx:PassengerCategoryToggle`].
- `PassportExpiryAlert`, `PassportExpiryAlertProps`, `PassportExpiryAlertLabels`: Two-tier validity alert rendering `expired`, `strict_floor`, `advisory_ntl`, `repatriation_exempt`, or `incomplete` states [`passport-expiry-alert.tsx:PassportExpiryAlert`].
- `PassportMrzInput`, `PassportMrzInputProps`: Controlled MRZ textarea with live `parseMrzTD3` summary and optional embedded `PassportExpiryAlert` [`passport-mrz-input.tsx:PassportMrzInput`].
- `TravelClearancePanel`, `TravelClearancePanelProps`, `TravelClearancePanelLabels`: VoA/e-VoA advisory acknowledgment and supervisor visa exemption override panel [`travel-clearance-panel.tsx:TravelClearancePanel`].

## Invariants
- `PassportExpiryAlert` returns `null` when `check.tier === "valid"` [`passport-expiry-alert.tsx:PassportExpiryAlert`].
- Supervisor override buttons carry `data-agent-confirm` attributes in both `PassportExpiryAlert` and `TravelClearancePanel` for safe agentic execution.
- `TravelClearancePanel` returns `null` when `clearance.type === "none"`, and disables override approval until both `docType` and non-empty `referenceNo` are provided [`travel-clearance-panel.tsx:TravelClearancePanel`].
- `PassportMrzInput` embeds `PassportExpiryAlert` only when `parsed?.valid && parsed.documentExpiry && travelDate` [`passport-mrz-input.tsx:PassportMrzInput`].

## Side Effects
- `PassportMrzInput` runs a `React.useEffect` invoking `onParsed(parsed)` whenever the parsed result changes [`passport-mrz-input.tsx:PassportMrzInput`].

## Verification
- Run: `pnpm test`
