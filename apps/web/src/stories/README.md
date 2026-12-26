# stories

## Overview
Storybook-style catalog metadata and interactive canvas renderer for the `apps/web` showcase workbench.

## Interface
- `RegistryItemType`: Union `"registry:file" | "registry:lib" | "registry:component" | "registry:block"` [`catalog.ts:RegistryItemType`].
- `RegistryEntry`: Registry catalog entry metadata interface [`catalog.ts:RegistryEntry`].
- `StorySection`: Union `"Overview" | "Blocks" | "Components"` [`catalog.ts:StorySection`].
- `StoryMeta`: Metadata descriptor for a showcase story (`id`, `section`, `group`, `title`, `description`, `registryName`, `registryType`, `sourcePath`) [`catalog.ts:StoryMeta`].
- `REGISTRY_ITEMS`: Readonly list of registry items exposed by `ferry-ui` [`catalog.ts:REGISTRY_ITEMS`].
- `STORIES`: Readonly list of showcase stories mapped to registry items [`catalog.ts:STORIES`].
- `STORY_SECTIONS`: Ordered list of sidebar sections [`catalog.ts:STORY_SECTIONS`].
- `DEFAULT_STORY_ID`: Default active story ID (`"comp-port-selector"`) [`catalog.ts:DEFAULT_STORY_ID`].
- `StoryCanvasProps`: Props for `StoryCanvas` [`story-views.tsx:StoryCanvasProps`].
- `StoryCanvas(props)`: Renders the active interactive story preview using current density, currency, and selection callbacks [`story-views.tsx:StoryCanvas`].

## Invariants
- `DEFAULT_STORY_ID` must match an entry in `STORIES` [`catalog.ts:DEFAULT_STORY_ID`].
- Every `StoryMeta` references a valid `section` from `STORY_SECTIONS` [`catalog.ts:StoryMeta`].

## Side Effects
- None.

## Verification
- Run: `pnpm --filter web test`
