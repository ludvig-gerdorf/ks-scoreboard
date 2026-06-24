# Scoreboard Enhancements — Design

Date: 2026-06-24

## Overview

Four enhancements to the KS Scoreboard app:

1. Horizontal purple → orange (`#FF7900`) gradient background on the scoreboard page.
2. Replace the single `+`/`−` point buttons with a row of `-1`, `+1`, `+2`, `+3`, `+4`, `+5` buttons (on the dashboard), allowing scores to go negative.
3. Fullscreen mode on the scoreboard page (corner button + `F` keyboard shortcut).
4. Movement animations across the whole scoreboard — both podium (top 3) and table (4+) animate when teams change rank.

## Current State (verified)

- Scoreboard page: `src/app/scoreboard/page.tsx` (server) → `ScoreboardClient` (client, realtime).
- Display: `Podium` (top 3, **not animated** today) + `ScoreTable` (4+, framer-motion `layout`).
- Points given via `PointControls.tsx` on the dashboard → server action `adjustPoints(teamId, delta)` → Supabase RPC `adjust_team_points`.
- RPC clamps at 0: `set points = greatest(0, points + delta)` (`supabase/schema.sql:93`).
- Styling: Tailwind v4. Animation: framer-motion v12 already installed.

## Design

### 1. Gradient background

In `ScoreboardClient.tsx`, change the root background from
`bg-gradient-to-b from-purple-950 via-purple-900 to-purple-950`
to a horizontal gradient: `bg-gradient-to-r from-purple-900 to-[#FF7900]`.

- Adjust the decorative blur orbs so they still read against the lighter orange right side (reduce/retint as needed).
- Ensure text/table legibility on the orange side: table rows already use `bg-purple-900/40 backdrop-blur-sm`, which keeps contrast. Header `<h1>` and podium text checked against the brighter background; add a subtle dark text-shadow or container backdrop only if contrast is insufficient.

### 2. Point buttons (-1, +1, +2, +3, +4, +5)

Rewrite `PointControls.tsx`:
- Layout: `[-1]  score  [+1] [+2] [+3] [+4] [+5]`.
- `-1` button styled as a muted/red-tinted control; `+N` buttons styled orange (brand). Keep buttons reasonably compact so a row of 6 fits in the team card.
- Reuse the existing `handleAdjust(delta)` (it already accepts arbitrary deltas). Remove the `Math.max(0, …)` clamp and the `disabled={displayPoints === 0}` guard so scores may go negative.
- Keep optimistic update + rollback + `useTransition` pending state. All six buttons disabled while `isPending`.
- `aria-label` per button (e.g. "Træk 1 fra", "Læg 2 til").

### 3. Database change for negative scores

Update `supabase/schema.sql` RPC to:
```sql
create or replace function adjust_team_points(team_id uuid, delta integer)
returns void language sql security definer set search_path = public as $$
  update teams set points = points + delta where id = team_id;
$$;
```
(Removed `greatest(0, …)`.) This SQL must be run manually in the Supabase SQL editor — the deliverable includes the exact snippet for the user to run. Code changes ship regardless; until the SQL is run, the DB still clamps at 0.

### 4. Fullscreen mode

New client component `src/components/scoreboard/FullscreenButton.tsx`:
- Fixed icon button, top-right corner of the scoreboard page (high z-index, above orbs).
- Toggles `document.documentElement.requestFullscreen()` / `document.exitFullscreen()`.
- Subscribes to `fullscreenchange` to swap expand/collapse icon and track state.
- `keydown` listener for `f`/`F`; ignored when focus is in an input/textarea/contenteditable, and ignored with modifier keys (so Cmd/Ctrl+F search still works).
- Cleans up listeners on unmount. Handles browsers/contexts where fullscreen is unavailable (button hidden or no-op).
- Rendered inside `ScoreboardClient`.

### 5. Full movement animations

Goal: teams glide smoothly when they change rank — including moving between the table and the podium.

- Make `Podium` and `PodiumSlot` client components using framer-motion.
- Wrap podium **and** table in a shared `LayoutGroup` (in `ScoreboardClient`) so layout animations share one context.
- Give each `PodiumSlot` and each `AnimatedScoreRow` `layout` + `layoutId={team.id}` (same id namespace). A team rising from rank 4 into the podium animates continuously instead of snapping.
- Score-change "pop": when a team's `points` changes, a brief scale/color pulse on the points number (e.g. keyed motion span or `animate` on value change).
- Enter/exit: new teams fade/slide in, removed teams fade out via `AnimatePresence`.
- Preserve existing `isRising` z-index handling so rising rows render above others mid-animation.
- Respect `prefers-reduced-motion` where practical (framer-motion honors it via `MotionConfig` reducedMotion="user").

Note: podium slots have different sizes (1st/2nd/3rd). `layout` animation handles size+position interpolation, so a team moving between slots animates size as well. Verify the visual is smooth and not jarring; tune `transition` duration/easing to match the existing `0.5s` table easing.

## Components Touched

| File | Change |
|------|--------|
| `src/components/scoreboard/ScoreboardClient.tsx` | gradient bg, `LayoutGroup`, render `FullscreenButton`, `MotionConfig` |
| `src/components/scoreboard/Podium.tsx` | → client, framer-motion layout |
| `src/components/scoreboard/PodiumSlot.tsx` | → client, `motion` + `layout`/`layoutId`, score-pop |
| `src/components/scoreboard/ScoreTable.tsx` | shared layout group, enter/exit |
| `src/components/scoreboard/AnimatedScoreRow.tsx` | score-pop, keep `isRising` |
| `src/components/scoreboard/FullscreenButton.tsx` | **new** |
| `src/components/dashboard/PointControls.tsx` | rewrite to -1/+1..+5, allow negative |
| `supabase/schema.sql` | RPC: remove `greatest(0, …)` |

## Testing / Verification

- `npm run build` (or `next build`) passes; no type errors.
- Manual: dashboard point buttons apply correct deltas incl. negative; scoreboard gradient is horizontal purple→orange; fullscreen toggles via button and `F`; rank changes animate on both podium and table.
- Existing Jest tests still pass (`sortByPoints` etc.).

## Out of Scope (YAGNI)

- Per-button custom delta config / arbitrary point entry.
- Animating the podium block heights as a "growing bar" beyond layout interpolation.
- Persisting fullscreen preference across reloads.
