import React, { useState } from 'react';
import { Download, Save } from 'lucide-react';

const Header = ({ onSign, isSigning, hasSignatureField }) => {
  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-20 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center text-white font-bold">
          S
        </div>
        <h1 className="text-xl font-bold text-gray-800">Signiture Engine</h1>
      </div>
      
      <div className="flex items-center gap-4">
        <button 
          onClick={onSign}
          disabled={!hasSignatureField || isSigning}
          className={`
            flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors
            ${!hasSignatureField 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
              : 'bg-orange-600 text-white hover:bg-orange-700 shadow-md hover:shadow-lg'}
          `}
        >
          {isSigning ? (
            <span>Signing...</span>
          ) : (
            <>
              <Save size={18} />
              <span>Sign Doc</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};

export default Header;
