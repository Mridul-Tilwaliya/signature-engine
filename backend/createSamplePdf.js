const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const fs = require('fs');
const path = require('path');

async function createSamplePdf() {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 size
  const { width, height } = page.getSize();
  const fontSize = 12;
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  page.drawText('Signature Injection Engine - Sample Contract', {
    x: 50,
    y: height - 50,
    size: 20,
    font: font,
    color: rgb(0, 0, 0),
  });

  const text = `
This is a sample contract for demonstration purposes.

1. The Party of the First Part agrees to the terms herein.
2. The Party of the Second Part also agrees to the terms herein.
3. Reliability is our core promise. When a user places a signature field on a legal contract, it must appear in that exact location on the final PDF.

Please sign below:
  `;

  page.drawText(text, {
    x: 50,
    y: height - 100,
    size: fontSize,
    font: font,
    color: rgb(0, 0, 0),
    lineHeight: 24,
  });

  // Draw a placeholder box for signature guidance
  page.drawRectangle({
    x: 50,
    y: height - 400,
    width: 200,
    height: 100,
    borderColor: rgb(0.5, 0.5, 0.5),
    borderWidth: 1,
  });

  const pdfBytes = await pdfDoc.save();
  fs.writeFileSync(path.join(__dirname, 'sample.pdf'), pdfBytes);
  console.log('Sample PDF created successfully.');
}

createSamplePdf();
