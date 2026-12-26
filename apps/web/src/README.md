# src

## Overview
Application entry point and root workbench shell for the `apps/web` interactive showcase.

## Interface
- `App()`: Root showcase workbench with collapsible sidebar navigation, story search filter, density (`compact` / `default` / `touch`), currency (`MYR` / `SGD` / `IDR`), and surface contrast (`light` / `dark` / `high-contrast`) toggles, plus install-command copy button [`App.tsx:App`].
- `main.tsx`: Mounts `<StrictMode><ThemeProvider><App /></ThemeProvider></StrictMode>` onto `#root` after importing `@workspace/ui/globals.css` [`main.tsx`].
- [components](./components/README.md): Theme context provider and hook.
- [stories](./stories/README.md): Story catalog metadata and interactive canvas renderer.

## Invariants
- Initial active story resolves from `window.location.hash` if it matches a `STORIES` entry; otherwise falls back to `DEFAULT_STORY_ID` [`App.tsx:getInitialStoryId`].
- Selecting `high-contrast` display mode sets `data-contrast="high"` on the root container while keeping theme as `"light"` [`App.tsx:handleDisplayModeChange`].
- `#root` DOM element must exist in `index.html` [`main.tsx`].

## Side Effects
- Calls `window.history.replaceState` to synchronize the URL hash with the selected story [`App.tsx:selectStory`].
- Writes `pnpm dlx shadcn@latest add ...` commands to `navigator.clipboard` on copy [`App.tsx:copyCommand`].
- Uses `window.setTimeout` to reset copied state after `1500ms`.

## Verification
- Run: `pnpm --filter web test`
