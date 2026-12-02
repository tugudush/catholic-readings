import subprocess
import tempfile
import unittest
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path


SCRIPT = Path(__file__).with_name("md-to-docx.mjs")
NS = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main"}
W = f"{{{NS['w']}}}"
SAMPLE = """\
# Test

1. First item with enough text to wrap onto another line.

   A continuation paragraph.

   - A nested bullet.

10. Tenth item.

100. A three-digit item.
"""


class PocketListTests(unittest.TestCase):
    def paragraphs(self, size, *flags):
        with tempfile.TemporaryDirectory() as directory:
            source = Path(directory) / "sample.md"
            target = Path(directory) / "sample.docx"
            source.write_text(SAMPLE, encoding="utf-8")
            subprocess.run(
                [
                    "node", str(SCRIPT), str(source), str(target),
                    f"--size={size}", "--no-toc", "--no-meta", *flags,
                ],
                check=True,
                capture_output=True,
            )
            with zipfile.ZipFile(target) as docx:
                root = ET.fromstring(docx.read("word/document.xml"))
        return root.findall(".//w:body/w:p", NS)

    def find_paragraph(self, paragraphs, text):
        return next(p for p in paragraphs if text in "".join(p.itertext()))

    def test_pocket_list_aligns_markers_text_and_continuations(self):
        paragraphs = self.paragraphs("half-a5", "--font-size=9", "--margin=504")
        first = self.find_paragraph(paragraphs, "First item")
        tenth = self.find_paragraph(paragraphs, "Tenth item")
        hundredth = self.find_paragraph(paragraphs, "three-digit item")
        continuation = self.find_paragraph(paragraphs, "continuation paragraph")
        nested = self.find_paragraph(paragraphs, "nested bullet")
        first_indent = first.find("w:pPr/w:ind", NS)
        left = int(first_indent.get(W + "left"))
        self.assertEqual(left, int(first_indent.get(W + "hanging")))
        self.assertLess(left, 504)
        self.assertEqual(left, int(tenth.find("w:pPr/w:ind", NS).get(W + "left")))
        self.assertEqual(left, int(hundredth.find("w:pPr/w:ind", NS).get(W + "left")))
        self.assertEqual(left, int(continuation.find("w:pPr/w:ind", NS).get(W + "left")))
        for paragraph, marker in [(first, "1."), (tenth, "10."), (hundredth, "100.")]:
            self.assertEqual(marker, paragraph.find("w:r/w:t", NS).text)
            self.assertIsNotNone(paragraph.find("w:r/w:tab", NS))
            self.assertEqual(
                left, int(paragraph.find("w:pPr/w:tabs/w:tab", NS).get(W + "pos"))
            )
        nested_indent = nested.find("w:pPr/w:ind", NS)
        self.assertGreater(
            int(nested_indent.get(W + "left")) - int(nested_indent.get(W + "hanging")), 0
        )

    def test_other_page_sizes_keep_their_existing_indent(self):
        paragraph = self.find_paragraph(self.paragraphs("half-a4"), "First item")
        indent = paragraph.find("w:pPr/w:ind", NS)
        self.assertEqual("720", indent.get(W + "left"))
        self.assertIsNone(indent.get(W + "hanging"))
        self.assertIsNone(paragraph.find("w:r/w:tab", NS))

    def test_pocket_marker_space_respects_large_type_and_small_spacing(self):
        paragraphs = self.paragraphs("half-a5", "--font-size=24", "--spacing=0.4")
        paragraph = self.find_paragraph(paragraphs, "three-digit item")
        position = int(paragraph.find("w:pPr/w:tabs/w:tab", NS).get(W + "pos"))
        self.assertGreaterEqual(position, 1000)


if __name__ == "__main__":
    unittest.main()
