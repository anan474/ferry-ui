# utils

## Overview
Framework-agnostic pure utility functions for ICAO TD3 MRZ check digits and parsing, two-tier cross-border passport expiry evaluation, multi-currency money formatting, port-local time formatting, and deterministic QR matrix generation.

## Interface
- `computeMrzCheckDigit(input: string): string`: Computes the ICAO 9303 mod-10 check digit using weights `[7, 3, 1]` [`index.ts:computeMrzCheckDigit`].
- `parseMrzTD3(rawInput: string): MrzParseResult`: Parses a 2x44-char ICAO TD3 passport MRZ (newline-separated or 88-char swipe) and validates check digits and dates [`index.ts:parseMrzTD3`].
- `checkPassportExpiry(expiryIsoDate, travelIsoDate, minMonthsOrOptions?)`: Evaluates two-tier passport validity (expired, incomplete, repatriation exempt, strict floor default `6m 11d`, advisory NTL default `7m 16d`, valid) [`index.ts:checkPassportExpiry`].
- `formatMoney(money: Money, locale = "en-SG"): string`: Formats currency via `Intl.NumberFormat` with 0 decimals for `IDR`, `JPY`, `KRW`, `VND` and 2 decimals otherwise [`index.ts:formatMoney`].
- `formatPortTime(isoTimestamp, timezone, locale = "en-GB"): string`: Formats 24-hour `HH:mm` time in the specified IANA timezone [`index.ts:formatPortTime`].
- `formatPortDateTime(isoTimestamp, timezone, locale = "en-GB"): string`: Formats `DD MMM YYYY HH:mm` in the specified IANA timezone [`index.ts:formatPortDateTime`].
- `buildQrMatrix(payload: string, size = 21): boolean[]`: Generates a deterministic monochrome QR-style matrix with finder patterns using FNV-1a hashing [`index.ts:buildQrMatrix`].

## Invariants
- `parseMrzTD3` requires two 44-character lines with Line 1 starting with `"P"` [`index.ts:parseMrzTD3`].
- `checkPassportExpiry` returns `requiresOverride: true` for `"expired"` and `"strict_floor"`, and `requiresAdvisoryAck: true` for `"advisory_ntl"` [`index.ts:checkPassportExpiry`].
- `formatMoney`, `formatPortTime`, and `formatPortDateTime` fall back gracefully when `Intl` throws on unsupported currency/timezone values [`index.ts`].
- `buildQrMatrix` is deterministic for a given `(payload, size)` and intended for previews, not cryptographic/ISO-compliant QR encoding [`index.ts:buildQrMatrix`].

## Side Effects
- None (pure functions; `parseMrzDate` reads `new Date().getUTCFullYear()` for century inference).

## Verification
- Run: `pnpm test`
