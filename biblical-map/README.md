# Biblical Places Map Canvas

Interactive Catholic Scripture atlas mapping major Old and New Testament places (including deuterocanonical sites) with their **modern names**, modern country/territory context, archaeological identification notes, WGS84 coordinates, biblical journey overlays, distance calculator, and persistent study notes.

Inspired by [genealogy/](../genealogy/), it runs as a standalone local TypeScript HTTP server with zero runtime npm packages and works completely offline (no external map tiles or CDNs).

## Prerequisites

- **Node.js** `>=20` and **npm** (required for running the CLI and building TypeScript).
- Running the already-compiled output in [dist/](dist/) requires no runtime npm packages. Run `npm install` only when you need to rebuild or type-check from [src/](src/).

## Quick Start (Standalone Server)

Run these commands from inside this directory:

```powershell
# Start the server on http://127.0.0.1:9725/
npm start

# Check whether the standalone server is running (in another terminal)
npm run status

# Stop the standalone server cleanly (in another terminal)
npm stop
```

You can also run the same commands from the repository root without changing directories:

```powershell
# Shorthand to start the server
npm run biblical-map

# Or invoke any script directly with --prefix
npm --prefix biblical-map start
npm --prefix biblical-map run status
npm --prefix biblical-map stop
```

While running in the foreground, you can stop the server either with `Ctrl+C` in its terminal or with `npm stop` from another terminal.

## Features

- **Interactive Offline Map Canvas**: Pan (drag), zoom (scroll wheel or `+`/`−`/`⌖` buttons), region presets (Core Biblical World, Apostolic World Spain–India, Holy Land Zoom, Patriarchs & Ur–Canaan, Exodus & Sinai, Assyrian & Babylonian Exile, St. Paul’s Mediterranean), compass rose, and live scale bar (km & miles).
- **Modern Names & Identification Notes**: Optional modern-name sublabels on the map canvas plus a dedicated inspector card showing the modern city/tell, country/territory, archaeological note, competing identifications, and WGS84 coordinates.
- **Certainty Grading**: Every pin is classified as **Verified**, **Probable**, **Traditional**, **Debated**, or **Textual geography**, with matching pin styling and dashed rings for debated or symbolic locations.
- **NRSV-CE & Latin Vulgate Names**: Toggle between NRSV-CE and Vulgate / Douay-Rheims forms, with original Hebrew/Aramaic/Greek names in the inspector and table.
- **Journey Route Overlays (17 Routes)**: Toggle, filter, and auto-fit four core biblical journeys (Abraham’s Migration, the Exodus & Wilderness, the Assyrian & Babylonian Exile Axis, and the Ministry of Jesus Christ) plus **all Thirteen Apostolic journeys** (St. Paul and all Twelve Apostles: Peter, Andrew, James the Greater, John, Philip, Bartholomew, Thomas, Matthew, James the Less, Jude Thaddeus, Simon the Zealot, and Matthias). Every route clearly distinguishes **Sacred Scripture** from **Scripture & Tradition** and **Early Church Tradition** (Eusebius, Hippolytus, Isidore, Roman Martyrology), with numbered waypoint badges when a route is focused.
- **Distance & Modern Comparison**: Straight-line distance (km & miles), compass bearing, and side-by-side modern names between any two biblical places, visualized with a dashed connector line on the map.
- **Persistent Study Notes**: Add and delete personal study notes attached to any biblical place.

## Configuration Options

All options are optional:

| Option                     | Default         | Description                                                                                 |
| -------------------------- | --------------- | ------------------------------------------------------------------------------------------- |
| `--port <number>` / `PORT` | `9725`          | TCP port for standalone mode (always binds to `127.0.0.1`). Pass `0` for an ephemeral port. |
| `COPILOT_HOME`             | `~/.copilot`    | Overrides the root folder used for `extension-data/holy-agent-biblical-map/`.               |
| `BIBLICAL_MAP_WORKSPACE`   | Repository root | Overrides the directory hashed into the state `domainKey`.                                  |

## Development & Building (TypeScript)

Source files live in [src/](src/) and compile to [dist/](dist/) using [tsconfig.json](tsconfig.json) (`ES2022` / `NodeNext`, strict mode).

```powershell
# Install TypeScript devDependencies (first time only)
npm install

# Type-check without emitting files
npm run typecheck

# Compile src/ to dist/
npm run build

# Build the standalone static site into site/ (for Vercel / static hosting)
npm run build:static
```

## Static Hosting (Vercel)

[vercel.json](vercel.json) builds a pure static site into `site/` via `npm run build:static` — no serverless functions or Node.js runtime are deployed. In static mode, [public/api-static.js](public/api-static.js) replaces [public/api.js](public/api.js) as `site/api.js`, loads the compiled browser-compatible ESM catalog modules from `site/lib/`, and persists view state and study notes in `localStorage` (with cross-tab `storage` event sync).

After editing any file in [src/](src/), run `npm run build` so [dist/](dist/) stays up to date, then restart the server if running.

## State Storage & PID Files

Persistent state and standalone PID tracking are stored outside the repository under:

`<copilot-home>/extension-data/holy-agent-biblical-map/`

- `state-<domainKey>.json` — view state, filters, active route, layer toggles, selected place, comparison pair, and study notes (`format`: `holy-agent-biblical-map-state`, `version`: `1`). Writes are atomic (temp file + rename).
- `server-<domainKey>.pid.json` — written by `npm start` and used by `npm run status` and `npm stop` to verify that the target PID belongs to the biblical map CLI before stopping it.

## Project Structure

- [package.json](package.json) — npm scripts (`build`, `build:static`, `typecheck`, `start`, `stop`, `status`) and devDependencies.
- [vercel.json](vercel.json) — static Vercel deployment config (`npm run build:static` → `site/`).
- [scripts/build-static.mjs](scripts/build-static.mjs) — copies static UI assets, [public/api-static.js](public/api-static.js), and browser-compatible `dist/` ESM modules into `site/`.
- [tsconfig.json](tsconfig.json) — TypeScript compiler configuration.
- [src/types.ts](src/types.ts) — Shared types, constants (`CANVAS_ID`, `STATE_FORMAT`, `STATE_VERSION`), and valid filter sets.
- [src/errors.ts](src/errors.ts) — `BiblicalMapError` error class.
- [src/geography.ts](src/geography.ts) — Offline vector coastlines, islands, inland seas, rivers, and region labels in WGS84 `[lon, lat]`.
- [src/places.ts](src/places.ts) — Biblical places dataset with modern names, identification notes, coordinates, certainty tiers, Scripture references, and Catholic notes.
- [src/routes.ts](src/routes.ts) — Curated biblical journey routes connecting place IDs.
- [src/catalog.ts](src/catalog.ts) — Filtering, search, Haversine distance/bearing calculator, presets, and atlas guide entries.
- [src/storage.ts](src/storage.ts) — Atomic state persistence, shape validation, and domain-key derivation.
- [src/server.ts](src/server.ts) — HTTP server, security headers, origin checks, SSE updates, and API routes.
- [src/cli.ts](src/cli.ts) — Standalone `start`, `stop`, and `status` CLI with PID verification.
- [dist/](dist/) — Compiled JavaScript and `.d.ts` declarations executed by `npm start`.
- [public/](public/) — Static browser UI ([public/index.html](public/index.html), [public/styles.css](public/styles.css), [public/app.js](public/app.js), [public/api.js](public/api.js), and [public/api-static.js](public/api-static.js)).

## HTTP Routes

| Method & Path                                    | Purpose                                                                                    |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `GET /`, `/index.html`, `/styles.css`, `/app.js` | Static web UI assets                                                                       |
| `GET /api/state`                                 | Current state, geography, places, routes, filtered IDs, selection, and distance comparison |
| `GET /api/events`                                | Server-Sent Events stream for live state updates                                           |
| `POST /api/view`                                 | Update view, filters, preset, active route, layer toggles, search, or selected place       |
| `POST /api/compare`                              | Update the distance comparison pair (`firstPlaceId`, `secondPlaceId`)                      |
| `POST /api/notes`                                | Add a study note (`placeId`, `text`, max 1000 characters)                                  |
| `DELETE /api/notes/:id`                          | Delete a study note by ID                                                                  |
| `POST /api/reset`                                | Reset filters/view/layers (keeps notes unless `{ "clearNotes": true }`)                    |

## Troubleshooting

- **"Biblical Map server is already running"**: Run `npm run status` to inspect the existing PID, then `npm stop` before starting again.
- **Port `9725` already in use**: Start on a different port with `npm start -- --port 9726`.
- **Changes in [src/](src/) do not appear**: Run `npm run build` first; `npm start` runs from [dist/](dist/).
