import React from "react";
import { Cog6ToothIcon, TrashIcon, DocumentDuplicateIcon } from "@heroicons/react/24/outline";

export default function AttributesPanel({
  unit,
  labelWidth,
  labelHeight,
  setLabelWidth,
  setLabelHeight,
  elements,
  selectedId,
  selectedElement,
  setSelectedId,
  updateElement,
  pushUndo,
  setElements,
  snapValue,
}) {
  return (
    <div className="bg-white border-l border-gray-200 overflow-y-auto w-[300px]">
      <div className="p-3 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white sticky top-0 z-10">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-800">Attributes</h3>
        </div>
        {/* Label Size Settings */}
        <div className="bg-blue-50 rounded-md p-2 border border-blue-200">
          <label className="block text-xs font-semibold text-gray-700 mb-1.5">Label Size</label>
          <div className="grid grid-cols-2 gap-1.5">
            <div>
              <label className="text-xs text-gray-600 block mb-0.5">Width</label>
              <input
                type="number"
                value={labelWidth}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val > 0) setLabelWidth(val);
                }}
                className="w-full border border-gray-300 rounded px-1.5 py-1 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                min="100"
                step="10"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 block mb-0.5">Height</label>
              <input
                type="number"
                value={labelHeight}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val > 0) setLabelHeight(val);
                }}
                className="w-full border border-gray-300 rounded px-1.5 py-1 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                min="100"
                step="10"
              />
            </div>
          </div>
        </div>
      </div>
      {!selectedId && (
        <div className="p-8 text-center">
          <div className="text-gray-400 mb-2">
            <Cog6ToothIcon className="w-12 h-12 mx-auto opacity-50" />
          </div>
          <p className="text-sm text-gray-500">Select an element to edit properties</p>
        </div>
      )}
      {selectedId && selectedElement && (
        <div className="p-3 space-y-3">
          {/* Layers panel */}
          <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-200">
            <label className="block text-xs font-semibold text-gray-700 mb-2">Layers</label>
            <div className="space-y-1 max-h-40 overflow-auto">
              {elements.map((ly) => (
                <div key={ly.id} className={`flex items-center justify-between text-xs px-2 py-1 rounded ${selectedId === ly.id ? 'bg-blue-50' : 'bg-white'}`}>
                  <button className="text-left flex-1 truncate" onClick={() => setSelectedId(ly.id)} title={ly.type}>
                    {ly.type} #{ly.id}
                  </button>
                  <div className="flex items-center gap-1">
                    <button className="px-1 border rounded" onClick={() => {
                      const idx = elements.findIndex(e => e.id === ly.id);
                      if (idx > 0) {
                        const copy = [...elements];
                        const tmp = copy[idx - 1]; copy[idx - 1] = copy[idx]; copy[idx] = tmp;
                        setElements(copy);
                      }
                    }} title="Up">↑</button>
                    <button className="px-1 border rounded" onClick={() => {
                      const idx = elements.findIndex(e => e.id === ly.id);
                      if (idx < elements.length - 1) {
                        const copy = [...elements];
                        const tmp = copy[idx + 1]; copy[idx + 1] = copy[idx]; copy[idx] = tmp;
                        setElements(copy);
                      }
                    }} title="Down">↓</button>
                    <button className={`px-1 border rounded ${ly.hidden ? 'bg-gray-200' : ''}`} onClick={() => updateElement(ly.id, { hidden: !ly.hidden })} title="Show/Hide">{ly.hidden ? '👁‍🗨' : '👁'}</button>
                    <button className={`px-1 border rounded ${ly.locked ? 'bg-gray-200' : ''}`} onClick={() => updateElement(ly.id, { locked: !ly.locked })} title="Lock/Unlock">{ly.locked ? '🔒' : '🔓'}</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rectangle shape options */}
          {selectedElement.type === 'rect' && (
            <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-200">
              <label className="block text-xs font-semibold text-gray-700 mb-2">Rectangle Shape</label>
              <select
                value={selectedElement.shape || 'rect'}
                onChange={(e) => {
                  const shape = e.target.value;
                  pushUndo();
                  // For circle/square keep width=height
                  if (shape === 'square' || shape === 'circle') {
                    const side = Math.max(selectedElement.w, selectedElement.h);
                    updateElement(selectedElement.id, { shape, w: side, h: side, borderRadius: shape === 'circle' ? Math.round(side / 2) : 0 });
                  } else if (shape === 'ellipse') {
                    updateElement(selectedElement.id, { shape, borderRadius: Math.round(Math.min(selectedElement.w, selectedElement.h) / 2) });
                  } else {
                    updateElement(selectedElement.id, { shape, borderRadius: 0 });
                  }
                }}
                className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="rect">Rectangle</option>
                <option value="square">Square</option>
                <option value="circle">Circle</option>
                <option value="ellipse">Ellipse</option>
              </select>
            </div>
          )}
          {/* Position and Size - Compact Grid */}
          <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-200">
            <label className="block text-xs font-semibold text-gray-700 mb-2">Position & Size</label>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-600 block mb-1">X</label>
                <input
                  type="number"
                  step="0.01"
                  value={(selectedElement.x / 96).toFixed(2)}
                  onChange={(e) => {
                    pushUndo();
                    updateElement(selectedElement.id, { x: snapValue(Number(e.target.value) * 96) });
                  }}
                  className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">Y</label>
                <input
                  type="number"
                  step="0.01"
                  value={(selectedElement.y / 96).toFixed(2)}
                  onChange={(e) => {
                    pushUndo();
                    updateElement(selectedElement.id, { y: snapValue(Number(e.target.value) * 96) });
                  }}
                  className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">W</label>
                <input
                  type="number"
                  step="0.01"
                  value={(selectedElement.w / 96).toFixed(2)}
                  onChange={(e) => {
                    pushUndo();
                    updateElement(selectedElement.id, { w: snapValue(Number(e.target.value) * 96) });
                  }}
                  className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs text-gray-600 block mb-1">H</label>
                <input
                  type="number"
                  step="0.01"
                  value={(selectedElement.h / 96).toFixed(2)}
                  onChange={(e) => {
                    pushUndo();
                    updateElement(selectedElement.id, { h: snapValue(Number(e.target.value) * 96) });
                  }}
                  className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Text-specific properties */}
          {selectedElement.type === 'text' && (
            <>
              <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-200">
                <label className="block text-xs font-semibold text-gray-700 mb-2">Font</label>
                <select
                  value={selectedElement.fontFamily || 'Arial'}
                  onChange={(e) => {
                    pushUndo();
                    updateElement(selectedElement.id, { fontFamily: e.target.value });
                  }}
                  className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option>Arial</option>
                  <option>Times New Roman</option>
                  <option>Courier New</option>
                  <option>Verdana</option>
                  <option>Georgia</option>
                  <option>Helvetica</option>
                </select>
              </div>
              <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-200">
                <label className="block text-xs font-semibold text-gray-700 mb-2">Font Size</label>
                <input
                  type="number"
                  value={selectedElement.fontSize || 18}
                  onChange={(e) => {
                    pushUndo();
                    updateElement(selectedElement.id, { fontSize: Number(e.target.value) });
                  }}
                  className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">Text Formatting</label>
                <div className="flex gap-2">
                  <button
                    className={`flex-1 px-3 py-2 rounded-lg border transition-colors font-bold ${selectedElement.bold ? 'bg-blue-100 border-blue-300 text-blue-700' : 'bg-white hover:bg-gray-50'}`}
                    onClick={() => {
                      pushUndo();
                      updateElement(selectedElement.id, { bold: !selectedElement.bold });
                    }}
                    title="Bold"
                  >
                    B
                  </button>
                  <button
                    className={`flex-1 px-3 py-2 rounded-lg border transition-colors italic ${selectedElement.italic ? 'bg-blue-100 border-blue-300 text-blue-700' : 'bg-white hover:bg-gray-50'}`}
                    onClick={() => {
                      pushUndo();
                      updateElement(selectedElement.id, { italic: !selectedElement.italic });
                    }}
                    title="Italic"
                  >
                    I
                  </button>
                  <button
                    className={`flex-1 px-3 py-2 rounded-lg border transition-colors underline ${selectedElement.underline ? 'bg-blue-100 border-blue-300 text-blue-700' : 'bg-white hover:bg-gray-50'}`}
                    onClick={() => {
                      pushUndo();
                      updateElement(selectedElement.id, { underline: !selectedElement.underline });
                    }}
                    title="Underline"
                  >
                    U
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">Text Align</label>
                <div className="flex gap-2">
                  <button
                    className={`flex-1 px-3 py-2 rounded-lg border transition-colors ${selectedElement.align === 'left' ? 'bg-blue-100 border-blue-300 text-blue-700' : 'bg-white hover:bg-gray-50'}`}
                    onClick={() => {
                      pushUndo();
                      updateElement(selectedElement.id, { align: 'left' });
                    }}
                    title="Align Left"
                  >
                    ⬅
                  </button>
                  <button
                    className={`flex-1 px-3 py-2 rounded-lg border transition-colors ${selectedElement.align === 'center' ? 'bg-blue-100 border-blue-300 text-blue-700' : 'bg-white hover:bg-gray-50'}`}
                    onClick={() => {
                      pushUndo();
                      updateElement(selectedElement.id, { align: 'center' });
                    }}
                    title="Align Center"
                  >
                    ⬌
                  </button>
                  <button
                    className={`flex-1 px-3 py-2 rounded-lg border transition-colors ${selectedElement.align === 'right' ? 'bg-blue-100 border-blue-300 text-blue-700' : 'bg-white hover:bg-gray-50'}`}
                    onClick={() => {
                      pushUndo();
                      updateElement(selectedElement.id, { align: 'right' });
                    }}
                    title="Align Right"
                  >
                    ➡
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-2">Text Color</label>
                <input
                  type="color"
                  value={selectedElement.color || '#000000'}
                  onChange={(e) => {
                    pushUndo();
                    updateElement(selectedElement.id, { color: e.target.value });
                  }}
                  className="w-full h-10 border rounded-lg cursor-pointer"
                />
              </div>
            </>
          )}

          {/* Color for other elements */}
          {(selectedElement.type === 'line' || selectedElement.type === 'rect') && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-2">
                {selectedElement.type === 'line' ? 'Line Color' : 'Fill Color'}
              </label>
              <input
                type="color"
                value={selectedElement.color || '#000000'}
                onChange={(e) => {
                  pushUndo();
                  updateElement(selectedElement.id, { color: e.target.value });
                }}
                className="w-full h-10 border rounded-lg cursor-pointer"
              />
            </div>
          )}

          {/* Data type */}
          <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-200">
            <label className="block text-xs font-semibold text-gray-700 mb-2">Data Source</label>
            <select
              value={selectedElement.dataType || 'manual'}
              onChange={(e) => {
                pushUndo();
                updateElement(selectedElement.id, { dataType: e.target.value });
              }}
              className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="manual">Manual input</option>
              <option value="variable">Variable</option>
              <option value="csv">CSV / Excel</option>
            </select>
          </div>

          {/* Content */}
          <div className="bg-gray-50 rounded-lg p-2.5 border border-gray-200">
            <label className="block text-xs font-semibold text-gray-700 mb-2">Content</label>
            {selectedElement.type === 'time' ? (
              <input
                type="text"
                value={selectedElement.format || 'YYYY-MM-DD HH:mm:ss'}
                onChange={(e) => {
                  pushUndo();
                  updateElement(selectedElement.id, { format: e.target.value });
                }}
                className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Format: YYYY-MM-DD HH:mm:ss"
              />
            ) : (selectedElement.type === 'text' || selectedElement.type === 'barcode' || selectedElement.type === 'qrcode' || selectedElement.type === 'excel') ? (
              <textarea
                value={selectedElement.content || ''}
                onChange={(e) => {
                  pushUndo();
                  updateElement(selectedElement.id, { content: e.target.value });
                }}
                rows={3}
                className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                placeholder="Enter content..."
              />
            ) : null}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2 border-t border-gray-200">
            <button
              className="flex-1 px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors flex items-center justify-center gap-1.5 text-xs font-medium shadow-sm"
              onClick={() => {
                pushUndo();
                setElements(s => s.filter(x => x.id !== selectedElement.id));
                setSelectedId(null);
              }}
            >
              <TrashIcon className="w-4 h-4" />
              <span>Delete</span>
            </button>
            <button
              className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors flex items-center justify-center gap-1.5 text-xs font-medium shadow-sm"
              onClick={() => {
                pushUndo();
                setElements(s => s.concat([{ ...selectedElement, id: Date.now(), x: selectedElement.x + 20, y: selectedElement.y + 20 }]));
              }}
            >
              <DocumentDuplicateIcon className="w-4 h-4" />
              <span>Duplicate</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
