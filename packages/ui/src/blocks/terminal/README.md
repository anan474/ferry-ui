# terminal

## Overview
Composite terminal operations displays for berth allocation scheduling and public Passenger Information Display Systems (PIDS).

## Interface
- `BerthTimelineBoard`, `BerthTimelineBoardProps`: 12h/24h Gantt-style berth allocation timeline with automatic overlap conflict detection and berth reassignment control [`berth-timeline-board.tsx:BerthTimelineBoard`].
- `PidsDisplayBoard`, `PidsDisplayBoardProps`: Public departure/arrival/combined schedule board with rotating pagination, live port-local clock, announcement bar, and fullscreen toggle [`pids-display-board.tsx:PidsDisplayBoard`].

## Invariants
- `BerthTimelineBoard` excludes `status === "cancelled"` stays from overlap conflict detection while preserving explicit `stay.hasConflict` flags [`berth-timeline-board.tsx:detectConflicts`].
- `PidsDisplayBoard` suppresses live `setInterval` clock ticks when deterministic `nowIso` is supplied [`pids-display-board.tsx:PidsDisplayBoard`].

## Side Effects
- `PidsDisplayBoard` registers `window.setInterval` timers for the live clock (1000ms) and page rotation (`rotateIntervalMs`) and calls `rootRef.current.requestFullscreen()` on fullscreen toggle [`pids-display-board.tsx`].

## Verification
- Run: `pnpm test`
