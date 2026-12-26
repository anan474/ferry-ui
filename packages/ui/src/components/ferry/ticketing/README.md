# ticketing

## Overview
Itemized fare breakdowns and monochrome-safe thermal print artifacts (80mm boarding pass, 80mm fiscal payment receipt, and 58mm/80mm baggage tag) with deterministic QR previews.

## Interface
- `FareTaxBreakdown`, `FareTaxBreakdownProps`: Itemized card for base fare, seaport taxes, insurance, return tax escrow, and optional `collectedAtCounter` summary [`fare-tax-breakdown.tsx:FareTaxBreakdown`].
- `BoardingPass80mm`, `BoardingPass80mmProps`: 80mm thermal boarding pass (`ferry-ticket-80mm`) with port-local departure time and `buildQrMatrix` SVG [`boarding-pass-80mm.tsx:BoardingPass80mm`].
- `ThermalReceipt80mm`, `ThermalReceipt80mmProps`: 80mm fiscal payment receipt with tender splits, optional e-invoice QR, and `COPY`/`REPRINT`/`VOIDED` watermarks [`thermal-receipt-80mm.tsx:ThermalReceipt80mm`].
- `BaggageTagLabel`, `BaggageTagLabelProps`: 58mm or 80mm thermal luggage tag with UN/LOCODE destination callout, piece/weight counts, optional excess fee, QR, and tear-off claim stub [`baggage-tag-label.tsx:BaggageTagLabel`].

## Invariants
- Thermal components apply monochrome CSS classes (`ferry-ticket-80mm` / `ferry-ticket-58mm`) and crisp-edged `#000000` on `#ffffff` SVG QR codes for thermal printers.
- `BaggageTagLabel` renders the excess fee box only when `tag.excessFee && tag.excessFee.amount > 0` [`baggage-tag-label.tsx:BaggageTagLabel`].

## Side Effects
- Calling the print button invokes `onPrint()` if provided; otherwise calls `window.print()` [`boarding-pass-80mm.tsx`, `thermal-receipt-80mm.tsx`, `baggage-tag-label.tsx`].

## Verification
- Run: `pnpm test`
