# manifest

## Overview
Dialog blocks for selecting voyages and printing IMO passenger manifests.

## Interface
- `PrintManifestDialog`, `PrintManifestDialogProps`: Modal dialog embedding `TripSelectorBar` with `Pre-Boarded`, `Pre-Boarded (All)`, and `Boarded Manifest` print actions [`print-manifest-dialog.tsx:PrintManifestDialog`].

## Invariants
- All three print action buttons are disabled when `selectedVoyageId.trim()` is empty [`print-manifest-dialog.tsx:hasVoyage`].

## Side Effects
- None beyond invoking `onPrintPreBoarded`, `onPrintPreBoardedAll`, or `onPrintBoarded` with `selectedVoyageId`.

## Verification
- Run: `pnpm test`
