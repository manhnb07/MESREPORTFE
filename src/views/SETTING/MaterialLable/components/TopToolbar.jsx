import React from "react";
import {
  DocumentPlusIcon,
  ArrowDownTrayIcon,
  ArrowUturnLeftIcon,
  ArrowUturnRightIcon,
  TrashIcon,
  DocumentDuplicateIcon,
  Cog6ToothIcon,
  LockClosedIcon,
  ArrowPathIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
  ArrowsPointingInIcon,
  ArrowsPointingOutIcon,
  FolderIcon,
  PrinterIcon,
} from "@heroicons/react/24/outline";

export default function TopToolbar({
  pushUndo,
  setElements,
  setSelectedId,
  selectedElement,
  onSaveTemplate,
  onLoadTemplate,
  onPrint,
  labelWidth,
  labelHeight,
  setLabelWidth,
  setLabelHeight,
  undoStack,
  redoStack,
  handleUndo,
  handleRedo,
  zoom,
  setZoom,
  unit,
  setUnit,
}) {
  return (
    <div className="bg-white border-b border-gray-200 mt-4">
      <div className="flex items-center gap-1 px-3 py-2 bg-gray-50">
        <button
          className="p-2 hover:bg-gray-100 rounded transition-colors text-slate-600 hover:text-slate-900"
          onClick={() => { pushUndo(); setElements([]); setSelectedId(null); }}
          title="New"
        >
          <DocumentPlusIcon className="w-5 h-5" />
        </button>
        <button
          className="p-2 hover:bg-gray-100 rounded transition-colors text-slate-600 hover:text-slate-900"
          onClick={onSaveTemplate}
          title="Save"
        >
          <ArrowDownTrayIcon className="w-5 h-5" />
        </button>
        <button 
          className="p-2 hover:bg-gray-100 rounded transition-colors text-slate-600 hover:text-slate-900" 
          title="Settings"
          onClick={() => {
            const width = prompt('Label Width (pixels):', labelWidth);
            if (width && !isNaN(width) && Number(width) > 0) {
              setLabelWidth(Number(width));
            }
            const height = prompt('Label Height (pixels):', labelHeight);
            if (height && !isNaN(height) && Number(height) > 0) {
              setLabelHeight(Number(height));
            }
          }}
        >
          <Cog6ToothIcon className="w-5 h-5" />
        </button>
        <button
          className="p-2 hover:bg-gray-100 rounded transition-colors text-slate-600 hover:text-slate-900"
          onClick={onLoadTemplate}
          title="Open"
        >
          <FolderIcon className="w-5 h-5" />
        </button>
        <button
          className="p-2 hover:bg-gray-100 rounded transition-colors text-slate-600 hover:text-slate-900"
          onClick={onPrint}
          title="Print"
        >
          <PrinterIcon className="w-5 h-5" />
        </button>
        <button
          className="p-2 hover:bg-gray-100 rounded transition-colors text-slate-600 hover:text-slate-900"
          onClick={() => {
            if (selectedElement) {
              pushUndo();
              setElements(s => s.filter(x => x.id === selectedElement.id));
              setSelectedId(null);
            }
          }}
          title="Delete"
        >
          <TrashIcon className="w-5 h-5" />
        </button>
        <button
          className="p-2 hover:bg-gray-100 rounded transition-colors text-slate-600 hover:text-slate-900"
          onClick={() => {
            if (selectedElement) {
              pushUndo();
              setElements(s => s.concat([{ ...selectedElement, id: Date.now(), x: selectedElement.x + 20, y: selectedElement.y + 20 }]));
            }
          }}
          title="Copy"
        >
          <DocumentDuplicateIcon className="w-5 h-5" />
        </button>
        <button
          className={`p-2 rounded transition-colors ${undoStack.length > 0 ? 'hover:bg-gray-100 text-slate-900' : 'opacity-40 cursor-not-allowed text-slate-400'}`}
          onClick={handleUndo}
          disabled={undoStack.length === 0}
          title="Undo"
        >
          <ArrowUturnLeftIcon className="w-5 h-5" />
        </button>
        <button
          className={`p-2 rounded transition-colors ${redoStack.length > 0 ? 'hover:bg-gray-100 text-slate-900' : 'opacity-40 cursor-not-allowed text-slate-400'}`}
          onClick={handleRedo}
          disabled={redoStack.length === 0}
          title="Redo"
        >
          <ArrowUturnRightIcon className="w-5 h-5" />
        </button>
        <div className="w-px h-6 bg-gray-300 mx-1" />
        {/* Unit switcher */}
        <select
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="ml-1 px-2 py-1 rounded border border-gray-300 text-sm bg-white"
          title="Units"
        >
          <option value="px">px</option>
          <option value="in">in</option>
          <option value="mm">mm</option>
        </select>
        <button className="p-2 hover:bg-gray-200 rounded transition-colors" title="Lock">
          <LockClosedIcon className="w-5 h-5 text-gray-700" />
        </button>
        <button className="p-2 hover:bg-gray-200 rounded transition-colors" title="Refresh">
          <ArrowPathIcon className="w-5 h-5 text-gray-700" />
        </button>
        <div className="w-px h-6 bg-gray-300 mx-1" />
        <button
          className="p-2 hover:bg-gray-200 rounded transition-colors"
          onClick={() => setZoom(Math.max(50, zoom - 10))}
          title="Zoom Out"
        >
          <ArrowsPointingInIcon className="w-5 h-5 text-gray-700" />
        </button>
        <button
          className="p-2 hover:bg-gray-200 rounded transition-colors"
          onClick={() => setZoom(Math.min(200, zoom + 10))}
          title="Zoom In"
        >
          <ArrowsPointingOutIcon className="w-5 h-5 text-gray-700" />
        </button>
        <div className="w-px h-6 bg-gray-300 mx-1" />
        <button className="p-2 hover:bg-gray-200 rounded transition-colors" title="Previous">
          <ChevronLeftIcon className="w-5 h-5 text-gray-700" />
        </button>
        <button className="p-2 hover:bg-gray-200 rounded transition-colors" title="Next">
          <ChevronRightIcon className="w-5 h-5 text-gray-700" />
        </button>
        <button className="p-2 hover:bg-gray-200 rounded transition-colors" title="First">
          <ChevronDoubleLeftIcon className="w-5 h-5 text-gray-700" />
        </button>
        <button className="p-2 hover:bg-gray-200 rounded transition-colors" title="Last">
          <ChevronDoubleRightIcon className="w-5 h-5 text-gray-700" />
        </button>
      </div>
    </div>
  );
}

