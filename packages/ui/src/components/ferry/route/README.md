# route

## Overview
Port selection and route-swapping UI components built on `@ui-sdk/react/combobox` and UN/LOCODE port metadata.

## Interface
- `PortSelector`, `PortSelectorProps`: Searchable combobox displaying port name, city, country code, terminal, and monospace UN/LOCODE badge [`port-selector.tsx:PortSelector`].
- `RouteSwapBar`, `RouteSwapBarProps`: Origin/destination `PortSelector` pair with a swap button and route indicator (`ORIGIN → DEST`) [`port-selector.tsx:RouteSwapBar`].

## Invariants
- In `RouteSwapBar`, origin excludes the selected `destinationCode` and destination excludes `originCode` so a port cannot be paired with itself [`port-selector.tsx:RouteSwapBar`].
- `PortSelector` normalizes non-string combobox values to `null` before invoking `onValueChange` [`port-selector.tsx:PortSelector`].

## Side Effects
- None beyond invoking controlled callbacks (`onValueChange`, `onOriginChange`, `onDestinationChange`, `onSwap`).

## Verification
- Run: `pnpm test`
