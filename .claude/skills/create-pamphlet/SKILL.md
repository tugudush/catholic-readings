---
name: create-pamphlet
description: 'Turn a Markdown document from this repository into a folded, print-ready pamphlet: condensed Markdown, paired .docx at the folded page size, and an imposed PDF (A4 or A5 landscape sheets) already in saddle-stitch order. Dynamically selects folded A4 (A5 panels, 10 pt) or folded A5 pocket size (A6 panels, 9 pt with 0.7x spacing and tighter margins) from the prompt. Every pamphlet must fill its pages — no half-blank panels, no rules between items that already have headings. Cover artwork is vector-style line art by default (SVG source plus rasterized PNG), generated imagery only when explicitly requested. Use when asked to make a pamphlet, booklet, tract, folded handout, or half-fold print edition (folded A4 or folded A5) from an existing document, or to add cover artwork to one; also use when a Word book-fold print job comes out in the wrong page order.'
argument-hint: 'Document to turn into a pamphlet (path or topic), optional sheet size (folded A4 or folded A5), and optional request for vector cover artwork'
---

# Create a Folded Pamphlet

Produces one finished print edition from a study document: a condensed **Markdown**, a paired
**.docx** set to the folded page size, and an **imposed PDF** whose sheets (A4 by default, or A5
for pocket editions) are already in saddle-stitch order — so printing it needs no imposition feature
and cannot come out in the wrong order.

All three artifacts are always produced, even when the request only mentions a "printable version" or
a `.docx`: the imposed PDF is the one that prints correctly, and it costs seconds.

## When to Use

- "make a folded A5 pamphlet / pocket booklet from `<document>`"
- "make a folded A4 pamphlet / booklet / tract / folded handout from `<document>`"
- trimming a long study document down to its prayers or its core text for a folded edition
- a Word "Book fold" job whose preview or printed pages come out as 1 | 2 instead of 8 | 1
- "add cover artwork / a cover image to the pamphlet" — vector-style line art by default, see section 8

## 1. Pick the trim size from the prompt

Select the sheet size dynamically from the user's request. Half-folding an A-series sheet always
yields the next size down (ISO 216: same 1:√2 ratio, half the area), so **half-fold A4 is A5** and
**half-fold A5 is A6**. A5 is **not** the same as half-letter, and Letter has no ISO counterpart.

| Prompt cue | Physical sheet | Folded panel | `--size` | `--margin` | `--font-size` | Spacing scale | Lines / panel |
| --- | --- | --- | --- | --- | --- | --- | --- |
| "folded A4", or no size named (**default**) | A4 (`210 × 297 mm`) | **A5 (`148 × 210 mm`)** | `half-a4` | `720` (12.7 mm) | `10` | `1.0` (default) | ~43 |
| "folded A5", "A5 paper", "pocket", "A6" | A5 (`148 × 210 mm`) | **A6 (`105 × 148 mm`)** | `half-a5` | `504` (8.9 mm) | `9` | `0.7` (auto) | ~31 |
| "Letter", "US Letter" | Letter (`8.5 × 11 in`) | `5.5 × 8.5 in` | `half-letter` | `720` (12.7 mm) | `10` | `1.0` (default) | ~44 |

Why folded A5 adjusts font size, margins, and spacing: an A6 panel has half the area of A5 (`0.707×`
per side). Keeping A5 margins (`720` twips = 12.7 mm) and A5 block spacing would lose a quarter of
the width to borders and leave oversized gaps between lines and headings. Setting `--size=half-a5`
automatically scales all vertical block spacing, title offsets, and indents by `0.7×`, paired with
`--margin=504` (`0.35 in` = 8.9 mm) and `--font-size=9` (9 pt Calibri body, 7.5 pt Consolas prayer
blocks).

On A6 panels, list markers start at the body margin and their text uses a compact hanging indent;
wrapped lines and subsequent paragraphs align under the text. Nested lists remain indented. This
applies when building new documents; existing Word-edited editions are not automatically rebuilt.

## 2. Condense the source

**Cut** — the auto-generated table of contents, the title-page date/version line, the long
biographical essay, data tables (born/died/patronage), the `---` section rules, the "note on this
print edition" essay, and prose that only makes sense in the full document. What survives must then
fit the page budget: see section 3.

**Keep** — every prayer or core text in a 4-space indented block (one line per line, per
`prayer-formatting.instructions.md`), one sentence of manuscript or occasion per item, and a short
**"A Note on These Texts"** that still distinguishes what is the subject's own from later devotional
composition, private revelation, or editorial inference. The repository's doctrinal-grading convention
is not optional in a pamphlet — it is the reason a devotional text can be distributed safely.

**Strip every link.** A pamphlet is read on paper, where a Markdown link prints as its link text — a
bare filename such as `common-prayers.md` that means nothing to the reader. Delete the link, say the
same thing in words ("the full texts are printed in the companion booklet"), or print the substance
itself. Never retarget a link to the print folder's depth: on paper the target is unreachable
either way. See [printable-documents.md](../../rules/printable-documents.md) §2.

## 3. Conserve space — mandatory

A pamphlet has a hard, physical budget: every half-blank panel is paper the reader folds, carries and
pays for. **Fill the pages.** A build that leaves an inch of white at the foot of a panel, or that runs
a rule between items which already have headings, is a defect — not breathing room. A full-page
`.docx` follows the same rule; see [printable-documents.md](../../rules/printable-documents.md) §3.

**First, delete the source's furniture.** On an A5 or A6 panel each of these costs whole lines:

| Space-eater | Cost | What to do |
| --- | --- | --- |
| `---` section rules | a rule paragraph plus 200 twips above and below (140 twips on A6) — about two lines each | delete them; numbered headings already separate the sections. Keep a rule only where the printed page genuinely needs one |
| a `##` heading used as a sub-label | 320–360 twips before + 120 after (224–252 + 84 on A6) — two lines | `##` is for the numbered prayers; label parts of a block with a bold lead-in (`**Latin.**`, `**B.**`) |
| multi-sentence provenance notes | a line or two each | one sentence per item, in the source's own terms; the rest belongs in the closing "A Note on These Texts" |
| blank or trailing empty lines | a line each | never leave them in the `.md`; the converter supplies its own paragraph spacing |
| tables, cover images, TOC, title page | up to a page each | only when the user asks; `--no-toc --no-meta` stay on |

**Then budget the pages before writing.** Use the panel capacity for your chosen sheet size:
- **Folded A4 (A5 panels)** at `--font-size=10 --margin=720`: about **43 lines** per panel; a short
  prayer with its one-sentence note takes roughly a third of a page.
- **Folded A5 (A6 pocket panels)** at `--font-size=9 --margin=504` (`0.7×` spacing): about **31
  lines** per panel (~56 chars per Consolas prayer line); expect roughly 1.4–1.5× as many panels as an
  A4-folded edition of the same text, so condense prose tightly and budget in multiples of 4 (4, 8,
  12, or 16 pages = 1, 2, 3, or 4 A5 sheets).

Fix the target (4, 8, 12, or 16 folded pages = 1, 2, 3, or 4 sheets) and lay the items out against
it. If the draft overruns, **trim prose**; if it underruns, add content to fill the last panel
rather than leaving it white.

**The type scale is chosen once per sheet size, never as an emergency squeeze.** For folded A4 (A5
panels), **10 pt** is the fixed floor; for folded A5 (A6 pocket panels), **9 pt** (with `0.7×`
spacing) is the fixed floor. Never shrink type, margins, or spacing afterwards to force a page count
— adjust content instead.

Measured on the St Francis pamphlet (8 prayers, A5 panels / folded A4) — how the levers actually add up:

| Build | Pages | Last panel blank |
| --- | --- | --- |
| 11 pt, `---` rules kept (as first shipped) | 8 | 67 % |
| 11 pt, rules removed | 7 | 12 % |
| 10 pt, rules removed | 7 | 69 % |
| 9 pt, rules kept | 7 | no better than 10 pt |

The rules and the tail of the booklet cost more than the type size: at 10 pt with the rules gone the
same eight prayers leave about 1.7 panels free — room to carry a fuller note or a ninth prayer inside
the same 8-page booklet instead of white paper.

**Keep a prayer with its heading.** A block that opens in the last three lines of a panel and finishes
over the fold reads badly. If a heading would land there, shorten the item before it by a line or two
so that the heading and its whole block move together to the next page.

**Then measure it, do not eyeball it** (step 10 renders every side). Blank space at the foot of each
panel, in points, straight out of the logical PDF (use `36` for `--margin=720` on folded A4/Letter,
or `25.2` for `--margin=504` on folded A5):

```bash
python -c "import pymupdf;d=pymupdf.open('<name>.pdf');m=25.2 if d[0].rect.width<350 else 36;[print(p.number+1,'blank pt:',round(p.rect.height-m-max([b[3] for b in p.get_text('blocks') if b[4].strip()],default=0))) for p in d]"
```

Page 1 is the cover and the final page is the tail, so judge the panels in between: none may end with
more than about 40 pt on A5 panels (three lines, 0.5 in / 12 mm) or about 28 pt on A6 panels (three
lines at 9 pt, ~10 mm) of white at the foot. Anything deeper is a defect — go back, trim or
re-order, and rebuild.

Pamphlets built before this rule are not retrofitted unasked, but every new pamphlet, and every
rebuild of an old one, applies it.

## 4. Place and name

For the default **folded A4** edition (or standalone Letter edition):

```
for-printing/<topic>/<name>-pamphlet.md        ← source, hand-editable
for-printing/<topic>/<name>-pamphlet.docx      ← built
for-printing/<topic>/<name>-pamphlet-imposed-enhanced.pdf ← printable
```

For a **folded A5** pocket edition, include `-a5` in the basename so the sheet size is clear and an
existing folded-A4 edition in the same folder is never overwritten:

```
for-printing/<topic>/<name>-a5-pamphlet.md     ← source, hand-editable
for-printing/<topic>/<name>-a5-pamphlet.docx   ← built
for-printing/<topic>/<name>-a5-pamphlet-imposed-enhanced.pdf ← printable
```

Follows `printable-documents.instructions.md`: print artifacts live only under `for-printing/`, every
`.docx` is paired with the Markdown it came from, and the AGENTS.md map / README portal are left alone
unless asked.

Use the `-pamphlet-imposed-enhanced.pdf` suffix for future pamphlets; do not rename, replace, or
regenerate existing imposed PDFs solely for this naming change. The enhanced name identifies the
duplex-ready workflow, not a different imposition: existing imposed PDFs are duplex-ready too.

## 5. Write the Markdown, normalize, format

`create_file` emits CRLF on Windows and the repository requires LF. Rewrite with Node using
`String.fromCharCode(13,10)` (never type escape sequences — the memory/tool layer mangles them), then
`npx prettier --write <file>`.

## 6. Build the .docx

Use the flags matching the sheet size selected in section 1:

```bash
# Folded A4 (A5 panels — default)
node .claude/skills/md-to-docx/scripts/md-to-docx.mjs \
  for-printing/<topic>/<name>-pamphlet.md \
  for-printing/<topic>/<name>-pamphlet.docx \
  --size=half-a4 --margin=720 --font-size=10 --no-toc --no-meta

# Folded A5 (A6 pocket panels)
node .claude/skills/md-to-docx/scripts/md-to-docx.mjs \
  for-printing/<topic>/<name>-a5-pamphlet.md \
  for-printing/<topic>/<name>-a5-pamphlet.docx \
  --size=half-a5 --margin=504 --font-size=9 --no-toc --no-meta
```

| Flag | Meaning |
| --- | --- |
| `--size=half-a4\|half-a5\|half-letter` | folded panel size: `half-a4` = A5 panels on A4; `half-a5` = A6 panels on A5; `half-letter` = 5.5 × 8.5 in panels on Letter (`a4`, `letter` also available) |
| `--margin=720\|504` | twips (`1440 = 1 in`): `720` (12.7 mm / 0.5 in) for A4/Letter; `504` (8.9 mm / 0.35 in) for A5 |
| `--font-size=10\|9` | body type in points; headings, lists, tables, and prayer blocks scale proportionally (`10` for folded A4/Letter, `9` for folded A5; full-document default is `11`) |
| `--spacing=<scale>` | vertical spacing & indent multiplier; defaults to `0.7` when `--size=half-a5` and `1` otherwise |
| `--no-toc` | drops the generated table of contents and its page break |
| `--no-meta` | drops the title-page "Date / Version / Audience" line |

## 7. Verify the .docx before going further

Read the package, never trust the console:

```bash
python -c "import zipfile,re,html;z=zipfile.ZipFile('<docx>');d=z.read('word/document.xml').decode('utf8');print(z.testzip(),re.findall(r'<w:pgSz[^>]*/>',d),'toc','Table of Contents' in d,'meta','Version: 1.0' in d,'draw','<w:drawing' in d)"
```

Expect `None`, the expected `<w:pgSz>` (`8391 × 11906` twips for folded A4 / A5 panels, `5953 × 8391` twips for folded A5 / A6 pocket panels, or `7920 × 12240` twips for folded Letter), `toc False`, `meta False`, plus every prayer string present when the text is stripped of tags.

## 8. Cover artwork — vector line art by default

When the user asks for cover artwork, a cover image, or a cover illustration, **author it as vector
line art unless they name another style** ("generate an image", "a painting", "a photograph").
Do not call an image-generation tool for cover art by default.

Vector is the default because it stays crisp at pocket scale, prints reliably, is editable, carries
no licence or provenance questions, and matches the pamphlets already in this repository. It also
avoids generating imagery of sacred subjects where the Church's own iconographic tradition is
preferable.

**Style.** Match the existing covers — for example the Hour of Grace pamphlet: a white background,
thin hand-drawn strokes in a muted palette (gold `#B9985A`, rose `#C2828A`, blue `#5B7DA6`), no
fills, a double gold frame with radiating tick marks, and four small stars at the compass points.
Draw the subject of the pamphlet: the Rosary cover shows the bead loop, the pendant strand, and the
crucifix; a Marian cover shows the Rosa Mystica flower.

**Write the SVG with a small script, not by hand.** Compute the geometry (bead positions along the
loop, ray angles) and add a slight wobble to every stroke so the linework reads as hand-drawn. Keep
the aspect ratio near 4:3.

**Deliver both files** into `for-printing/<topic>/images/` — the editable `<name>.svg` source and the
`<name>.png` the `.docx` embeds. Rasterize with PyMuPDF:

```bash
python -c "import pymupdf;d=pymupdf.open('for-printing/<topic>/images/<name>.svg');d[0].get_pixmap(dpi=200,alpha=False).save('for-printing/<topic>/images/<name>.png')"
```

**Then place it.** The converter builds its own title page and emits a page break immediately after
it, so a Markdown image can never reach the cover. Insert the artwork into the built `.docx` with
`python-docx`, in a new paragraph placed before the page-break paragraph:

```bash
@'
import docx
from docx.shared import Mm
from docx.enum.text import WD_ALIGN_PARAGRAPH

p = 'for-printing/<topic>/<name>-a5-pamphlet.docx'
d = docx.Document(p)
brk = next(par for par in d.paragraphs[:8]
           if par._p.findall('.//{http://schemas.openxmlformats.org/wordprocessingml/2006/main}br'))
img = brk.insert_paragraph_before()
img.alignment = WD_ALIGN_PARAGRAPH.CENTER
img.paragraph_format.space_before = Mm(5)
img.paragraph_format.space_after = Mm(0)
img.add_run().add_picture('for-printing/<topic>/images/<name>.png', width=Mm(70))
d.save(p)
'@ | python -
```

**Budget the cover panel before choosing the width.** The title page already carries the converter's
top spacing, the title, and the subtitle (from `# Title — Subtitle`); the artwork and its spacing
must fit in what remains, or it spills onto a second page and breaks the multiple-of-four count. On
an A6 panel, **70 mm wide** (about 52 mm tall at 4:3) leaves room for a two-line title plus a
subtitle; 86 mm fits only without one. Re-export and confirm the page count after inserting.

**Record it in the source.** The Markdown cannot carry the cover image, so leave a non-printing HTML
comment at the top of the `.md` naming both files and stating that the artwork is applied after the
build. A `<!-- ... -->` comment never reaches the page.

**Rebuilds.** Rebuilding the `.docx` from the Markdown drops the artwork — re-apply it, re-export,
and re-impose.

## 9. The page count must be a multiple of four

A saddle-stitched booklet is printed in multiples of 4 pages (a title page counts as one). Word's own
count comes out of `scripts/export-pdf.py`. If the count is not a multiple of 4, **trim content**
(preferred) or pad with blanks (`impose.py --pad`) — never squeeze the type to force it. A count that
is a multiple of 4 but leaves the final panel more than half empty is still a failure: fill it with
content, or trim back a panel — see section 3.

## 10. Export the PDF, then impose

This step is never optional: build the imposed PDF even when only a `.docx` was asked for.

```bash
python .claude/skills/create-pamphlet/scripts/export-pdf.py <docx> /tmp/<name>.pdf
python .claude/skills/create-pamphlet/scripts/impose.py /tmp/<name>.pdf for-printing/<topic>/<pamphlet-name>-imposed-enhanced.pdf
```

`export-pdf.py` drives the installed Word through COM (pywin32), prints Word's own page size,
book-fold flag and page count, and exports the **logical** pages — Word's PDF export never imposes.

`impose.py` reads the logical PDF's panel size and automatically lays those pages two-up onto the
matching landscape sheet (`297 × 210 mm` A4 landscape for `half-a4`, `210 × 148 mm` A5 landscape for
`half-a5`, or `11 × 8.5 in` Letter landscape for `half-letter`) in saddle-stitch order, with faint
fold ticks at the centre of each sheet. For `n` pages and sheet `i` (1 = outermost) the order is
`front = (n − 2(i−1), 2i − 1)` and `back = (2i, n − 2i + 1)`. Each sheet's front and back are
consecutive PDF pages, so the complete PDF can be sent as one two-sided print job. Four PDF pages
represent two sheets; four folded booklet pages occupy one sheet and therefore two PDF pages.

**Then look at it.** Render every side and view it before reporting success:

```bash
python -c "import pymupdf;d=pymupdf.open('<imposed.pdf>');[d[i].get_pixmap(dpi=90).save(f'side{i+1}.png') for i in range(d.page_count)]"
```

The cover must be the **right-hand** panel of side 1, with the last page on the left.

## 11. Hand over a print brief

Tailor the brief to the sheet size built in section 1:

- **Paper size & orientation:** load **A4** paper and choose **A4 landscape** (for `half-a4`), load
  **A5** paper and choose **A5 landscape** (for `half-a5`), or **Letter landscape** (for
  `half-letter`). Select **1 PDF page per sheet** (never "2 pages per sheet" — it stacks the
  imposition), and scale **100 % / Actual size**. Ensure the application and printer preferences
  agree on both paper size and landscape orientation; do not shrink to fit the printable area.
- For an Epson L5390 using Chrome on Windows: open **More settings → Print using system dialog →
  More settings → Printing preferences**. Set **Document Size** to **A4** or **A5** (matching the
  booklet), **Orientation → Landscape**, **2-Sided Printing → Manual (Short-edge binding)**,
  uncheck **Reverse Order**, and print all pages as one job. When the driver prompts, reload the
  printed stack exactly as directed and continue; manual duplex still requires a reload. Do not also
  select odd/even pages manually when the driver manages both passes.
- With automatic duplex, choose **flip on short edge** and print all pages once. Other printers may
  label or handle the binding setting differently (and some auto-duplex units do not feed A5
  automatically — use manual short-edge duplex if so); test the first sheet before printing the
  full job.
- Without driver-managed duplex, print one sheet's consecutive sides at a time: print `1`, turn the
  sheet over sideways keeping the top edge up, then print `2`; repeat with `3` and `4`, and so on.
- Sheet 1 wraps the booklet, sheet 2 nests inside; crease on the fold ticks; staple twice through the
  crease — about **40 mm** from each end on folded A4 (210 mm spine) or **25–30 mm** from each end
  on folded A5 (148 mm spine) — using an opened stapler over a magazine.
- Test PDF pages `1–2` on one sheet first: both sides must be upright and the cover on the outside
  right. Check the folded page order before running the complete job; discard the test sheet or avoid
  printing it twice when completing the job.

## Pitfalls

| Symptom | Cause / fix |
| --- | --- |
| Word's print preview shows pages 1 \| 2 | The preview renders logical pages; it is not the imposition. The imposed PDF removes the doubt. |
| "Book fold" seems missing from the file | Word stores it as `<w:bookFoldPrinting/>` in `word/settings.xml`, not in `sectPr`. Check the right part before believing it is unset. |
| Cover illustration or hand formatting disappears | A Word-edited `.docx` is the master copy — never rebuild it from the Markdown. Patch the package instead, or re-impose from the existing PDF. |
| Cover artwork vanished after a rebuild | The artwork lives in the `.docx`, not in the Markdown — the converter drops it. Re-apply it (section 8), re-export, and re-impose. |
| Cover art pushed the booklet to 13 pages | The artwork is wider than the title panel can hold beside the title and subtitle. Reduce it to about 70 mm on an A6 panel (86 mm only without a subtitle) and re-export. |
| A painting was produced when vector art was expected | Vector-style line art is the default for cover artwork (section 8). Reach for an image-generation tool only when the user names that style. |
| Printed sheets will not fold correctly | Page count is not a multiple of 4, or the second side was flipped about the other axis (the text then prints upside down — a visible, not silent, failure). |
| Half of every panel comes out blank | The source's `---` rules, `##` spacing and long notes were carried straight over, or the content was never budgeted against the page count. Apply section 3: strip the rules, condense the notes, re-budget and rebuild — never shrink the type to force a fit. |
| Folded A5 looks cramped or oversized | Built without `--size=half-a5` or with A4 margins (`720`) and `1.0` spacing. Use `--size=half-a5 --margin=504 --font-size=9` (which sets `0.7×` spacing automatically). |
| List markers sit far inside an A6 panel | Rebuild with the current converter's compact hanging indents, unless the Word file has independent edits; in that case preserve them by patching the Word document instead. Check the re-exported PDF and pagination. |
| The printed page shows `common-prayers.md` or `../../topic/file.md` | A Markdown link from the source was copied into the print `.md`; the converter prints link text and never a hyperlink. Strip the link and rebuild — see [printable-documents.md](../../rules/printable-documents.md) §2. |
| Shrinking the type stopped helping on A5 panels | Below 10 pt without scaling block spacing, the fixed twip spacing and page-break granularity dominate. Drop the `---` rules and trim or add content instead (for A6 pocket panels, `--size=half-a5` scales both font size and twip spacing). |
| `docProps/app.xml` reports a silly page count | Word's cached statistic goes stale (it can read "1 page"). Use `export-pdf.py` for the real count. |

## Resources

- [export-pdf.py](./scripts/export-pdf.py) — Word COM export (Windows, `pywin32`)
- [impose.py](./scripts/impose.py) — saddle-stitch imposition (`pymupdf`)
- [md-to-docx skill](../md-to-docx/SKILL.md) — the Markdown → .docx converter this builds on
- [for-printing/rosary/images/](../../../for-printing/rosary/images/) — a worked example of the default
  vector cover artwork: the `rosary-cover.svg` source beside the rasterized `rosary-cover.png`
