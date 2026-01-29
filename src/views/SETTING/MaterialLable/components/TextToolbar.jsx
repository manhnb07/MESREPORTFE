import React from "react";

export default function TextToolbar({
  selectedElement,
  pushUndo,
  updateElement,
  lineHeight,
  setLineHeight,
  letterSpacing,
  setLetterSpacing,
}) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 border-t border-gray-200 bg-white">
      <select
        value={selectedElement?.type === 'text' ? (selectedElement.fontFamily || 'Arial') : 'Arial'}
        onChange={(e) => {
          if (selectedElement?.type === 'text') {
            pushUndo();
            updateElement(selectedElement.id, { fontFamily: e.target.value });
          }
        }}
        className="border border-gray-300 rounded px-2 py-1 text-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-1 focus:ring-blue-500"
        disabled={selectedElement?.type !== 'text'}
      >
        <option>Arial</option>
        <option>Times New Roman</option>
        <option>Courier New</option>
        <option>Verdana</option>
        <option>Georgia</option>
        <option>Helvetica</option>
      </select>
      <div className="flex items-center border border-gray-300 rounded">
        <input
          type="number"
          value={selectedElement?.type === 'text' ? (selectedElement.fontSize || 9) : 9}
          onChange={(e) => {
            if (selectedElement?.type === 'text') {
              pushUndo();
              updateElement(selectedElement.id, { fontSize: Number(e.target.value) });
            }
          }}
          className="w-12 px-2 py-1 text-sm text-gray-700 focus:outline-none border-0 rounded-l"
          disabled={selectedElement?.type !== 'text'}
        />
        <div className="flex flex-col border-l border-gray-300">
          <button className="px-1 text-xs text-gray-600 hover:bg-gray-100" disabled={selectedElement?.type !== 'text'} onClick={() => {
            if (selectedElement?.type === 'text') {
              pushUndo();
              updateElement(selectedElement.id, { fontSize: (selectedElement.fontSize || 9) + 1 });
            }
          }}>▲</button>
          <button className="px-1 text-xs text-gray-600 hover:bg-gray-100" disabled={selectedElement?.type !== 'text'} onClick={() => {
            if (selectedElement?.type === 'text') {
              pushUndo();
              updateElement(selectedElement.id, { fontSize: Math.max(8, (selectedElement.fontSize || 9) - 1) });
            }
          }}>▼</button>
        </div>
      </div>
      <div className="flex items-center border border-gray-300 rounded">
        <input
          type="number"
          value={lineHeight}
          onChange={(e) => setLineHeight(Number(e.target.value))}
          className="w-12 px-2 py-1 text-sm text-gray-700 focus:outline-none border-0 rounded-l"
        />
        <div className="flex flex-col border-l border-gray-300">
          <button className="px-1 text-xs text-gray-600 hover:bg-gray-100">▲</button>
          <button className="px-1 text-xs text-gray-600 hover:bg-gray-100">▼</button>
        </div>
      </div>
      <div className="flex items-center border border-gray-300 rounded">
        <input
          type="number"
          value={letterSpacing}
          onChange={(e) => setLetterSpacing(Number(e.target.value))}
          className="w-12 px-2 py-1 text-sm text-gray-700 focus:outline-none border-0 rounded-l"
        />
        <div className="flex flex-col border-l border-gray-300">
          <button className="px-1 text-xs text-gray-600 hover:bg-gray-100">▲</button>
          <button className="px-1 text-xs text-gray-600 hover:bg-gray-100">▼</button>
        </div>
      </div>
      <div className="w-px h-6 bg-gray-300 mx-1" />
      <button
        className={`px-3 py-1 rounded border transition-colors ${selectedElement?.type === 'text' && selectedElement?.bold ? 'bg-blue-100 border-blue-300 text-blue-700' : 'border-gray-300 hover:bg-gray-50'}`}
        onClick={() => {
          if (selectedElement?.type === 'text') {
            pushUndo();
            updateElement(selectedElement.id, { bold: !selectedElement.bold });
          }
        }}
        title="Bold"
        disabled={selectedElement?.type !== 'text'}
      >
        <span className="font-bold">B</span>
      </button>
      <button
        className={`px-3 py-1 rounded border transition-colors ${selectedElement?.type === 'text' && selectedElement?.italic ? 'bg-blue-100 border-blue-300 text-blue-700' : 'border-gray-300 hover:bg-gray-50'}`}
        onClick={() => {
          if (selectedElement?.type === 'text') {
            pushUndo();
            updateElement(selectedElement.id, { italic: !selectedElement.italic });
          }
        }}
        title="Italic"
        disabled={selectedElement?.type !== 'text'}
      >
        <span className="italic">I</span>
      </button>
      <button className="px-3 py-1 rounded border border-gray-300 hover:bg-gray-50 transition-colors" title="Strikethrough">
        <span className="line-through">S</span>
      </button>
      <button
        className={`px-3 py-1 rounded border transition-colors ${selectedElement?.type === 'text' && selectedElement?.underline ? 'bg-blue-100 border-blue-300 text-blue-700' : 'border-gray-300 hover:bg-gray-50'}`}
        onClick={() => {
          if (selectedElement?.type === 'text') {
            pushUndo();
            updateElement(selectedElement.id, { underline: !selectedElement.underline });
          }
        }}
        title="Underline"
        disabled={selectedElement?.type !== 'text'}
      >
        <span className="underline">U</span>
      </button>
      <div className="w-px h-6 bg-gray-300 mx-1" />
      <input
        type="color"
        value={selectedElement?.type === 'text' ? (selectedElement?.color || '#000000') : '#000000'}
        onChange={(e) => {
          if (selectedElement?.type === 'text') {
            pushUndo();
            updateElement(selectedElement.id, { color: e.target.value });
          }
        }}
        className="w-8 h-8 border border-gray-300 rounded cursor-pointer"
        title="Text Color"
        disabled={selectedElement?.type !== 'text'}
      />
      <input
        type="color"
        value="#ffffff"
        className="w-8 h-8 border border-gray-300 rounded cursor-pointer opacity-50"
        title="Background Color"
      />
      <div className="w-px h-6 bg-gray-300 mx-1" />
      <button
        className={`px-2 py-1 rounded border transition-colors ${selectedElement?.type === 'text' && selectedElement.align === 'left' ? 'bg-blue-100 border-blue-300' : 'border-gray-300 hover:bg-gray-50'}`}
        onClick={() => {
          if (selectedElement?.type === 'text') {
            pushUndo();
            updateElement(selectedElement.id, { align: 'left' });
          }
        }}
        title="Align Left"
        disabled={selectedElement?.type !== 'text'}
      >
        ⬅
      </button>
      <button
        className={`px-2 py-1 rounded border transition-colors ${selectedElement?.type === 'text' && selectedElement.align === 'center' ? 'bg-blue-100 border-blue-300' : 'border-gray-300 hover:bg-gray-50'}`}
        onClick={() => {
          if (selectedElement?.type === 'text') {
            pushUndo();
            updateElement(selectedElement.id, { align: 'center' });
          }
        }}
        title="Align Center"
        disabled={selectedElement?.type !== 'text'}
      >
        ⬌
      </button>
      <button
        className={`px-2 py-1 rounded border transition-colors ${selectedElement?.type === 'text' && selectedElement.align === 'right' ? 'bg-blue-100 border-blue-300' : 'border-gray-300 hover:bg-gray-50'}`}
        onClick={() => {
          if (selectedElement?.type === 'text') {
            pushUndo();
            updateElement(selectedElement.id, { align: 'right' });
          }
        }}
        title="Align Right"
        disabled={selectedElement?.type !== 'text'}
      >
        ➡
      </button>
    </div>
  );
}

