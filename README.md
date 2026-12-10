# The Last Light of Christmas — 3D

**Santa is missing! Find him before Christmas.**

A browser-based Christmas detective adventure in eight levels, told in soft clay 3D scenes. You help Pip the elf follow a trail of clues, rescue Santa, catch the thieves and unlock a five-page illustrated storybook. Players can race the clock for a place on the leaderboard.

Play it at **https://christmas2026.onslate.in**

> This README deliberately gives no puzzle answers. Please don't add them here.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
npm run preview  # serve the production build
```

Progress is saved in `localStorage` (versioned, so older saves are migrated rather than breaking the game).

**Testing aids** appear only under `npm run dev`: the header shows **‹ Back**, **Next ›** and **Skip answer**, and `?flow=1`, `2` or `3` forces a puzzle flow. None of this works on the live site.

## How it plays

- **Eight levels**, each one room with a few clickable objects, a short dialogue with Pip and one puzzle. Each level has a hint button.
- **Three puzzle flows.** Levels 1, 2, 3 and 5 have alternate puzzles. A new player gets one of the three flows at random; each replay brings a flow they haven't played yet.
- **Hidden extras:** golden bells and Catalyst logos are tucked into the rooms. Finding them all unlocks a gift. Play again keeps what you found.
- **Timed runs and leaderboard:** the leaderboard counts real time from the start of a timed game to the finish, measured by the server, so time on the menu or with the tab closed still counts.
- **Made for PCs and laptops.** Phones and tablets see a notice asking them to switch, with the link to share or copy; a desktop window narrower than 900 px is asked to widen. Every scene always fits its full width on screen, whatever the window shape.
- **Sound:** all sound is synthesised with Web Audio. Sound effects are on, music is off until the player turns it on, and music pauses in a background tab. Sound is never needed to solve a puzzle.
- **Accessibility:** hotspots are reachable by screen readers, puzzles can be done with the keyboard (the jigsaw moves with arrow keys), popups hold and return focus, and the reduced-motion setting is respected.

## How it's built

React 19 + TypeScript + Vite, Tailwind CSS v4, Framer Motion, three.js.

- `src/assets/clay/` — the clay room renders and cut-out objects (hashed by Vite).
- `src/levels/clay/` — one file per level: the scene, its hotspots and its dialogue phases. Levels are lazy-loaded and the next one is prefetched.
- `src/puzzles/` — the main puzzles; `alt/` and `alt3/` hold the alternate flows.
- `src/art/` — SVG characters, props and CCTV frames drawn in code.
- `src/screens/` — start, final, credits and revisit screens; `src/screens/clay/` holds the ending and storybook art.
- `src/components/` — the clay scene and hotspot system, three.js effects (`ClayFX.tsx`), dialogue box, popups, zoom viewer, transitions, storybook, audio and the leaderboard.
- `src/data/` — level details, every line of dialogue, hints, storybook text, leaderboard client.
- `src/state/` — saved progress, the player's id and name, the game clock.
- `public/` — the link-preview picture, icons and the puzzle photograph.

Dates, numbers and other clue text are SVG/HTML text, never baked into images.

## Leaderboard

An Advanced I/O function on Catalyst by Zoho, in `functions/leaderboard/`, deploy with `catalyst deploy --only functions:leaderboard`. It stores times in the Data Store tables `Leaderboard` and `Runs`.

- When a timed game starts, the game opens a *run* and the server records its start time. The time that counts is the server's own (real time from start to finish); the game's clock only counts if it is longer, when the run was opened a little late. Times longer than the run, or under a minimum, are refused.
- New runs are limited per player (10 in 10 minutes), with a much higher per-IP ceiling against scripts, so a whole office sharing one address can play at once.
- Failed posts are retried with growing, jittered waits and a Retry button; the run id makes repeats harmless.
- The board never sends player ids; it marks the asker's own row.

The game reads the function URL from `VITE_LEADERBOARD_URL`, falling back to the Development URL in `src/data/leaderboard.ts`.

## Hosting

Catalyst Slate builds the site from `main` of this repository and serves `dist/`. Slate caches every file for a year, so the page reloads itself once if one of its files has gone missing after a new release.

## Credits

The clay scenes, characters and illustrations were made for this game. Two photographs are used as backgrounds: one in a puzzle (by flightlog, CC BY 2.0, via Wikimedia Commons; full credit in the game under **Credits**) and Zoho’s campus on Santa’s postcard. All companies, places and people in the story are fictional apart from the real-world places the clues point to.
