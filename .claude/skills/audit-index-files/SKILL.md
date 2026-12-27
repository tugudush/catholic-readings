---
name: audit-index-files
description: 'Audit repository index files (root README.md, AGENTS.md, and per-directory README.md files) against actual repo content — find missing, stale, or broken references and fix them in one pass.'
disable-model-invocation: true
argument-hint: 'Which index files? (default: root README.md, AGENTS.md, and top-level directory README.md files)'
---
Audit the specified repository index files against the actual content on disk and fix all discrepancies. Default targets follow the repository's **single-level index** layout:

- Root `README.md` and `AGENTS.md` index **top-level directories only** (not individual content files).
- Each tracked top-level directory's `README.md` indexes the **individual files and subfolders** inside that directory.

## Procedure

### 1. Discover Actual Content

Enumerate every tracked markdown file, plus any new file not yet committed, while excluding agent configuration and every path git ignores (the private content directories and downloaded media must never surface as index discrepancies):

```powershell
git ls-files --cached --others --exclude-standard '*.md' |
  Where-Object { $_ -notmatch '^\.(claude|github)/' } | Sort-Object
```

In a POSIX shell the same listing is `git ls-files --cached --others --exclude-standard '*.md' | grep -v -E '^\.(claude|github)/' | sort`.

Also list the top-level directories on disk (excluding hidden dirs, `node_modules`, and gitignored paths).

### 2. Read Index Files

Read root `README.md`, `AGENTS.md`, and the `README.md` of each directory being audited. Note these files use clean markdown links — no backticks around file paths.

### 3. Cross-Reference

- **Root `README.md` and `AGENTS.md`**: Check that every tracked top-level directory appears once with a valid link to its `README.md` (and no stale directory rows remain). Do **not** add per-file listings to the root files.
- **Directory `README.md` files**: Check each directory's `README.md` (skipping `for-printing/`, `biblical-map/`, and `genealogy/` unless explicitly targeted) for:
  - **Missing references**: Files or subfolders on disk not linked in the directory's `README.md`
  - **Stale/broken references**: Links that no longer resolve to an existing file or folder
  - **Mismatched annotations**: Entries whose description no longer matches what the file actually contains

### 4. Apply Fixes

Update the index files following these repository-specific conventions:

- Use clean markdown links: `[path/to/file.md](path/to/file.md)` (or relative to the directory `README.md`) — never wrap paths in backticks
- Follow the **Link, don't embed** principle — reference files rather than duplicating content
- Use formal ecclesiastical terminology (e.g., _Blessed Virgin Mary_, _transubstantiation_, _sui iuris_)
- Distinguish levels of doctrinal weight: dogma, discipline, private revelation, theological opinion
- Keep root `README.md` and `AGENTS.md` top-level directory tables consistent with each other

### 5. Full Re-Scan Verification

After applying all edits, re-run the discovery command from step 1 and confirm zero missing top-level directories, zero broken links, and zero unindexed files in the audited directory `README.md` files.
