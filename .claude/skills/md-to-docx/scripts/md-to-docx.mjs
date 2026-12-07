/**
 * md-to-docx.mjs - Markdown to Word converter
 * Pure JavaScript, no external tools required.
 * Usage: node md-to-docx.mjs <input.md> [output.docx]
 *          [--size=letter|a4|half-letter|half-a4|half-a5] [--margin=<twips>] [--font-size=<pt>]
 *          [--spacing=<scale>] [--no-toc] [--no-meta]
 */

import { readFileSync, writeFileSync, existsSync } from 'fs'
import { dirname, join, resolve } from 'path'
import { marked } from 'marked'
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  ImageRun,
  TableRow,
  TableCell,
  Table,
  WidthType,
  BorderStyle,
  AlignmentType,
  ShadingType,
  PageBreak,
  Tab,
  TabStopType,
} from 'docx'

// --- Image dimensions from PNG header ---
function pngDimensions(buffer) {
  // PNG signature check + IHDR chunk at offset 16 (width) and 20 (height)
  if (buffer[0] === 0x89 && buffer[1] === 0x50) {
    return {
      width: buffer.readUInt32BE(16),
      height: buffer.readUInt32BE(20),
    }
  }
  return { width: 600, height: 400 } // fallback
}

// --- CLI argument parsing ---
// Positional: <input.md> [output.docx]. Long flags (--name or --name=value)
// may appear anywhere and are collected into `flags`.
const flags = {}
const positional = []
for (const arg of process.argv.slice(2)) {
  if (arg.startsWith('--')) {
    const [key, value] = arg.slice(2).split('=')
    flags[key] = value === undefined ? true : value
  } else {
    positional.push(arg)
  }
}
const inputPath = positional[0]
if (!inputPath) {
  console.error(
    'Usage: node md-to-docx.mjs <input.md> [output.docx] [--size=letter|a4|half-letter|half-a4|half-a5] [--margin=<twips>] [--font-size=<pt>] [--spacing=<scale>] [--no-toc] [--no-meta]',
  )
  process.exit(1)
}
const outputPath = positional[1] || inputPath.replace(/\.md$/i, '.docx')
const inputDir = dirname(resolve(inputPath))

// Output options: a short pamphlet or handout wants no TOC and a title page
// without the build-date / version line.
const noToc = flags['no-toc'] === true
const noMeta = flags['no-meta'] === true

const mdSource = readFileSync(inputPath, 'utf-8')

// --- Extract YAML front-matter metadata ---
let title = 'Document'
let subtitle = ''
let date = new Date().toISOString().slice(0, 10)
let version = '1.0'
let audience = ''

// Only treat a leading "---" block as front-matter. Without anchoring to the
// very start of the file, this would instead swallow everything between the
// first two horizontal rules in the document body.
const fmMatch = mdSource.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
if (fmMatch) {
  const fm = fmMatch[1]
  title =
    fm
      .match(/^title:\s*(.+)$/m)?.[1]
      ?.trim()
      .replace(/^["']|["']$/g, '') || title
  date = fm.match(/^date:\s*(.+)$/m)?.[1]?.trim() || date
  version = fm.match(/^version:\s*(.+)$/m)?.[1]?.trim() || version
  audience = fm.match(/^audience:\s*(.+)$/m)?.[1]?.trim() || ''
}

// Strip front-matter from markdown content (anchored to the very start only)
const md = mdSource.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n)+/, '')

// Derive title / subtitle from front-matter title or first H1
const titleParts = title.split(/\s*[—–]\s*/)
let mainTitle = titleParts[0] || title
subtitle = titleParts[1] || ''
if (!subtitle) {
  const h1Match = md.match(/^#\s+(.+)$/m)
  if (h1Match) {
    const h1Parts = h1Match[1].split(/\s*[—–]\s*/)
    if (h1Parts.length > 1) {
      subtitle = h1Parts[1]
      if (!mainTitle || mainTitle === 'Document') {
        mainTitle = h1Parts[0]
        title = h1Parts[0]
      }
    } else if (!mainTitle || mainTitle === 'Document') {
      mainTitle = h1Match[1].trim()
      title = h1Match[1].trim()
    }
  }
}

// --- Parse Markdown tokens ---
const tokens = marked.lexer(md)

// --- Style constants ---
const FONT = 'Calibri'
const HEADER_COLOR = '1F3864'
const ACCENT_COLOR = '2E75B6'
const TABLE_HEADER_BG = 'D6E4F0'
const TABLE_ALT_BG = 'F2F7FB'
const CODE_BG = 'F5F5F5'
const CODE_FONT = 'Consolas'
const BORDER_COLOR = 'B4C6E7'

// --- Type scale ---
// Every size below is written in half-points at the 11 pt default (`size: 22`).
// --font-size=<pt> scales all of them by bodyPoints / 11, so a pamphlet can be
// set at 10 pt (or tighter) without rewriting any of the literals.
const rawFontSize = flags['font-size']
const bodyPoints = rawFontSize === undefined ? 11 : Number(rawFontSize)
if (!Number.isFinite(bodyPoints) || bodyPoints < 6 || bodyPoints > 24) {
  console.error('--font-size must be a number of points between 6 and 24')
  process.exit(1)
}
// --- Page geometry ---
// Dimensions in twips (1 inch = 1440 twips). The half-* presets are folded
// pamphlet sizes: US Letter folded in half (5.5 x 8.5 in), A4 folded in half
// (A5, 148 x 210 mm), and A5 folded in half (A6, 105 x 148 mm). Without --size
// the library default page is kept.
const PAGE_SIZES = {
  letter: { width: 12240, height: 15840 },
  a4: { width: 11906, height: 16838 },
  'half-letter': { width: 7920, height: 12240 },
  'half-a4': { width: 8391, height: 11906 },
  'half-a5': { width: 5953, height: 8391 },
}
let pageSize
if (flags.size !== undefined) {
  pageSize = PAGE_SIZES[flags.size]
  if (!pageSize) {
    console.error(`Unknown --size "${flags.size}". Use: ${Object.keys(PAGE_SIZES).join(', ')}`)
    process.exit(1)
  }
}
const marginTwips = flags.margin === undefined ? 1440 : Number(flags.margin)
if (!Number.isFinite(marginTwips) || marginTwips < 0) {
  console.error('--margin must be a non-negative number of twips (1440 = 1 inch)')
  process.exit(1)
}
const printablePx = pageSize ? Math.floor((pageSize.width - 2 * marginTwips) / 15) : 580
const maxImageW = Math.min(580, Math.max(120, printablePx))

const FONT_SCALE = bodyPoints / 11
const sz = (halfPoints) => Math.max(2, Math.round(halfPoints * FONT_SCALE))

// --- Spacing scale ---
// Block spacing and indents are written in twips for full-page / A5 layouts.
// On pocket-sized A6 panels (half-a5), default SPACE_SCALE to 0.7 (matching the
// 1/sqrt(2) linear ratio from A5 to A6) unless --spacing=<scale> overrides it.
const rawSpacing = flags.spacing
let SPACE_SCALE
if (rawSpacing !== undefined) {
  SPACE_SCALE = Number(rawSpacing)
  if (!Number.isFinite(SPACE_SCALE) || SPACE_SCALE < 0.4 || SPACE_SCALE > 1.5) {
    console.error('--spacing must be a scale factor between 0.4 and 1.5')
    process.exit(1)
  }
} else {
  SPACE_SCALE = flags.size === 'half-a5' ? 0.7 : 1
}
const sp = (twips) => Math.max(0, Math.round(twips * SPACE_SCALE))

const tableBorder = { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR }
const tableBorders = {
  top: tableBorder,
  bottom: tableBorder,
  left: tableBorder,
  right: tableBorder,
  insideHorizontal: tableBorder,
  insideVertical: tableBorder,
}

// --- Utility: decode HTML entities ---
function decodeEntities(str) {
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
}

// --- Inline tokens to TextRun[] ---
function inlineToRuns(inlineTokens, parentBold = false, parentItalic = false) {
  const runs = []
  if (!inlineTokens) return runs
  for (const t of inlineTokens) {
    switch (t.type) {
      case 'text':
        runs.push(
          new TextRun({
            text: decodeEntities(t.text || t.raw || ''),
            bold: parentBold,
            italics: parentItalic,
            font: FONT,
            size: sz(22),
          }),
        )
        break
      case 'strong':
        runs.push(...inlineToRuns(t.tokens, true, parentItalic))
        break
      case 'em':
        runs.push(...inlineToRuns(t.tokens, parentBold, true))
        break
      case 'codespan':
        runs.push(
          new TextRun({
            text: t.text,
            font: CODE_FONT,
            size: sz(20),
            bold: parentBold,
            shading: { type: ShadingType.SOLID, color: CODE_BG, fill: CODE_BG },
          }),
        )
        break
      case 'link':
        runs.push(
          new TextRun({
            text: t.text || t.href,
            bold: parentBold,
            italics: parentItalic,
            font: FONT,
            size: sz(22),
            color: ACCENT_COLOR,
            underline: {},
          }),
        )
        break
      case 'image':
        // Images handled at paragraph level; skip inline
        break
      case 'br':
        runs.push(new TextRun({ break: 1, font: FONT }))
        break
      case 'html':
        // Raw HTML (e.g. an <a id="..."></a> anchor) has no place in the Word output
        break
      default:
        if (t.raw) {
          runs.push(
            new TextRun({
              text: decodeEntities(t.raw),
              bold: parentBold,
              italics: parentItalic,
              font: FONT,
              size: sz(22),
            }),
          )
        }
        break
    }
  }
  return runs
}

// --- Heading inline runs ---
// Headings previously used the raw markdown text (token.text), so any inline
// emphasis in a heading ("### Title _(note)_") printed its literal _ and *.
function headingRuns(inlineTokens, size, color, italics = false) {
  const runs = []
  for (const t of inlineTokens || []) {
    switch (t.type) {
      case 'text':
        runs.push(
          new TextRun({
            text: decodeEntities(t.text || t.raw || ''),
            bold: true,
            italics,
            font: FONT,
            color,
            size,
          }),
        )
        break
      case 'strong':
        runs.push(...headingRuns(t.tokens, size, color, italics))
        break
      case 'em':
        runs.push(...headingRuns(t.tokens, size, color, true))
        break
      case 'codespan':
        runs.push(
          new TextRun({
            text: t.text,
            bold: true,
            italics,
            font: CODE_FONT,
            color,
            size,
          }),
        )
        break
      case 'link':
        runs.push(
          new TextRun({
            text: t.text || t.href,
            bold: true,
            italics,
            font: FONT,
            color,
            size,
            underline: {},
          }),
        )
        break
      case 'br':
        runs.push(new TextRun({ break: 1, font: FONT }))
        break
      case 'html':
        break
      default:
        if (t.raw) {
          runs.push(
            new TextRun({
              text: decodeEntities(t.raw),
              bold: true,
              italics,
              font: FONT,
              color,
              size,
            }),
          )
        }
        break
    }
  }
  return runs
}

// --- Paragraph inline runs ---
function paragraphRuns(token) {
  if (token.tokens) return inlineToRuns(token.tokens)
  return [new TextRun({ text: token.text || token.raw || '', font: FONT, size: sz(22) })]
}

// --- Table builder ---
function buildTable(token) {
  const rows = []
  if (token.header) {
    rows.push(
      new TableRow({
        tableHeader: true,
        children: token.header.map(
          (cell) =>
            new TableCell({
              shading: { type: ShadingType.SOLID, color: TABLE_HEADER_BG, fill: TABLE_HEADER_BG },
              children: [
                new Paragraph({
                  children: inlineToRuns(cell.tokens, true),
                  spacing: { before: sp(40), after: sp(40) },
                }),
              ],
            }),
        ),
      }),
    )
  }
  if (token.rows) {
    token.rows.forEach((row, idx) => {
      rows.push(
        new TableRow({
          children: row.map(
            (cell) =>
              new TableCell({
                shading:
                  idx % 2 === 1
                    ? { type: ShadingType.SOLID, color: TABLE_ALT_BG, fill: TABLE_ALT_BG }
                    : undefined,
                children: [
                  new Paragraph({
                    children: inlineToRuns(cell.tokens),
                    spacing: { before: sp(30), after: sp(30) },
                  }),
                ],
              }),
          ),
        }),
      )
    })
  }
  return new Table({
    rows,
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorders,
  })
}

// --- Code block builder ---
function buildCodeBlock(token, breakFirst = false) {
  const lines = (token.text || '').split('\n')
  return lines.map(
    (line, i) =>
      new Paragraph({
        children: [new TextRun({ text: line || ' ', font: CODE_FONT, size: sz(18) })],
        spacing: { before: sp(20), after: i === lines.length - 1 ? sp(120) : sp(20) },
        shading: { type: ShadingType.SOLID, color: CODE_BG, fill: CODE_BG },
        indent: { left: sp(360) },
        pageBreakBefore: i === 0 ? breakFirst : false,
      }),
  )
}

// --- List builder ---
function buildList(token, level = 0) {
  const items = []
  const pocket = flags.size === 'half-a5'
  const markers = token.items.map((item) =>
    token.ordered ? `${item.raw?.match(/^\d+/)?.[0] || '1'}.` : '\u2022',
  )
  const maxMarkerLength = Math.max(...markers.map((marker) => marker.length))
  // On pocket panels the marker is followed by a tab to a tab stop at `indent`,
  // so `markerWidth` sets the visual gap. A single bullet glyph renders at about
  // 6.5 pt at 9 pt body, so reserving the full-width minimum left ~8 pt of dead
  // space after the bullet. Size the bullet case to the glyph plus a normal gap
  // and keep the wider reserve only for multi-character ordered markers.
  const markerWidth = pocket
    ? Math.max(
        sp(300 + Math.max(0, maxMarkerLength - 1) * 120),
        Math.ceil(bodyPoints * 20 * (0.55 * maxMarkerLength + 0.1)),
      )
    : Math.max(
        sp(420 + Math.max(0, maxMarkerLength - 3) * 160),
        Math.ceil(bodyPoints * 20 * (0.55 * maxMarkerLength + 0.1)),
      )
  const indent = pocket ? markerWidth + level * sp(360) : sp(720) + level * sp(360)
  const listProperties = (first) =>
    pocket
      ? {
          indent: first ? { left: indent, hanging: markerWidth } : { left: indent },
          ...(first ? { tabStops: [{ type: TabStopType.LEFT, position: indent }] } : {}),
        }
      : { indent: { left: first ? indent : indent + sp(360) } }
  const markerRun = (marker) =>
    new TextRun(
      pocket
        ? { children: [marker, new Tab()], font: FONT, size: sz(22) }
        : { text: `${marker}  `, font: FONT, size: sz(22) },
    )
  for (const [index, item] of token.items.entries()) {
    const bullet = markers[index]
    // A list item holds one token per block: a tight item is a single `text`
    // token, while a loose item is `[paragraph, space, paragraph, ...]`. Render
    // EVERY block, not just the first, or the item's body is silently dropped
    // (this previously lost the prayers following a bold label such as
    // "**1 x (Large Bead):**").
    const blocks = (item.tokens || []).filter((t) => t.type !== 'space' && t.type !== 'html')
    const nested = blocks.filter((t) => t.type === 'list')
    let rendered = 0
    for (const block of blocks) {
      if (block.type === 'list') continue
      const runs =
        block.tokens && block.tokens.length
          ? inlineToRuns(block.tokens)
          : [
              new TextRun({
                text: decodeEntities(block.text || block.raw || '').replace(/\*\*/g, ''),
                font: FONT,
                size: sz(22),
              }),
            ]
      if (!runs.length) continue
      items.push(
        new Paragraph({
          children: [
            ...(rendered === 0 ? [markerRun(bullet)] : []),
            ...runs,
          ],
          spacing: { before: sp(40), after: sp(40) },
          ...listProperties(rendered === 0),
        }),
      )
      rendered++
    }
    if (rendered === 0) {
      items.push(
        new Paragraph({
          children: [
            markerRun(bullet),
            new TextRun({
              text: decodeEntities(item.text || '').replace(/\*\*/g, ''),
              font: FONT,
              size: sz(22),
            }),
          ],
          spacing: { before: sp(40), after: sp(40) },
          ...listProperties(true),
        }),
      )
    }
    for (const n of nested) items.push(...buildList(n, level + 1))
  }
  return items
}

// --- Build document children ---
const children = []

// Title page (from front-matter metadata)
children.push(
  new Paragraph({ spacing: { before: sp(2400) } }),
  new Paragraph({
    children: [
      new TextRun({ text: mainTitle, font: FONT, size: sz(56), bold: true, color: HEADER_COLOR }),
    ],
    alignment: AlignmentType.CENTER,
  }),
)
if (subtitle) {
  children.push(
    new Paragraph({
      children: [new TextRun({ text: subtitle, font: FONT, size: sz(36), color: ACCENT_COLOR })],
      alignment: AlignmentType.CENTER,
      spacing: { after: sp(400) },
    }),
  )
}
if (!noMeta) {
  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: `Date: ${date}  |  Version: ${version}`,
          font: FONT,
          size: sz(22),
          color: '666666',
        }),
      ],
      alignment: AlignmentType.CENTER,
    }),
  )
  if (audience) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: `Audience: ${audience}`, font: FONT, size: sz(22), color: '666666' }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: sp(600) },
      }),
    )
  }
}
children.push(new Paragraph({ children: [new PageBreak()] }))

// Table of Contents (static, built from headings found in the markdown)
// `--no-toc` discards the whole block afterwards by truncating back to here.
const tocStartIndex = children.length
children.push(
  new Paragraph({
    children: [
      new TextRun({
        text: 'Table of Contents',
        font: FONT,
        size: sz(32),
        bold: true,
        color: HEADER_COLOR,
      }),
    ],
    spacing: { before: sp(200), after: sp(400) },
  }),
)

// Pre-scan tokens for headings to build the TOC
// plainText() strips markdown emphasis markers ("**", "_", "`") from a heading
// so that TOC entries read as plain text instead of raw markdown.
const plainText = (inlineTokens) => {
  let out = ''
  for (const t of inlineTokens || []) {
    switch (t.type) {
      case 'text':
      case 'codespan':
        out += decodeEntities(t.text || t.raw || '')
        break
      case 'strong':
      case 'em':
      case 'link':
        out += plainText(t.tokens)
        break
      case 'br':
        out += ' '
        break
      case 'image':
      case 'html':
        break
      default:
        if (t.raw) out += decodeEntities(t.raw)
    }
  }
  return out
}

for (const tok of tokens) {
  if (tok.type !== 'heading' || tok.depth > 3) continue
  // Skip the first H1 title and the TOC heading itself
  if (
    tok.depth === 1 &&
    mainTitle !== 'Document' &&
    decodeEntities(tok.text || '').includes(mainTitle)
  )
    continue
  if (tok.text === 'Table of Contents') continue

  const indent = (tok.depth - 1) * sp(360)
  const tocSize = sz(tok.depth === 1 ? 24 : tok.depth === 2 ? 22 : 20)
  const tocBold = tok.depth <= 2
  const tocColor = tok.depth <= 2 ? HEADER_COLOR : ACCENT_COLOR
  const tocText = plainText(tok.tokens) || decodeEntities(tok.text)

  children.push(
    new Paragraph({
      children: [
        new TextRun({
          text: tocText,
          font: FONT,
          size: tocSize,
          bold: tocBold,
          color: tocColor,
        }),
      ],
      spacing: { before: tok.depth === 2 ? sp(80) : sp(40), after: sp(40) },
      indent: { left: indent },
    }),
  )
}

children.push(new Paragraph({ children: [new PageBreak()] }))
if (noToc) children.length = tocStartIndex

// --- Token walker ---
let skipToc = false
// A `<!-- pagebreak -->` marker sets this; the NEXT block consumes it as
// `pageBreakBefore`, so the break belongs to the block that starts the page
// (a standalone break paragraph would add an empty page when the previous
// panel was already full).
let pendingBreak = false
const takeBreak = () => {
  const b = pendingBreak
  pendingBreak = false
  return b
}

for (const token of tokens) {
  switch (token.type) {
    case 'heading': {
      // Skip first H1 if it matches the front-matter title (already on title page)
      if (
        token.depth === 1 &&
        mainTitle !== 'Document' &&
        decodeEntities(token.text || '').includes(mainTitle)
      ) {
        continue
      }
      // Skip markdown TOC section
      if (token.text === 'Table of Contents') {
        skipToc = true
        continue
      }
      if (skipToc && token.depth > 2) continue
      skipToc = false

      const headingMap = {
        1: HeadingLevel.HEADING_1,
        2: HeadingLevel.HEADING_2,
        3: HeadingLevel.HEADING_3,
        4: HeadingLevel.HEADING_4,
      }
      children.push(
        new Paragraph({
          heading: headingMap[token.depth] || HeadingLevel.HEADING_4,
          children: headingRuns(
            token.tokens || [],
            sz(token.depth === 2 ? 32 : token.depth === 3 ? 26 : 24),
            token.depth <= 2 ? HEADER_COLOR : ACCENT_COLOR,
          ),
          spacing: { before: token.depth === 2 ? sp(360) : sp(240), after: sp(120) },
          pageBreakBefore: takeBreak(),
        }),
      )
      break
    }
    case 'blockquote': {
      for (const inner of token.tokens || []) {
        if (inner.type !== 'paragraph') continue
        children.push(
          new Paragraph({
            children: inlineToRuns(inner.tokens, false, true),
            indent: { left: sp(360) },
            spacing: { before: sp(120), after: sp(120) },
            pageBreakBefore: takeBreak(),
          }),
        )
      }
      break
    }
    case 'paragraph': {
      if (skipToc) continue
      // A paragraph consisting only of images (one or more, e.g. a cover group)
      const inline = token.tokens || []
      const imgTokens = inline.filter((t) => t.type === 'image')
      const onlyImages =
        imgTokens.length > 0 &&
        inline.every(
          (t) =>
            t.type === 'image' ||
            (t.type === 'text' && !String(t.text || '').trim()) ||
            t.type === 'space',
        )
      if (onlyImages) {
        for (const imgToken of imgTokens) {
        const href = imgToken.href || ''
        const imgPath = resolve(inputDir, href)
        if (existsSync(imgPath)) {
          const imgBuf = readFileSync(imgPath)
          const dims = pngDimensions(imgBuf)
          const scale = dims.width > maxImageW ? maxImageW / dims.width : 1
          const w = Math.round(dims.width * scale)
          const h = Math.round(dims.height * scale)
          children.push(
            new Paragraph({
              children: [
                new ImageRun({
                  data: imgBuf,
                  transformation: { width: w, height: h },
                  type: 'png',
                }),
              ],
              alignment: AlignmentType.CENTER,
              spacing: { before: sp(120), after: sp(40) },
            }),
          )
          // Add caption if alt text exists
          if (imgToken.text) {
            children.push(
              new Paragraph({
                children: [
                  new TextRun({
                    text: imgToken.text,
                    font: FONT,
                    size: sz(18),
                    italics: true,
                    color: '666666',
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: sp(120) },
              }),
            )
          }
        } else {
          children.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: `[Image not found: ${href}]`,
                  font: FONT,
                  size: sz(20),
                  italics: true,
                  color: '888888',
                }),
              ],
              spacing: { before: sp(80), after: sp(80) },
            }),
          )
        }
        }
      } else {
        const runs = paragraphRuns(token)
        // Skip a paragraph that renders to nothing (e.g. a bare raw-HTML anchor)
        if (runs.length) {
          children.push(
            new Paragraph({
              children: runs,
              spacing: { before: sp(80), after: sp(80) },
              pageBreakBefore: takeBreak(),
            }),
          )
        }
      }
      break
    }
    case 'table':
      if (skipToc) continue
      if (pendingBreak) {
        pendingBreak = false
        children.push(new Paragraph({ children: [new PageBreak()] }))
      }
      children.push(buildTable(token))
      children.push(new Paragraph({ spacing: { after: sp(120) } }))
      break
    case 'code':
      if (skipToc) continue
      if (token.lang === 'mermaid') {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: '[Diagram: See source .md file for interactive Mermaid diagram]',
                font: FONT,
                size: sz(20),
                italics: true,
                color: '888888',
              }),
            ],
            spacing: { before: sp(80), after: sp(80) },
            shading: { type: ShadingType.SOLID, color: CODE_BG, fill: CODE_BG },
            indent: { left: sp(360) },
          }),
        )
      } else {
        children.push(...buildCodeBlock(token, takeBreak()))
      }
      break
    case 'list':
      if (skipToc) continue
      if (pendingBreak) {
        // Lists cannot carry `pageBreakBefore` from here; fall back to a break
        // paragraph, which is safe because a list never starts at a full page.
        pendingBreak = false
        children.push(new Paragraph({ children: [new PageBreak()] }))
      }
      children.push(...buildList(token))
      break
    case 'hr':
      skipToc = false
      children.push(
        new Paragraph({
          spacing: { before: sp(200), after: sp(200) },
          border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: BORDER_COLOR } },
        }),
      )
      break
    case 'html':
      // A lone `<!-- pagebreak -->` comment forces the next block onto a new
      // page (pamphlets use it so every panel is filled deliberately). Any
      // other block-level raw HTML (anchors, stray tags) is dropped entirely.
      if (!skipToc && /<!--\s*pagebreak\s*-->/i.test(token.raw || token.text || '')) {
        pendingBreak = true
      }
      break
    case 'space':
      break
    default:
      if (token.raw && !skipToc) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: decodeEntities(token.raw.trim()), font: FONT, size: sz(22) }),
            ],
            spacing: { before: sp(80), after: sp(80) },
          }),
        )
      }
      break
  }
}

// --- Create and write document ---
const doc = new Document({
  styles: {
    default: {
      document: { run: { font: FONT, size: sz(22) } },
      heading1: {
        run: { font: FONT, size: sz(36), bold: true, color: HEADER_COLOR },
        paragraph: { spacing: { before: sp(360), after: sp(160) } },
      },
      heading2: {
        run: { font: FONT, size: sz(32), bold: true, color: HEADER_COLOR },
        paragraph: { spacing: { before: sp(320), after: sp(120) } },
      },
      heading3: {
        run: { font: FONT, size: sz(26), bold: true, color: ACCENT_COLOR },
        paragraph: { spacing: { before: sp(240), after: sp(100) } },
      },
    },
  },
  sections: [
    {
      properties: {
        page: {
          ...(pageSize ? { size: pageSize } : {}),
          margin: {
            top: marginTwips,
            bottom: marginTwips,
            left: marginTwips,
            right: marginTwips,
          },
        },
      },
      children,
    },
  ],
  features: { updateFields: false },
})

const buffer = await Packer.toBuffer(doc)
writeFileSync(outputPath, buffer)
console.log(`Generated: ${outputPath} (${(buffer.length / 1024).toFixed(0)} KB)`)
