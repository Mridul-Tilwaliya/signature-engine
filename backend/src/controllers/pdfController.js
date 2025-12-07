const { PDFDocument } = require('pdf-lib');
const fs = require('fs');
const path = require('path');
const AuditLog = require('../models/AuditLog');
const { calculateHash, deleteFile } = require('../utils/fileUtils');

exports.signPdf = async (req, res) => {
  try {
    const { pdfId, x, y, width, height, pageIndex, pdfWidth, pdfHeight } = req.body;
    const signatureFile = req.file;

    if (!signatureFile) {
      return res.status(400).json({ error: 'Signature image is required' });
    }

    // In a real app, we'd fetch the PDF from S3 or database using pdfId.
    // For this prototype, we'll assume a static sample PDF exists or is uploaded.
    // Let's assume the frontend sends the PDF file or we use a default one.
    // For simplicity, let's look for a 'sample.pdf' in the uploads folder or root.
    // BETTER APPROACH: Allow user to upload the PDF to sign as well, or just use a fixed one.
    // Let's assume there's a 'sample.pdf' in the root 'backend' folder for now.
    
    const samplePdfPath = path.resolve(__dirname, '../../sample.pdf'); 
    
    if (!fs.existsSync(samplePdfPath)) {
        // Create a dummy PDF if it doesn't exist (handled later or manually)
        return res.status(404).json({ error: 'Sample PDF not found on server' });
    }

    const pdfBuffer = fs.readFileSync(samplePdfPath);
    const originalPdfHash = calculateHash(pdfBuffer);

    // Load PDF
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pages = pdfDoc.getPages();
    const page = pages[parseInt(pageIndex) || 0];
    
    const { width: existingPdfWidth, height: existingPdfHeight } = page.getSize();

    // Embed Signature Image
    const signatureImageBuffer = fs.readFileSync(signatureFile.path);
    let signatureImage;
    if (signatureFile.mimetype === 'image/png') {
      signatureImage = await pdfDoc.embedPng(signatureImageBuffer);
    } else {
      signatureImage = await pdfDoc.embedJpg(signatureImageBuffer);
    }

    // Coordinate Calculation
    // Inputs are percentages (0-100)
    const xPercent = parseFloat(x);
    const yPercent = parseFloat(y);
    const wPercent = parseFloat(width);
    const hPercent = parseFloat(height);

    // Calculate dimensions in PDF points
    const boxWidth = (wPercent / 100) * existingPdfWidth;
    const boxHeight = (hPercent / 100) * existingPdfHeight;

    // Maintain Aspect Ratio of the Image within the Box
    const imgDims = signatureImage.scale(1);
    const imgAspectRatio = imgDims.width / imgDims.height;
    const boxAspectRatio = boxWidth / boxHeight;

    let drawWidth, drawHeight;

    if (imgAspectRatio > boxAspectRatio) {
      // Image is wider than box -> Fit to width
      drawWidth = boxWidth;
      drawHeight = boxWidth / imgAspectRatio;
    } else {
      // Image is taller than box -> Fit to height
      drawHeight = boxHeight;
      drawWidth = boxHeight * imgAspectRatio;
    }

    // Center the image in the box
    const xOffset = (boxWidth - drawWidth) / 2;
    const yOffset = (boxHeight - drawHeight) / 2;

    // Calculate Position
    // PDF coordinates: (0,0) is Bottom-Left
    // Web coordinates: (0,0) is Top-Left
    // x_pdf = x_web
    // y_pdf = pdf_height - y_web - box_height (because we draw from bottom-left of the image)

    const xPos = (xPercent / 100) * existingPdfWidth + xOffset;
    
    // yPercent is the top of the box from the top of the page
    // We need the bottom of the image in PDF coordinates
    // Top of box in PDF coords (from bottom) = existingPdfHeight - (yPercent/100 * existingPdfHeight)
    // Bottom of image = Top of box - yOffset - drawHeight
    
    const boxTopFromBottom = existingPdfHeight - ((yPercent / 100) * existingPdfHeight);
    const yPos = boxTopFromBottom - yOffset - drawHeight;

    // Draw Image
    page.drawImage(signatureImage, {
      x: xPos,
      y: yPos,
      width: drawWidth,
      height: drawHeight,
    });

    // Save signed PDF
    const signedPdfBytes = await pdfDoc.save();
    const signedPdfHash = calculateHash(Buffer.from(signedPdfBytes));

    const signedFileName = `signed_${Date.now()}.pdf`;
    const signedFilePath = path.join(__dirname, '../../uploads', signedFileName);
    fs.writeFileSync(signedFilePath, signedPdfBytes);

    // Save Audit Log
    const auditLog = new AuditLog({
      originalPdfHash,
      signedPdfHash,
      originalFileName: 'sample.pdf',
      signatureData: {
        x: xPercent,
        y: yPercent,
        width: wPercent,
        height: hPercent,
        pageIndex,
      },
    });
    await auditLog.save();

    // Clean up uploaded signature file
    deleteFile(signatureFile.path);

    // Return URL
    const protocol = req.protocol;
    const host = req.get('host');
    const downloadUrl = `${protocol}://${host}/uploads/${signedFileName}`;

    res.json({
      success: true,
      downloadUrl,
      auditLog,
    });

  } catch (error) {
    console.error('Error signing PDF:', error);
    res.status(500).json({ error: 'Failed to sign PDF' });
  }
};
