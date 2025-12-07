import React, { useState, useRef } from 'react';
import Toolbar from './components/Toolbar';
import PDFViewer from './components/PDFViewer';
import Header from './components/Header';
import axios from 'axios';

// Ensure this matches your backend URL
const BACKEND_URL = 'http://localhost:5000';
const SAMPLE_PDF = `${BACKEND_URL}/sample.pdf`;

function App() {
  const [fields, setFields] = useState([]);
  const [selectedField, setSelectedField] = useState(null);
  const [isSigning, setIsSigning] = useState(false);
  const fileInputRef = useRef(null);

  const handleAddField = (field) => {
    const newField = { ...field, id: Date.now() };
    setFields([...fields, newField]);
    setSelectedField(newField.id);
  };

  const handleUpdateField = (id, updates) => {
    setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const handleDeleteField = (id) => {
    setFields(fields.filter(f => f.id !== id));
    setSelectedField(null);
  };

  const handleSignClick = () => {
    // Check if signature field exists
    const sigField = fields.find(f => f.type === 'signature');
    if (!sigField) {
      alert('Please drag a Signature field onto the PDF first.');
      return;
    }
    // Trigger file selection
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sigField = fields.find(f => f.type === 'signature');
    if (!sigField) return;

    setIsSigning(true);

    try {
      const formData = new FormData();
      formData.append('signature', file);
      formData.append('x', sigField.x);
      formData.append('y', sigField.y);
      formData.append('width', sigField.width);
      formData.append('height', sigField.height);
      formData.append('pageIndex', (sigField.page - 1).toString()); // 0-based index for backend
      formData.append('pdfId', 'sample.pdf'); // Hardcoded for now
      
      // We also need the original PDF dimensions to calculate relative positions correctly on backend if needed
      // But we are sending percentages, so backend just needs to know it's percentages.
      // My backend implementation treats x,y,w,h as percentages if I passed them that way.
      // Wait, let's double check backend logic.
      // Backend: const xPercent = parseFloat(x); ... const xPos = (xPercent / 100) * existingPdfWidth;
      // Yes, backend expects percentages.
      
      const response = await axios.post(`${BACKEND_URL}/api/sign-pdf`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        // Download the signed PDF
        const link = document.createElement('a');
        link.href = response.data.downloadUrl;
        link.download = 'signed_document.pdf';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        alert('PDF Signed Successfully! Downloading now...');
      }
    } catch (error) {
      console.error('Error signing PDF:', error);
      alert('Failed to sign PDF. See console for details.');
    } finally {
      setIsSigning(false);
      // Reset file input
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <Header 
        onSign={handleSignClick} 
        isSigning={isSigning}
        hasSignatureField={fields.some(f => f.type === 'signature')}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <Toolbar />
        
        <main className="flex-1 relative flex flex-col">
          <PDFViewer 
            pdfUrl={SAMPLE_PDF}
            fields={fields}
            onAddField={handleAddField}
            onUpdateField={handleUpdateField}
            onDeleteField={handleDeleteField}
            selectedField={selectedField}
            onSelectField={setSelectedField}
          />
        </main>
      </div>

      {/* Hidden File Input for Signature Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png, image/jpeg"
        className="hidden"
      />
    </div>
  );
}

export default App;
