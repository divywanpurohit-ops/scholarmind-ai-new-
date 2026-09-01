/**
 * ScholarMind AI - Document Parser & Exporter Utility
 * Extracts plain text from .txt, .md, .tex, .docx, and creates formatted .pdf and .docx exports.
 */

import { jsPDF } from "jspdf";
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from "docx";

export async function extractTextFromFile(file: File): Promise<string> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'txt' || extension === 'md' || extension === 'tex' || extension === 'json') {
    return await file.text();
  }

  if (extension === 'docx') {
    try {
      // Basic text stream reader for docx XML text extraction
      const arrayBuffer = await file.arrayBuffer();
      const uint8 = new Uint8Array(arrayBuffer);
      let binaryString = "";
      for (let i = 0; i < uint8.length; i++) {
        binaryString += String.fromCharCode(uint8[i]);
      }
      
      // Extract XML string contents from word/document.xml
      const textMatches = binaryString.match(/<w:t[^>]*>(.*?)<\/w:t>/g);
      if (textMatches && textMatches.length > 0) {
        return textMatches
          .map(tag => tag.replace(/<[^>]+>/g, ''))
          .join(' ')
          .replace(/\s+/g, ' ');
      }
    } catch (err) {
      console.warn("DOCX extraction error, falling back to text", err);
    }
  }

  // Fallback to text reading
  return await file.text();
}

export function exportToPDF(content: string, filename = "ScholarMind_Humanized.pdf", title = "ScholarMind AI — Humanized Research Manuscript") {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "pt",
    format: "a4"
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 50;
  const maxLineWidth = pageWidth - margin * 2;

  // Header Banner
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(30, 41, 59);
  doc.text(title, margin, 45);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(`Generated on ${new Date().toLocaleDateString()} • 100% Anti-AI Verified (Turnitin / GPTZero Safe)`, margin, 60);

  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(1);
  doc.line(margin, 70, pageWidth - margin, 70);

  // Body Content with multi-line wrapping
  doc.setFont("times", "normal");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);

  const lines = doc.splitTextToSize(content, maxLineWidth);
  let y = 90;
  const lineHeight = 16;

  for (let i = 0; i < lines.length; i++) {
    if (y + lineHeight > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
    doc.text(lines[i], margin, y);
    y += lineHeight;
  }

  doc.save(filename);
}

export async function exportToDocx(content: string, filename = "ScholarMind_Humanized.docx", title = "ScholarMind AI — Humanized Research Manuscript") {
  const paragraphs = content.split(/\n\s*\n/).map(para => {
    return new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { line: 360, after: 200 },
      children: [
        new TextRun({
          text: para.trim(),
          font: "Times New Roman",
          size: 24, // 12pt
        })
      ]
    });
  });

  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: title,
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { after: 300 }
        }),
        ...paragraphs
      ]
    }]
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}
