from pathlib import Path
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle
from reportlab.lib import colors

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "pdf" / "crystal-people-technical-docs-user-guide.pdf"
OUT.parent.mkdir(parents=True, exist_ok=True)

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name="CoverTitle", parent=styles["Title"], fontSize=27, leading=32, alignment=TA_CENTER, textColor=colors.HexColor("#16324F"), spaceAfter=12))
styles.add(ParagraphStyle(name="CoverSub", parent=styles["Normal"], fontSize=13, leading=18, alignment=TA_CENTER, textColor=colors.HexColor("#52708A")))
styles.add(ParagraphStyle(name="H1x", parent=styles["Heading1"], fontSize=17, leading=21, textColor=colors.HexColor("#16324F"), spaceBefore=10, spaceAfter=8))
styles.add(ParagraphStyle(name="H2x", parent=styles["Heading2"], fontSize=12, leading=15, textColor=colors.HexColor("#2E5D7B"), spaceBefore=7, spaceAfter=4))
styles.add(ParagraphStyle(name="Bodyx", parent=styles["BodyText"], fontSize=9.3, leading=13.5, spaceAfter=6))
styles.add(ParagraphStyle(name="Smallx", parent=styles["BodyText"], fontSize=8, leading=10, textColor=colors.HexColor("#52708A")))

def footer(canvas, doc):
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#D8E3EA"))
    canvas.line(18*mm, 14*mm, 192*mm, 14*mm)
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#52708A"))
    canvas.drawString(18*mm, 9*mm, "Crystal People Lite - Technical Docs & User Guide")
    canvas.drawRightString(192*mm, 9*mm, f"Page {doc.page}")
    canvas.restoreState()

story = [Spacer(1, 45*mm), Paragraph("Crystal People Lite", styles["CoverTitle"]), Paragraph("Technical Documentation & User Guide", styles["CoverSub"]), Spacer(1, 12*mm), Paragraph("Monthly performance check-ins for Crystal Group", styles["CoverSub"]), Spacer(1, 70*mm), Paragraph("Version 1.0  |  December 2026", styles["Smallx"]), PageBreak()]

md = (ROOT / "docs" / "technical-user-guide.md").read_text(encoding="utf-8")
for line in md.splitlines():
    if not line.strip():
        story.append(Spacer(1, 2))
    elif line.startswith("# "):
        continue
    elif line.startswith("## "):
        story.append(Paragraph(line[3:], styles["H1x"]))
    elif line.startswith("### "):
        story.append(Paragraph(line[4:], styles["H2x"]))
    elif line.startswith("- "):
        story.append(Paragraph("&#8226; " + line[2:], styles["Bodyx"]))
    elif line[:2].isdigit() and ". " in line[:4]:
        story.append(Paragraph(line, styles["Bodyx"]))
    elif line.startswith("```"):
        story.append(Spacer(1, 3))
    elif line.startswith("`", 0):
        story.append(Paragraph(line.replace("`", ""), styles["Bodyx"]))
    elif line.startswith("The ") or line.startswith("Never ") or line.startswith("The "):
        story.append(Paragraph(line.replace("`", ""), styles["Bodyx"]))
    else:
        story.append(Paragraph(line.replace("`", ""), styles["Bodyx"]))

doc = SimpleDocTemplate(str(OUT), pagesize=A4, rightMargin=18*mm, leftMargin=18*mm, topMargin=16*mm, bottomMargin=19*mm, title="Crystal People Lite Technical Documentation and User Guide", author="Crystal People Lite")
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(OUT)
