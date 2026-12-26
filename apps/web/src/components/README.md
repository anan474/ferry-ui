# components

## Overview
App-local React utility components for the `apps/web` showcase workbench.

## Interface
- `ThemeProvider({ children, defaultTheme, storageKey, disableTransitionOnChange })`: React context provider managing `"dark" | "light" | "system"` theme state, `prefers-color-scheme` sync, keyboard toggle (`d`), and cross-tab `storage` sync [`theme-provider.tsx:ThemeProvider`].
- `useTheme()`: Hook returning `{ theme, setTheme }` from `ThemeProviderContext` [`theme-provider.tsx:useTheme`].

## Invariants
- `useTheme()` must be called within a `ThemeProvider`; throws `Error("useTheme must be used within a ThemeProvider")` otherwise [`theme-provider.tsx:useTheme`].
- The `d` keyboard shortcut ignores repeated keypresses, modifier chords (`meta`/`ctrl`/`alt`), and editable targets (`input`, `textarea`, `select`, `contenteditable='true'`) [`theme-provider.tsx:isEditableTarget`].

## Side Effects
- Reads and writes `localStorage` under `storageKey` (default `"theme"`).
- Mutates `document.documentElement.classList` (`light`/`dark`) and temporarily injects a `<style>` tag into `document.head` to suppress transitions during theme switches.
- Registers `window` `keydown`, `storage`, and `matchMedia` listeners.

## Verification
- Run: `pnpm --filter web test`
