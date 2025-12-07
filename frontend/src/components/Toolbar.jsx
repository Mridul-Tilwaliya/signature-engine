import React from 'react';
import { Type, Image, PenTool, Calendar, CheckSquare, Circle } from 'lucide-react';

const TOOLS = [
  { type: 'text', label: 'Text', icon: Type },
  { type: 'image', label: 'Image', icon: Image },
  { type: 'signature', label: 'Signature', icon: PenTool },
  { type: 'date', label: 'Date', icon: Calendar },
  { type: 'checkbox', label: 'Checkbox', icon: CheckSquare },
  { type: 'radio', label: 'Radio', icon: Circle },
];

const Toolbar = () => {
  const handleDragStart = (e, type) => {
    e.dataTransfer.setData('application/react-dnd-type', type);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 p-4 flex flex-col gap-4 h-screen overflow-y-auto shadow-sm z-10">
      <h2 className="text-lg font-bold text-gray-800 mb-2">Feilds</h2>
      <div className="flex flex-col gap-3">
        {TOOLS.map((tool) => (
          <div
            key={tool.type}
            draggable
            onDragStart={(e) => handleDragStart(e, tool.type)}
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 cursor-move hover:bg-orange-50 hover:border-orange-200 transition-colors bg-white shadow-sm"
          >
            <tool.icon className="w-5 h-5 text-gray-600" />
            <span className="text-gray-700 font-medium">{tool.label}</span>
          </div>
        ))}
      </div>
      
      <div className="mt-auto p-4 bg-gray-50 rounded-lg text-sm text-gray-500">
        <p>Drag feilds onto the PDF document to place them.</p>
      </div>
    </div>
  );
};

export default Toolbar;
