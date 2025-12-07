import React, { useRef, useState, useEffect } from 'react';
import Draggable from 'react-draggable';
import { ResizableBox } from 'react-resizable';
import { X, GripVertical } from 'lucide-react';
import 'react-resizable/css/styles.css';

const DraggableField = ({ field, containerRef, onUpdate, onDelete, isSelected, onSelect }) => {
  const nodeRef = useRef(null);
  
  // Calculate pixel values from percentages based on current container size
  const getPixelValues = () => {
    if (!containerRef.current) return { x: 0, y: 0, w: 100, h: 50 };
    const { offsetWidth, offsetHeight } = containerRef.current;
    return {
      x: (field.x * offsetWidth) / 100,
      y: (field.y * offsetHeight) / 100,
      w: (field.width * offsetWidth) / 100,
      h: (field.height * offsetHeight) / 100,
    };
  };

  const [pixels, setPixels] = useState(getPixelValues());

  // Update pixels when window resizes or field updates
  useEffect(() => {
    setPixels(getPixelValues());
  }, [field, containerRef.current?.offsetWidth]);

  const handleDragStop = (e, data) => {
    if (!containerRef.current) return;
    const { offsetWidth, offsetHeight } = containerRef.current;
    
    // Calculate new percentages
    const newX = (data.x / offsetWidth) * 100;
    const newY = (data.y / offsetHeight) * 100;
    
    onUpdate(field.id, { x: newX, y: newY });
  };

  const handleResizeStop = (e, { size }) => {
    if (!containerRef.current) return;
    const { offsetWidth, offsetHeight } = containerRef.current;
    
    const newW = (size.width / offsetWidth) * 100;
    const newH = (size.height / offsetHeight) * 100;
    
    onUpdate(field.id, { width: newW, height: newH });
  };

  const { x, y, w, h } = pixels;

  return (
    <Draggable
      nodeRef={nodeRef}
      position={{ x, y }}
      onStop={handleDragStop}
      bounds="parent"
      handle=".drag-handle"
    >
      <div 
        ref={nodeRef} 
        className={`absolute cursor-pointer group ${isSelected ? 'z-50' : 'z-10'}`}
        style={{ width: w, height: h }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(field.id);
        }}
      >
        <ResizableBox
          width={w}
          height={h}
          onResizeStop={handleResizeStop}
          draggableOpts={{ enableUserSelectHack: false }}
          minConstraints={[50, 30]}
          maxConstraints={[containerRef.current?.offsetWidth - x, containerRef.current?.offsetHeight - y]}
          handle={
            <span className="react-resizable-handle react-resizable-handle-se absolute bottom-0 right-0 w-4 h-4 cursor-se-resize bg-orange-500 rounded-tl opacity-0 group-hover:opacity-100 transition-opacity" />
          }
        >
          <div 
            className={`w-full h-full border-2 rounded flex flex-col bg-white/80 backdrop-blur-sm transition-colors
              ${isSelected ? 'border-orange-500 shadow-lg ring-2 ring-orange-200' : 'border-gray-400 border-dashed hover:border-orange-400'}
            `}
          >
            {/* Drag Handle */}
            <div className="drag-handle absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-500 text-white rounded p-0.5 cursor-move opacity-0 group-hover:opacity-100 transition-opacity z-20">
              <GripVertical size={12} />
            </div>

            {/* Delete Button */}
            {isSelected && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(field.id);
                }}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 shadow-sm z-20"
              >
                <X size={12} />
              </button>
            )}

            {/* Content Preview */}
            <div className="flex-1 flex items-center justify-center p-2 overflow-hidden text-xs text-gray-500 select-none pointer-events-none">
              {field.type === 'signature' && 'Signature Area'}
              {field.type === 'text' && 'Text Field'}
              {field.type === 'image' && 'Image Area'}
              {field.type === 'date' && 'Date Picker'}
              {field.type === 'checkbox' && '☑'}
              {field.type === 'radio' && '◎'}
            </div>
          </div>
        </ResizableBox>
      </div>
    </Draggable>
  );
};

export default DraggableField;
