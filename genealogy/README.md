# Genealogy Explorer

Interactive Catholic Scripture genealogy explorer covering **Adam through Jesus Christ**, including:

- **Genesis 4, 5, 10–11, 16–35** (Adam to Abraham, Cain's line, Shem's line, Terah's house, Ishmael, Keturah, Esau, Jacob, Joseph, Levi)
- **Judah to David** (Ruth 4, 1 Chronicles 2–3, Matthew 1:3–6, Luke 3:31–33)
- **Both Gospel Genealogies of Jesus** — Matthew 1:6–16 (royal/Solomon line + the 4 historical kings omitted in Matthew's 3×14 framework) and Luke 3:23–31 (Nathan line, converging at Shealtiel & Zerubbabel)
- **Holy Family & Kin** — Jesus Christ (explicitly distinguishing Mary's virginal motherhood from St. Joseph's legal/foster fatherhood), Blessed Virgin Mary, Sts. Joachim & Anne (liturgical tradition, July 26), St. Zechariah, St. Elizabeth, and St. John the Baptist
- **The Apostles** — All Twelve Apostles, St. Matthias, St. Paul, Scripture-attested parents (Jonah/John, Zebedee, Salome, Alphaeus, Simon), Mary of Clopas, and James "the Brother of the Lord"
- **Major Old & New Testament Figures** — Moses, Aaron, Miriam, Joshua, Deborah, Gideon, Samson, Ruth, Hannah, Samuel, Saul, Jonathan, Bathsheba, Elijah, Elisha, Isaiah, Jeremiah, Ezekiel, Daniel, Job, Mordecai, Esther, deuterocanonical heroes (**Tobit**, **Judith**, **Judas Maccabeus**), Mary Magdalene, Martha, Mary of Bethany, Lazarus, Nicodemus, Joseph of Arimathea, Stephen, Barnabas, Mark, Luke, Timothy, Simeon, and Anna

All entries carry explicit textual witnesses (`NRSV-CE`, `Latin Vulgate / Douay-Rheims`, `Luke 3 / Septuagint`), evidence-level badges (`Sacred Scripture`, `Church Tradition / Liturgy`, `Textual Variant`, `Parentage Unrecorded`), and clickable secondary kinship/convergence links.

Runs as a standalone local TypeScript HTTP server — start, check status, and stop manually with `npm`.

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
npm --prefix genealogy start
npm --prefix genealogy run status
npm --prefix genealogy stop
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

# Build the standalone static site into site/ (for Vercel / static hosting)
npm run build:static
```

## Static Hosting (Vercel)

[vercel.json](vercel.json) builds a pure static site into `site/` via `npm run build:static` — no serverless functions or Node.js runtime are deployed. In static mode, [public/api-static.js](public/api-static.js) replaces [public/api.js](public/api.js) as `site/api.js`, loads the compiled browser-compatible ESM data modules from `site/lib/`, and persists view state and study notes in `localStorage` (with cross-tab `storage` event sync).

After editing any file in [src/](src/):

1. Run `npm run build` so [dist/](dist/) is up to date.
2. Restart the standalone server (`npm stop`, then `npm start`) if it is running.

## State Storage & PID Files

Persistent state and standalone PID tracking are stored outside the repository under:

`<copilot-home>/extension-data/holy-agent-genealogy/`

- `state-<domainKey>.json` — view state, selected figure, comparison pair, and study notes (`format`: `holy-agent-genealogy-state`, `version`: `1`). Writes are atomic (temp file + rename).
- `server-<domainKey>.pid.json` — written by `npm start` and used by `npm run status` and `npm stop` to verify that the target PID belongs to the genealogy CLI before stopping it.

## Project Structure

- [package.json](package.json) — npm scripts (`build`, `build:static`, `typecheck`, `start`, `stop`, `status`) and devDependencies.
- [vercel.json](vercel.json) — static Vercel deployment config (`npm run build:static` → `site/`).
- [scripts/build-static.mjs](scripts/build-static.mjs) — copies static UI assets, [public/api-static.js](public/api-static.js), and browser-compatible `dist/` ESM modules into `site/`.
- [tsconfig.json](tsconfig.json) — TypeScript compiler configuration.
- [src/types.ts](src/types.ts) — Shared types, constants (`CANVAS_ID`, `STATE_FORMAT`, `STATE_VERSION`), and valid filter sets.
- [src/errors.ts](src/errors.ts) — `GenealogyError` error class.
- [src/genealogy.ts](src/genealogy.ts) — Dataset merger, cross-reference validator, reading guide, and lookup/filter/compare helpers.
- [src/locations.ts](src/locations.ts) — Biblical locations, ordered migration histories, and certainty levels for Genesis figures.
- [src/data/david-to-jesus.ts](src/data/david-to-jesus.ts) — Judah to David, Matthew 1 royal line (with omitted kings), Luke 3 Nathan line, and Holy Family.
- [src/data/apostles.ts](src/data/apostles.ts) — The Twelve Apostles, St. Matthias, St. Paul, Scripture-attested parents, and apostolic kinship notes.
- [src/data/notables.ts](src/data/notables.ts) — Major Old Testament (including deuterocanonical Tobit, Judith, Judas Maccabeus) and New Testament figures.
- [src/storage.ts](src/storage.ts) — Atomic state persistence, shape validation, and domain-key derivation.
- [src/server.ts](src/server.ts) — HTTP server, security headers, origin checks, SSE updates, and API routes.
- [src/cli.ts](src/cli.ts) — Standalone `start`, `stop`, and `status` CLI with PID verification.
- [dist/](dist/) — Compiled JavaScript and `.d.ts` declarations executed by `npm start`.
- [public/](public/) — Static browser UI ([public/index.html](public/index.html), [public/styles.css](public/styles.css), [public/app.js](public/app.js), [public/api.js](public/api.js), and [public/api-static.js](public/api-static.js)).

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
- **Port `9724` already in use**: Another process is listening on that port. Start on a different port with `npm start -- --port 9725`.
- **Changes in [src/](src/) do not appear**: Run `npm run build` first; `npm start` runs from [dist/](dist/).
