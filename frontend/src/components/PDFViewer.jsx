import React, { useState, useRef, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import DraggableField from './DraggableField';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Set up worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

const PDFViewer = ({ pdfUrl, fields, onAddField, onUpdateField, onDeleteField, selectedField, onSelectField }) => {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(0);

  // Handle container resize to make PDF responsive
  useEffect(() => {
    const observer = new ResizeObserver(entries => {
      for (let entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('application/react-dnd-type');
    if (!type || !containerRef.current) return;

    // Calculate drop position as percentage
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xPercent = (x / rect.width) * 100;
    const yPercent = (y / rect.height) * 100;

    // Default sizes (approx 15% width, 5% height - adjustable)
    const wPercent = 20;
    const hPercent = 5;

    onAddField({
      type,
      x: Math.max(0, Math.min(100 - wPercent, xPercent)),
      y: Math.max(0, Math.min(100 - hPercent, yPercent)),
      width: wPercent,
      height: hPercent,
      page: pageNumber,
    });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  return (
    <div className="flex-1 bg-gray-100 p-8 overflow-auto flex justify-center relative">
      <div 
        className="relative shadow-lg bg-white"
        style={{ width: '100%', maxWidth: '900px' }}
      >
        <Document
          file={pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          className="flex flex-col items-center"
          loading={<div className="p-10">Loading PDF...</div>}
        >
          <div 
            ref={containerRef} 
            className="relative"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <Page 
              pageNumber={pageNumber} 
              width={containerWidth || 600} // Default before measure
              renderAnnotationLayer={false}
              renderTextLayer={false}
              className="pdf-page"
            />
            
            {/* Overlay Layer for Fields */}
            {fields
              .filter(f => f.page === pageNumber)
              .map(field => (
                <DraggableField
                  key={field.id}
                  field={field}
                  containerRef={containerRef}
                  onUpdate={onUpdateField}
                  onDelete={onDeleteField}
                  isSelected={selectedField === field.id}
                  onSelect={onSelectField}
                />
              ))}
          </div>
        </Document>

        {numPages && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-md flex gap-4 items-center z-50">
            <button 
              disabled={pageNumber <= 1}
              onClick={() => setPageNumber(p => p - 1)}
              className="disabled:opacity-50 hover:text-orange-600"
            >
              Previous
            </button>
            <span className="text-sm font-medium">
              Page {pageNumber} of {numPages}
            </span>
            <button 
              disabled={pageNumber >= numPages}
              onClick={() => setPageNumber(p => p + 1)}
              className="disabled:opacity-50 hover:text-orange-600"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PDFViewer;
