import React from "react";
import {
  Bars3Icon,
  QrCodeIcon,
  PhotoIcon,
  MinusIcon,
  RectangleStackIcon,
  TableCellsIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";

export default function LeftSidebar({ addElement, fileInputRef, handleImageUpload }) {
  return (
    <div className="bg-white border-r border-gray-200 overflow-y-auto w-[240px]">
      <div className="p-2 border-b border-gray-200 bg-gray-50">
        <h3 className="text-sm font-semibold text-gray-800">Elements</h3>
      </div>
      <div className="p-0 space-y-2">
        <button
          className="w-full text-left px-3 py-2.5 rounded-md hover:bg-blue-50 hover:border-blue-200 border border-transparent transition-all flex items-center gap-3 text-sm font-medium text-gray-800"
          onClick={() => addElement('text')}
        >
          <span className="text-2xl font-bold text-blue-600">A</span>
          <span className="text-sm">Text</span>
        </button>
        <button
          className="w-full text-left px-3 py-2.5 rounded-md hover:bg-blue-50 hover:border-blue-200 border border-transparent transition-all flex items-center gap-3 text-sm font-medium text-gray-800"
          onClick={() => addElement('barcode')}
        >
          <Bars3Icon className="w-6 h-6 text-blue-600" />
          <span className="text-sm">Barcode</span>
        </button>
        <button
          className="w-full text-left px-3 py-2.5 rounded-md hover:bg-blue-50 hover:border-blue-200 border border-transparent transition-all flex items-center gap-3 text-sm font-medium text-gray-800"
          onClick={() => addElement('qrcode')}
        >
          <QrCodeIcon className="w-6 h-6 text-blue-600" />
          <span className="text-sm">QR code</span>
        </button>
        <button
          className="w-full text-left px-3 py-2.5 rounded-md hover:bg-blue-50 hover:border-blue-200 border border-transparent transition-all flex items-center gap-3 text-sm font-medium text-gray-800"
          onClick={() => fileInputRef.current?.click()}
        >
          <PhotoIcon className="w-6 h-6 text-blue-600" />
          <span className="text-sm">Image</span>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageUpload}
        />
        <button
          className="w-full text-left px-3 py-2.5 rounded-md hover:bg-blue-50 hover:border-blue-200 border border-transparent transition-all flex items-center gap-3 text-sm font-medium text-gray-800"
          onClick={() => addElement('line')}
        >
          <MinusIcon className="w-6 h-6 text-blue-600" />
          <span className="text-sm">Line</span>
        </button>
        <button
          className="w-full text-left px-3 py-2.5 rounded-md hover:bg-blue-50 hover:border-blue-200 border border-transparent transition-all flex items-center gap-3 text-sm font-medium text-gray-800"
          onClick={() => addElement('rect')}
        >
          <RectangleStackIcon className="w-6 h-6 text-blue-600" />
          <span className="text-sm">Rectangle</span>
        </button>
        <button
          className="w-full text-left px-3 py-2.5 rounded-md hover:bg-blue-50 hover:border-blue-200 border border-transparent transition-all flex items-center gap-3 text-sm font-medium text-gray-800"
          onClick={() => addElement('table')}
        >
          <TableCellsIcon className="w-6 h-6 text-blue-600" />
          <span className="text-sm">Table</span>
        </button>
        <button
          className="w-full text-left px-3 py-2.5 rounded-md hover:bg-blue-50 hover:border-blue-200 border border-transparent transition-all flex items-center gap-3 text-sm font-medium text-gray-800"
          onClick={() => addElement('time')}
        >
          <ClockIcon className="w-6 h-6 text-blue-600" />
          <span className="text-sm">Time</span>
        </button>
        <button
          className="w-full text-left px-3 py-2.5 rounded-md hover:bg-blue-50 hover:border-blue-200 border border-transparent transition-all flex items-center gap-3 text-sm font-medium text-gray-800"
          onClick={() => addElement('excel')}
        >
          <TableCellsIcon className="w-6 h-6 text-blue-600" />
          <span className="text-sm">Excel</span>
        </button>
      </div>
    </div>
  );
}
