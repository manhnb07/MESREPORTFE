import React from "react";
import {
  ArrowsPointingOutIcon,
  MinusIcon,
  PlusIcon,
  HandRaisedIcon,
  QuestionMarkCircleIcon,
} from "@heroicons/react/24/outline";

export default function BottomToolbar({ zoom, setZoom }) {
  return (
    <div className="bg-white border-t border-gray-200 px-4 py-2 flex items-center justify-center gap-3 mb-4">
      <button
        className="p-2 hover:bg-gray-100 rounded transition-colors"
        onClick={() => setZoom(100)}
        title="Fit to screen"
      >
        <ArrowsPointingOutIcon className="w-5 h-5 text-gray-700" />
      </button>
      <button
        className="p-1.5 hover:bg-gray-100 rounded transition-colors"
        onClick={() => setZoom(Math.max(50, zoom - 10))}
        title="Zoom Out"
      >
        <MinusIcon className="w-5 h-5 text-gray-700" />
      </button>
      <div className="flex items-center gap-2 min-w-[500px]">
        <input
          type="range"
          min="50"
          max="200"
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-teal-500"
          style={{
            background: `linear-gradient(to right, #14b8a6 0%, #14b8a6 ${((zoom - 50) / 150) * 100}%, #e5e7eb ${((zoom - 50) / 150) * 100}%, #e5e7eb 100%)`
          }}
        />
      </div>
      <button
        className="p-1.5 hover:bg-gray-100 rounded transition-colors"
        onClick={() => setZoom(Math.min(200, zoom + 10))}
        title="Zoom In"
      >
        <PlusIcon className="w-4 h-4 text-gray-700" />
      </button>
      <div className="w-px h-6 bg-gray-300 mx-1" />
      <button className="p-2 hover:bg-gray-100 rounded transition-colors" title="Pan">
        <HandRaisedIcon className="w-5 h-5 text-gray-700" />
      </button>
      <button className="p-2 hover:bg-gray-100 rounded transition-colors" title="Help">
        <QuestionMarkCircleIcon className="w-5 h-5 text-gray-700" />
      </button>
    </div>
  );
}

