# terminal

## Overview
Terminal gate scanning HUD and turnstile synchronization / overbooking alert banners.

## Interface
- `GateScanHud`, `GateScanHudProps`: High-contrast autogate verdict display for `valid`, `duplicate`, `wrong_sailing`, `expired`, and `invalid` scans with optional supervisor override and next-scan actions [`gate-scan-hud.tsx:GateScanHud`].
- `SyncHealthBanner`, `SyncHealthBannerProps`: Renders destructive overbooking warning and pending turnstile sync banner with a `Resend all` action [`sync-health-banner.tsx:SyncHealthBanner`].

## Invariants
- `GateScanHud` renders the verdict banner with `role="status"` and `aria-live="assertive"` for immediate screen-reader announcement [`gate-scan-hud.tsx:GateScanHud`].
- The gate override button carries a `data-agent-confirm` guard and is shown only when `result.canOverride && onSupervisorOverride` [`gate-scan-hud.tsx:GateScanHud`].
- `SyncHealthBanner` returns `null` when both `overbookedExcess <= 0` and `unsyncedCount <= 0` [`sync-health-banner.tsx:SyncHealthBanner`].

## Side Effects
- None beyond invoking controlled callbacks (`onSupervisorOverride`, `onNextScan`, `onResendAll`).

## Verification
- Run: `pnpm test`
