# Genealogy Explorer

Interactive Catholic Scripture genealogy explorer (currently covering Adam through Abraham and his close descendants, with NRSV-CE, Latin Vulgate, and Luke 3 / Septuagint textual witnesses).

This project runs in two modes that share the same persistent state file:

1. **Standalone local server** — start, check status, and stop manually with `npm`.
2. **Copilot canvas extension** — stays dormant until opened in a Copilot host (`canvasId`: `holy-agent-genealogy`, display name: **Genealogy Explorer**).

## Prerequisites

- **Node.js** `>=20` and **npm** (required for running the CLI and building TypeScript).
- Running the already-compiled output in [dist/](dist/) requires no runtime npm packages. Run `npm install` only when you need to rebuild or type-check from [src/](src/).

## Quick Start (Standalone Server)

Run these commands from inside this directory:

```powershell
# Start the server on http://127.0.0.1:9724/
npm start

# Check whether the standalone server is running (in another terminal)
npm run status

# Stop the standalone server cleanly (in another terminal)
npm stop
```

You can also run the same commands from the repository root without changing directories:

```powershell
# Shorthand to start the server
npm run genealogy

# Or invoke any script directly with --prefix
npm --prefix .github/extensions/genealogy start
npm --prefix .github/extensions/genealogy run status
npm --prefix .github/extensions/genealogy stop
```

While running in the foreground, you can stop the server either with `Ctrl+C` in its terminal or with `npm stop` from another terminal.

## Configuration Options

All options are optional:

| Option                     | Default         | Description                                                                                 |
| -------------------------- | --------------- | ------------------------------------------------------------------------------------------- |
| `--port <number>` / `PORT` | `9724`          | TCP port for standalone mode (always binds to `127.0.0.1`). Pass `0` for an ephemeral port. |
| `COPILOT_HOME`             | `~/.copilot`    | Overrides the root folder used for `extension-data/holy-agent-genealogy/`.                  |
| `GENEALOGY_WORKSPACE`      | Repository root | Overrides the directory hashed into the state `domainKey`.                                  |

Examples:

```powershell
# Run on a custom port via CLI flag
npm start -- --port 8080

# Run on a custom port via environment variable (PowerShell)
$env:PORT = "8080"; npm start
```

## Development & Building (TypeScript)

Source files live in [src/](src/) and compile to [dist/](dist/) using [tsconfig.json](tsconfig.json) (`ES2022` / `NodeNext`, strict mode).

```powershell
# Install TypeScript devDependencies (first time only)
npm install

# Type-check without emitting files
npm run typecheck

# Compile src/ to dist/
npm run build

# Syntax-check the Copilot extension adapter
node --check extension.mjs
```

After editing any file in [src/](src/):

1. Run `npm run build` so [dist/](dist/) is up to date.
2. Restart the standalone server (`npm stop`, then `npm start`) if it is running.
3. If using the Copilot canvas extension, reload extensions in the host so the updated compiled modules and [extension.json](extension.json) are loaded.

Note: Keep `@microsoft/copilot-sdk` out of [package.json](package.json). The Copilot host supplies `@microsoft/copilot-sdk/extension` automatically when loading [extension.mjs](extension.mjs), while the standalone CLI in [src/cli.ts](src/cli.ts) has zero SDK dependency.

## Using as a Copilot Canvas Extension

- [extension.json](extension.json) registers the canvas for **on-demand loading**, so the extension stays dormant until opened or an action is called.
- When opened inside Copilot, [extension.mjs](extension.mjs) starts an embedded HTTP server on `127.0.0.1` using an ephemeral port (it does not conflict with the standalone server on port `9724`).
- Supported **open inputs** (`inputSchema`): `focusPerson`, `branch`, `viewMode`, `tradition`.
- Supported **actions**: `select_person`, `set_view`, `compare_people`, `add_note`, `remove_note`, `get_state`, `reset_view`.
- When updating actions or schemas, keep [extension.json](extension.json) and the `actionHandlers` map in [extension.mjs](extension.mjs) in sync, then reload extensions.

## State Storage & PID Files

Persistent state and standalone PID tracking are stored outside the repository under:

`<copilot-home>/extension-data/holy-agent-genealogy/`

- `state-<domainKey>.json` — view state, selected figure, comparison pair, and study notes (`format`: `holy-agent-genealogy-state`, `version`: `1`). Writes are atomic (temp file + rename).
- `server-<domainKey>.pid.json` — written by `npm start` and used by `npm run status` and `npm stop` to verify that the target PID belongs to the genealogy CLI before stopping it.

Both standalone mode and the Copilot canvas extension read and write the same `state-<domainKey>.json` file for a given workspace.

## Project Structure

- [package.json](package.json) — npm scripts (`build`, `typecheck`, `start`, `stop`, `status`) and devDependencies.
- [tsconfig.json](tsconfig.json) — TypeScript compiler configuration.
- [extension.json](extension.json) — Copilot canvas manifest (on-demand declaration and schemas).
- [extension.mjs](extension.mjs) — Thin Copilot SDK adapter that maps [src/errors.ts](src/errors.ts) errors to `CanvasError` and delegates to [dist/](dist/).
- [src/types.ts](src/types.ts) — Shared types, constants (`CANVAS_ID`, `STATE_FORMAT`, `STATE_VERSION`), and valid filter sets.
- [src/errors.ts](src/errors.ts) — SDK-independent `GenealogyError` class.
- [src/genealogy.ts](src/genealogy.ts) — Dataset, reading guide, and lookup/filter/compare helpers.
- [src/storage.ts](src/storage.ts) — Atomic state persistence, shape validation, and domain-key derivation.
- [src/server.ts](src/server.ts) — HTTP server, security headers, origin checks, SSE updates, and API routes.
- [src/cli.ts](src/cli.ts) — Standalone `start`, `stop`, and `status` CLI with PID verification.
- [dist/](dist/) — Compiled JavaScript and `.d.ts` declarations consumed by both modes.
- [public/](public/) — Static browser UI ([public/index.html](public/index.html), [public/styles.css](public/styles.css), [public/app.js](public/app.js)).

## HTTP Routes

| Method & Path                                    | Purpose                                                                                     |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `GET /`, `/index.html`, `/styles.css`, `/app.js` | Static web UI assets                                                                        |
| `GET /api/state`                                 | Current state, dataset, filtered IDs, selection, and comparison                             |
| `GET /api/events`                                | Server-Sent Events stream for live state updates                                            |
| `POST /api/view`                                 | Update `viewMode`, `branch`, `tradition`, `search`, `showCollateral`, or `selectedPersonId` |
| `POST /api/compare`                              | Update the side-by-side comparison pair (`firstPersonId`, `secondPersonId`)                 |
| `POST /api/notes`                                | Add a study note (`personId`, `text`, max 1000 characters)                                  |
| `DELETE /api/notes/:id`                          | Delete a study note by ID                                                                   |
| `POST /api/reset`                                | Reset filters/view (keeps notes unless `{ "clearNotes": true }`)                            |

## Troubleshooting

- **"Genealogy server is already running"**: Run `npm run status` to inspect the existing PID, then `npm stop` before starting again.
- **Stale PID record after a crash**: Running `npm run status` or `npm stop` automatically detects when the recorded PID no longer matches a live genealogy process and removes the stale PID file.
- **Port `9724` already in use**: Another process (or a previous Copilot canvas host) is listening on that port. Start on a different port with `npm start -- --port 9725`.
- **Changes in [src/](src/) do not appear**: Run `npm run build` first; both `npm start` and [extension.mjs](extension.mjs) load from [dist/](dist/).
