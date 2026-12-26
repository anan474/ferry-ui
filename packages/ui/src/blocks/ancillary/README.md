# ancillary

## Overview
Composite form blocks for ancillary maritime operations such as vessel bunker fuel delivery metering.

## Interface
- `BunkerMeterForm`, `BunkerMeterFormProps`: Flow-meter start/end reading form supporting `MGO`, `HSD`, `VLSFO`, and `LNG` grades with live net volume and total amount calculation [`bunker-meter-form.tsx:BunkerMeterForm`].

## Invariants
- Rejects negative meter readings and requires `meterEnd > meterStart` [`bunker-meter-form.tsx:meterError`].
- Submission is enabled only when `!disabled && !meterError` and `vesselName`, `supplierName`, `deliveryNoteNo`, and `unitRate.amount > 0` are all populated [`bunker-meter-form.tsx:canSubmit`].

## Side Effects
- None beyond invoking `onSubmit(draft, { netVolume, totalAmount })`.

## Verification
- Run: `pnpm test`
