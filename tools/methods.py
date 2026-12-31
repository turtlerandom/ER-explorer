"""Render the short methodology from METHODS.md as one A4 page."""
from io import BytesIO
from pathlib import Path
from xml.sax.saxutils import escape

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

root = Path(__file__).resolve().parents[1]
title, *blocks = (root / "METHODS.md").read_text(encoding="utf-8").strip().split("\n\n")
title = title.removeprefix("# ")
width, height = A4
margin = 49
ink, sea, rule = map(HexColor, ("#142F3A", "#006D65", "#B6CECA"))
body = ParagraphStyle("body", fontName="Helvetica", fontSize=11.5, leading=16, textColor=ink)
buffer = BytesIO()
page = Canvas(buffer, pagesize=A4, invariant=True)
page.setTitle(title + " | Methods")
page.setAuthor("Enemy Release Explorer")
page.setFillColor(sea)
page.setFont("Helvetica-Bold", 10)
page.drawString(margin, height - 48, "METHODS")
page.setFillColor(ink)
page.setFont("Times-Roman", 27)
page.drawString(margin, height - 82, title)
page.setStrokeColor(rule)
page.line(margin, height - 96, width - margin, height - 96)

y = height - 99
for block in blocks:
    if block.startswith("## "):
        y -= 21
        page.setFont("Helvetica-Bold", 12)
        page.setFillColor(sea)
        page.drawString(margin, y, block[3:])
        y -= 7
    else:
        paragraph = Paragraph(escape(block), body)
        _, h = paragraph.wrap(width - 2 * margin, height)
        y -= h
        paragraph.drawOn(page, margin, y)
        y -= 6

if y < 57:
    raise ValueError("Shorten METHODS.md to fit one page before exporting.")
page.line(margin, 52, width - margin, 52)
page.setFont("Helvetica", 9)
page.setFillColor(sea)
page.drawString(margin, 35, "Full references and data provenance are in the repository README.")
page.drawRightString(width - margin, 35, "1 / 1")
page.save()
target = root / "output" / "pdf" / "METHODS.pdf"
target.parent.mkdir(parents=True, exist_ok=True)
target.write_bytes(buffer.getvalue())
print(target.name, "written")
