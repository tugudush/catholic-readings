# Print Settings

Pamphlets have a Markdown source, an editable Word document, and an imposed PDF. The Word and PDF editions are printed **differently**, and mixing their settings can put the pages in the wrong order.

| Artifact                               | What it already is                                                                       | Print it with                                                               |
| -------------------------------------- | ---------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `<name>-pamphlet-imposed.pdf`          | **Landscape sheets already in saddle-stitch order** (2 logical pages per side)           | Matching paper, one PDF page per sheet, 100 %, duplex (binding set by test) |
| `<name>-pamphlet-imposed-enhanced.pdf` | The same duplex-ready imposition, using the name for future pamphlets                    | The same settings as the existing imposed PDF                               |
| `<name>-pamphlet.docx`                 | The **un-imposed** folded-size pages in reading order — Word can pair them at print time | Word **Book fold**, matching sheet paper, duplex short edge, tested first   |

**Prefer the imposed PDF.** Its page pairs are fixed in the file, though the sheets can still come out in the wrong order or orientation if reloaded incorrectly. The `.docx` is for editing and for printers where Word's book-fold driver works reliably.

### Choose the sheet size

| Edition             | Paper loaded in the printer | Folded panel / Word page | Typical name         |
| ------------------- | --------------------------- | ------------------------ | -------------------- |
| Folded A4 (default) | A4, 210 × 297 mm            | A5, 148 × 210 mm         | `<name>-pamphlet`    |
| Folded A5 (pocket)  | A5, 148 × 210 mm            | A6, 105 × 148 mm         | `<name>-a5-pamphlet` |
| Folded US Letter    | Letter, 8.5 × 11 in         | 5.5 × 8.5 in             | `<name>-pamphlet`    |

The `-a5` name identifies **the sheet**, not the folded panel. An unsuffixed name does not by itself distinguish A4 from Letter: check the PDF's page properties or the Word document's page size. Letter and A4 are not interchangeable. Use the paper size for which the file was built; do not scale an A4 edition onto A5 paper.

**The short version.** Both routes produce sheets that fold once and are stapled in the crease. The only thing that differs is who pairs the pages:

- **PDF:** already paired. Test the duplex settings and reload, then print, fold, and staple.
- **DOCX:** Word pairs them while printing (Book fold + duplex). Confirm with **one test sheet**, then run the rest.

The `.docx` has two extra things to watch: Word may add blank panels to reach a multiple of 4 pages, and the sheet carries no fold ticks. The imposed PDF already has the page pairs and fold ticks, though an edition can still contain padded blank panels.

---

## A. Imposed pamphlet PDF (`*-pamphlet-imposed.pdf` or `*-pamphlet-imposed-enhanced.pdf`)

The imposition is already done. Every printer setting that imposes again must be **off**.

| Setting (print dialog) | Value                                         | Why                                                                                                              |
| ---------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Paper size             | **A4, A5, or Letter**, matching the file      | Each PDF page is one complete landscape sheet side                                                               |
| Page size / scaling    | **Actual size / 100 %**                       | "Fit", "Shrink oversized pages" and "Fit to printable area" shrink the panels and drift the fold line off centre |
| Pages per sheet        | **1**                                         | "2 pages per sheet" or "4-up" stacks a second imposition on top of the first                                     |
| Booklet / Book fold    | **Off**                                       | The saddle-stitch order is in the file                                                                           |
| Two-sided              | **Print on both sides — binding set by test** | Choose the binding whose back is upright after a plain flip                                                      |
| Orientation            | **Landscape** in the app and printer driver   | Matches the imposed sheet                                                                                        |
| Auto-rotate and centre | On (printer default)                          | Lets the landscape sheet land correctly                                                                          |
| Copies                 | **1 sheet first**                             | Always test the outer sheet before running the batch                                                             |

**Manual duplex — one job.** On the Epson L5390 in Chrome, open **More settings → Print using system dialog → More settings → Printing preferences**. Set **Document Size** to the file's sheet size and **Orientation** to **Landscape**. Under **2-Sided Printing**, start with **Manual (Short-edge binding)** and uncheck **Reverse Order**. If the back is not upright, test **Manual (Long-edge binding)** instead. Print all PDF pages as one job; the driver prints the fronts, then prompts you to reload the stack for the backs. Do not select odd and even pages separately when the driver manages both passes. If automatic duplex is available, start with short-edge binding; some printers require manual duplex for A5.

Test PDF pages **1–2** on one sheet first. Follow the driver's reload diagram: the blank side must face up for the second pass. With Short-edge binding, the back needed a 180° rotation after a plain flip; Long-edge binding may need only a plain flip, so test both. Check that the back is upright, the cover is on the outside right, and the folded pages are in order. Discard the test sheet or exclude its two PDF pages from the remaining job so it is not printed twice. Manual duplex still requires a reload; it is not automatic two-sided printing.

**Manual fallback — sheet by sheet.** If the driver cannot manage duplex, print one side at a time on the matching paper. Each PDF page _is_ one complete sheet side. An 8-page booklet is 4 PDF sides on 2 sheets, regardless of sheet size:

| Print | PDF page | Carries            | Becomes                |
| ----- | -------- | ------------------ | ---------------------- |
| 1st   | 1        | last page \| cover | sheet 1, front (outer) |
| 2nd   | 2        | page 2 \| page 7   | sheet 1, back          |
| 3rd   | 3        | page 6 \| page 3   | sheet 2, front (inner) |
| 4th   | 4        | page 4 \| page 5   | sheet 2, back          |

1. Load **one** sheet of the matching size. Print **page 1** (Print → Pages: `1`).
2. Reload the sheet with the blank side facing the printable side of the tray, using the orientation the test sheet established.
3. Print **page 2** on that same sheet. Sheet 1 is done; folded, the cover sits on the right-hand panel.
4. **New sheet** → print **page 3** → flip the same way → print **page 4**. Sheet 2 nests inside sheet 1.
5. Longer booklets carry on two PDF pages per sheet — the 12-page `daily-crusade-prayers` is 6 sides = 3 sheets.

**Separate front and back passes** are another fallback: print pages 1, 3, 5 …, then 2, 4, 6 … Stack order and orientation depend on the printer and print settings; test before running a batch. Do not use this method in addition to the driver's manual-duplex option.

**Finishing.** Sheet 1 is the outer wrapper — the cover (page 1) must sit on the **right-hand panel**, with the last page on the left. Nest sheet 2 inside sheet 1, and so on; crease on the fold ticks printed at the centre of each sheet; staple twice through the crease, about **40 mm** from each end for folded A4 or **25–30 mm** for folded A5, using an opened stapler over a magazine.

**That is the whole job:** print it, fold the sheets, staple twice in the fold. Nothing needs imposing — the file already did it.

---

## B. Book-style pamphlet DOCX (`*-pamphlet.docx`)

The `.docx` is the **same booklet, not yet imposed**: page 1, page 2, page 3 … as separate folded-size pages in reading order. **Word** has to do the pairing while printing, which is the only reason this route has more settings than route A.

**If the tray holds paper the size of one panel** (A5 for a folded-A4 edition, or A6 for a folded-A5 edition), skip to [section C](#c-panel-size-paper--the-docx-without-any-folding), which needs no imposition at all.

So the finish is identical to route A: **fold the sheets and staple twice in the crease.** The single difference is who does the page ordering — the PDF already carries it, Word works it out on the way to the printer.

**No cutting is needed.** Book fold puts two panels **side by side on one matching sheet**, just as the imposed PDF does. What goes wrong is skipping step 1, or using the driver's plain "2 pages per sheet" instead: that pairs page 1 with page 2, page 3 with page 4, and _that_ is the version which folds into the wrong order.

**Step 1 — tell Word to fold** (Layout → Margins → Custom Margins):

| Setting            | Value                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------- |
| Multiple pages     | **Book fold**                                                                                |
| Sheets per booklet | **All**                                                                                      |
| Gutter             | **0** — the document already has margins                                                     |
| Page size          | The folded **document** page: A5 for A4 sheets, A6 for A5 sheets, or 5.5 × 8.5 in for Letter |

Select the corresponding full sheet size in Word and the printer driver, and check the printed result: Word imposes the pages itself. The Book fold setting may already be stored in a particular file; check it before printing.

**Step 2 — print it:**

| Setting          | Value                                        |
| ---------------- | -------------------------------------------- |
| Paper size       | **A4, A5, or Letter**, matching the edition  |
| Two-sided        | **Print on both sides — flip on short edge** |
| Scaling          | **None / 100 %**, "Scale to paper size" off  |
| Pages per sheet  | **1** — Book fold supplies the pairing       |
| Layout / Booklet | Do not enable a second booklet mode          |

**Step 3 — no duplex unit? Use manual duplex.** Choose **Manual duplex** in Word or the printer driver, not both. Follow the displayed reload instructions and test one sheet: the required orientation can depend on the application and driver. Word has already chosen which pages belong together, so you never handle a page number.

Unlike route A, you **cannot** do "print page 1, flip, print page 2" here. With Book fold the Pages box counts the booklet's logical pages (1–8), not sheet sides, and the imposition happens between that box and the paper — asking for a single page does not give you a sheet side. The booklet has to go through as one job.

If the printer driver itself offers a **Booklet** / **Booklet layout** option (many HP, Canon and Brother drivers do), that can do the pairing and the reload prompts instead of Word's Book fold — use one or the other, never both.

**Match the sheet to the edition.** Book fold pairs two A5 panels on an A4 sheet, or two A6 panels on an A5 sheet. Loading panel-size paper is a different, unfolded job; see section C.

Word's own preview may still show page 1 beside page 2 — it can render reading order rather than the imposition, so that is **not** by itself a sign of failure. Confirm with a single sheet instead: two panels on one matching landscape sheet, the cover on the right-hand panel and the last page on the left. Then fold and staple exactly as in route A.

Check whether Book fold is stored before printing:

```bash
python -c "import zipfile,re;z=zipfile.ZipFile('<name>-pamphlet.docx');s=z.read('word/settings.xml') if 'word/settings.xml' in z.namelist() else '';print('bookFold','<w:bookFoldPrinting' in s.decode());print(re.findall(r'<w:pgSz[^>]*/>',z.read('word/document.xml').decode())[0])"
```

Expect `bookFold True` when the setting is present. Check `<w:pgSz>` against the intended panel size; if Book fold reports `False`, set it manually. Preserve any independent Word edits rather than rebuilding the document from Markdown just to change this setting.

**Page count.** A folded booklet is always a multiple of 4 pages. Word pads with blanks if the document's page count is not a multiple of 4. An imposed PDF may also contain padded pages; current builds aim to fill the booklet by adjusting content rather than shrinking type.

---

## C. Panel-size paper — the `.docx` without any folding

To print separate, unfolded pages, load paper matching the document's **panel size**: A5 for a folded-A4 edition, A6 for a folded-A5 pocket edition, or 5.5 × 8.5 in for a folded-Letter edition. One logical page prints on each sheet side, in reading order. None of the Book fold settings apply — clear them first if the file carries them. Check that the printer can feed the chosen paper size.

| Setting (print dialog) | Value                                                                    |
| ---------------------- | ------------------------------------------------------------------------ |
| Paper size             | **Panel size** — in the driver and, if separate, in Word too             |
| Book fold              | **Off** — Layout → Margins → Custom Margins → Multiple pages: **Normal** |
| Pages per sheet        | **1**                                                                    |
| Scaling                | **100 % / actual size**, no scaling to another paper size                |
| Two-sided              | **Manual duplex** (or **flip on long edge** if automatic)                |

**Printing both sides.** For an 8-page document, each number is one sheet side. Choose **Manual duplex** and let Word run the two passes — it prints all fronts, tells you to reload, then prints the backs in the matching order. Follow the displayed reload instructions and test one sheet; portrait panel-size paper can use a different binding edge from the landscape imposed PDF. If the driver has no manual duplex, print pages `1,3,5,7`, reload, then `2,4,6,8`, and use the pencil-arrow test in the printer section to fix the stack direction once.

**Binding it.** An 8-page document uses **4 panel-size sheets when printed on both sides**, or 8 when printed single-sided. Arrange the pages in order and staple down the **left edge**, or corner-staple the top-left. Do not fold the stack in half.

Two things to be clear about:

- **It is no longer a folded pamphlet.** Each sheet carries one panel on each printed side, rather than two panels side by side.
- **Paper use is different.** An 8-page edition uses 2 full-size sheets folded or 4 panel-size sheets printed double-sided; the total paper area is approximately the same for A-series sizes.

The **imposed PDF cannot be used this way** — each PDF page already contains two panels on a full-size landscape sheet. This section applies only to `*-pamphlet.docx`.

---

## Your printer: Epson L5390

| Property          | Reality                                                                 | What it means here                                                                  |
| ----------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Paper feed        | rear tray, ~100 sheets, A4 maximum                                      | test with loose sheets; select the edition's A4 or A5 sheet size                    |
| Automatic 2-sided | not in the L5390 feature list — **check the driver** before assuming it | use the driver's manual short-edge duplex in A, or Word's manual-duplex prompt in B |
| ADF               | 30 pages, for **scanning and copying** only                             | it never feeds printing; the sheets go in the rear tray                             |
| Borderless        | up to 4R (10 × 15 cm) only, otherwise a 3 mm margin                     | folded-A4 and folded-A5 editions normally have 12.7 mm and 8.9 mm margins           |
| Print quality     | Start with **Standard**                                                 | check that both 10 pt and 9 pt editions are legible on the test sheet               |

**Learn the reload before a batch.** The L5390 feeds from the rear, so the reloading direction is not the same as a front-cassette printer. With manual duplex enabled, test PDF pages 1–2 on one sheet; pencil an arrow on the leading edge and an X on the printed face before reloading. Follow the driver prompt and load the blank side face-up:

- back comes out **upside down** → switch between Long-edge and Short-edge binding and retest; if the setting cannot fix it, rotate 180° on the next test;
- printing lands on the **already printed side** → turn the sheet over so the blank side faces up;
- the panels do not line up → check paper size, landscape orientation, and 100 % scaling.

Once one sheet is right, reload the full stack according to the same driver prompt and check the folded page order. If the driver cannot manage manual duplex, route A's sheet-by-sheet method needs no feature beyond "print these pages". See [Epson's L5390 two-sided printing instructions](https://download4.epson.biz/sec_pubs/l5390_series/useg/en/GUID-3A1813CB-AD14-4A43-953F-0DA916935612.htm).

---

## Settings common to both

- **Stock:** start with 80–100 gsm plain paper; heavier stock is harder to fold, especially for pocket editions.
- **Never** add a second imposition: use either Word's Book fold or the driver's booklet mode, not both; use neither for an already imposed PDF.
- If the back prints upside down, check the selected duplex edge and the reload orientation before trying another test sheet.
- If the panels are smaller than the sheet, or the crease no longer falls on the fold ticks, scaling is the cause — return it to 100 %.
- Print one sheet, fold it, check that the cover faces out and the pages run in order, and only then print the rest.

## Troubleshooting

| Symptom                                               | Cause / fix                                                                                                                                                                                                                 |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Word's preview shows page 1 beside page 2 on a sheet  | The preview renders logical pages, not the imposition. Print the imposed PDF, or use Word's own booklet preview.                                                                                                            |
| Text interleaved across the fold, halves out of order | A "2 pages per sheet" or booklet option is active in the driver as well. Turn it off — the file already carries the order.                                                                                                  |
| Panels shrink and the fold line drifts                | "Fit to printable area" / "Shrink oversized pages" is on. Set 100 %.                                                                                                                                                        |
| Back side upside down                                 | Switch the binding edge (Long-edge or Short-edge) and retest; keep the setting whose back is upright after a plain flip.                                                                                                    |
| Last sheet blank or half empty                        | The page count or content layout leaves unused panels. Check the edition's PDF; for a rebuild, fill or trim content rather than shrinking the type.                                                                         |
| Book fold unavailable in Word                         | The printer driver does not report duplex. Use the imposed PDF instead.                                                                                                                                                     |
| Pocket text or lists look cramped or oversized        | Check that the edition was built for A6 panels. The current converter uses 9 pt type, 8.9 mm margins, 0.7× spacing, and compact hanging list indents. Preserve independent Word edits when correcting an existing document. |

The build procedure for these artifacts — condensing and filling the pages, the 10 pt folded-A4 or 9 pt folded-A5 type scale, and the export/impose scripts — is in the [create-pamphlet skill](../.claude/skills/create-pamphlet/SKILL.md). New A6 builds use compact hanging list indents; existing Word-edited editions are not automatically rebuilt.
