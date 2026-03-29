import os
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
from reportlab.lib.colors import HexColor

def create_study_kit_pdf(data, output_path):
    """
    Generates a PDF summarizing the lecture.
    data dict contains: title, transcript, summary, key_points
    """
    doc = SimpleDocTemplate(output_path, pagesize=letter)
    styles = getSampleStyleSheet()
    story = []

    # Title
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Heading1'],
        textColor=HexColor('#008080'),
        fontSize=24,
        spaceAfter=20
    )
    story.append(Paragraph(data.get('title', 'Lecture Notes'), title_style))
    story.append(Spacer(1, 12))

    # Summary
    story.append(Paragraph("<b>Executive Summary</b>", styles['Heading2']))
    story.append(Paragraph(data.get('summary', 'No summary available.'), styles['Normal']))
    story.append(Spacer(1, 12))

    # Key Points
    story.append(Paragraph("<b>Key Takeaways</b>", styles['Heading2']))
    for point in data.get('key_points', []):
        story.append(Paragraph(f"• {point}", styles['Normal']))
    story.append(Spacer(1, 12))

    # Flashcards Section
    if data.get('flashcards'):
        story.append(Paragraph("<b>Flashcards: Concepts & Explanations</b>", styles['Heading2']))
        for fc in data['flashcards']:
            story.append(Paragraph(f"<b>Concept:</b> {fc['q']}", styles['Normal']))
            story.append(Paragraph(f"<b>Explanation:</b> {fc['a']}", styles['Normal']))
            story.append(Spacer(1, 6))
        story.append(Spacer(1, 12))

    # Quiz Section
    if data.get('quiz'):
        story.append(Paragraph("<b>Quiz Mode</b>", styles['Heading2']))
        for q in data['quiz']:
            story.append(Paragraph(f"<b>Q:</b> {q['question']}", styles['Normal']))
            options_text = "   ".join([f"({chr(65+i)}) {opt}" for i, opt in enumerate(q['options'])])
            story.append(Paragraph(options_text, styles['Normal']))
            correct_opt = chr(65 + q['answer'])
            story.append(Paragraph(f"<i>Correct Answer: {correct_opt}</i>", styles['Normal']))
            story.append(Spacer(1, 8))
        story.append(Spacer(1, 12))

    # Vocabulary Section (Glossary)
    if data.get('vocabulary'):
        story.append(Paragraph("<b>Glossary: Concepts & Definitions</b>", styles['Heading2']))
        for item in data['vocabulary']:
            term = item.get('term', 'N/A')
            meaning = item.get('meaning', 'N/A')
            story.append(Paragraph(f"<b>{term}:</b> {meaning}", styles['Normal']))
            story.append(Spacer(1, 4))
        story.append(Spacer(1, 12))

    # Full Transcript
    story.append(Paragraph("<b>Cleaned Transcript</b>", styles['Heading2']))
    story.append(Paragraph(data.get('transcript', 'No transcript available.'), styles['Normal']))

    # Build PDF
    try:
        doc.build(story)
        return True
    except Exception as e:
        print(f"Error generating PDF: {e}")
        return False
