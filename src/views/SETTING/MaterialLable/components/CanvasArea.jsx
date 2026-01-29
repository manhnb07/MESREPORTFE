import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Rnd } from "react-rnd";

export default function CanvasArea({
  labelWidth,
  labelHeight,
  zoom,
  unit,
  unitToPx,
  pxToUnit,
  showGrid,
  gridSize,
  canvasRef,
  guides,
  setGuides,
  elements,
  selectedId,
  setSelectedId,
  updateElement,
  pushUndo,
  snapValue,
  renderElementContent,
}) {
  const [mousePos, setMousePos] = useState({ x: null, y: null });
  const [rulerMousePos, setRulerMousePos] = useState({ x: null, y: null });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartPos, setDragStartPos] = useState(null);
  const [snapPoints, setSnapPoints] = useState({ x: [], y: [] });
  const canvasContainerRef = useRef(null);
  const horizontalRulerRef = useRef(null);
  const verticalRulerRef = useRef(null);

  // Calculate dynamic step based on zoom level - more intelligent
  const getStepSize = useCallback(() => {
    const zoomFactor = zoom / 100;
    if (zoom < 30) {
      return unit === 'px' ? 500 : unit === 'in' ? 5.0 : 50;
    } else if (zoom < 50) {
      return unit === 'px' ? 200 : unit === 'in' ? 2.0 : 20;
    } else if (zoom < 75) {
      return unit === 'px' ? 100 : unit === 'in' ? 1.0 : 10;
    } else if (zoom < 125) {
      return unit === 'px' ? 50 : unit === 'in' ? 0.5 : 5;
    } else if (zoom < 175) {
      return unit === 'px' ? 25 : unit === 'in' ? 0.25 : 2.5;
    } else {
      return unit === 'px' ? 10 : unit === 'in' ? 0.1 : 1;
    }
  }, [unit, zoom]);

  const majorStep = useMemo(() => getStepSize(), [getStepSize]);
  const minorStep = useMemo(() => majorStep / (zoom > 150 ? 5 : 10), [majorStep, zoom]);

  // Calculate snap points from all elements
  useEffect(() => {
    const xPoints = new Set([0, labelWidth / 2, labelWidth]);
    const yPoints = new Set([0, labelHeight / 2, labelHeight]);
    
    elements.forEach(el => {
      xPoints.add(el.x);
      xPoints.add(el.x + el.w);
      xPoints.add(el.x + el.w / 2);
      yPoints.add(el.y);
      yPoints.add(el.y + el.h);
      yPoints.add(el.y + el.h / 2);
    });
    
    setSnapPoints({
      x: Array.from(xPoints).sort((a, b) => a - b),
      y: Array.from(yPoints).sort((a, b) => a - b),
    });
  }, [elements, labelWidth, labelHeight]);

  // Handle mouse move on canvas - optimized with requestAnimationFrame
  useEffect(() => {
    let rafId = null;
    
    const handleMouseMove = (e) => {
      if (rafId) cancelAnimationFrame(rafId);
      
      rafId = requestAnimationFrame(() => {
        const canvasContainer = canvasContainerRef.current;
        if (!canvasContainer) return;

        const canvasElement = canvasContainer.querySelector('.canvas-scroll-area');
        if (!canvasElement) return;

        const canvasInner = canvasElement.querySelector('.bg-white.shadow-md');
        if (!canvasInner) return;

        const innerRect = canvasInner.getBoundingClientRect();
        const scale = Math.min(zoom / 100, 1);

        // Calculate mouse position relative to canvas (accounting for transform scale)
        const x = (e.clientX - innerRect.left) / scale;
        const y = (e.clientY - innerRect.top) / scale;

        // Update mouse position (allow negative values for rulers)
        setMousePos({ x, y });
        
        // Update ruler mouse position (accounting for zoom and 24px offset for ruler)
        const scaledX = (x * (zoom / 100)) + 24;
        const scaledY = (y * (zoom / 100)) + 24;
        setRulerMousePos({ x: scaledX, y: scaledY });
      });
    };

    const handleMouseLeave = () => {
      if (rafId) cancelAnimationFrame(rafId);
      setMousePos({ x: null, y: null });
      setRulerMousePos({ x: null, y: null });
    };

    const canvasContainer = canvasContainerRef.current;
    if (canvasContainer) {
      canvasContainer.addEventListener('mousemove', handleMouseMove, { passive: true });
      canvasContainer.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (canvasContainer) {
        canvasContainer.removeEventListener('mousemove', handleMouseMove);
        canvasContainer.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [labelWidth, labelHeight, zoom]);

  // Get selected element position for ruler indicators
  const selectedElement = elements.find(el => el.id === selectedId);
  const selectedX = selectedElement ? (selectedElement.x * (zoom / 100)) + 24 : null;
  const selectedY = selectedElement ? (selectedElement.y * (zoom / 100)) + 24 : null;
  const selectedW = selectedElement ? selectedElement.w * (zoom / 100) : null;
  const selectedH = selectedElement ? selectedElement.h * (zoom / 100) : null;

  return (
    <div ref={canvasContainerRef} className="flex-1 flex flex-col overflow-hidden bg-gray-50 relative">
      {/* Corner indicator */}
      <div className="absolute top-0 left-0 w-12 h-8 bg-gradient-to-br from-gray-100 to-gray-200 border-r-2 border-b-2 border-gray-400 z-40 flex items-center justify-center">
        <div className="text-[8px] font-bold text-gray-600 select-none">
          {unit.toUpperCase()}
        </div>
      </div>
      
      {/* Horizontal Ruler - Always visible */}
      <div 
        ref={horizontalRulerRef}
        className="h-8 bg-gradient-to-b from-gray-50 to-white border-b-2 border-gray-400 flex-shrink-0 overflow-x-auto relative ml-12"
        style={{ 
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        }}
        onScroll={(e) => {
          const canvasScroll = e.target.parentElement?.querySelector('.canvas-scroll-area');
          if (canvasScroll) canvasScroll.scrollLeft = e.target.scrollLeft;
        }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left;
          setRulerMousePos(prev => ({ ...prev, x }));
        }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const clickX = e.clientX - rect.left - 24;
          const actualX = (clickX / (zoom / 100));
          if (selectedElement && actualX >= 0 && actualX <= labelWidth) {
            pushUndo();
            updateElement(selectedElement.id, { x: snapValue(actualX) });
          }
        }}
      >
        <style>{`
          .ruler-horizontal::-webkit-scrollbar { display: none; }
        `}</style>
        <div className="ruler-horizontal h-full relative bg-gradient-to-b from-gray-50 to-white" style={{ minWidth: `${labelWidth * (zoom / 100)}px` }}>
          {/* Major ticks and numbers by selected unit - including negative values */}
          {useMemo(() => {
            const totalPx = labelWidth * (zoom / 100);
            const items = [];
            // Start from negative values
            const startVal = -majorStep * 3;
            const endVal = Math.ceil(pxToUnit(labelWidth)) + majorStep * 3;
            
            for (let uval = startVal; uval <= endVal; uval += majorStep) {
              const px = unitToPx(uval) * (zoom / 100);
              const isZero = Math.abs(uval) < 0.01;
              const isSnapPoint = snapPoints.x.some(sp => Math.abs(sp - unitToPx(uval)) < 1);
              
              items.push(
                <div key={`maj-${uval}`} className="absolute top-0 left-0" style={{ left: `${px + 24}px` }}>
                  <div
                    className={`absolute ${isZero ? 'bg-blue-600' : isSnapPoint ? 'bg-indigo-500' : 'bg-gray-800'}`}
                    style={{ 
                      width: `${Math.max(1.5, 2.5 * Math.min(zoom / 100, 1))}px`, 
                      height: `${Math.max(8, 12 * Math.min(zoom / 100, 1))}px`, 
                      top: 0, 
                      borderRadius: '0 0 2px 2px',
                      boxShadow: isZero ? '0 1px 2px rgba(37, 99, 235, 0.3)' : 'none'
                    }}
                  />
                  <div
                    className={`absolute select-none whitespace-nowrap font-semibold ${isZero ? 'text-blue-700' : 'text-gray-900'}`}
                    style={{ 
                      top: `${Math.max(10, 14 * Math.min(zoom / 100, 1))}px`, 
                      left: '50%', 
                      transform: 'translateX(-50%)', 
                      fontSize: `${Math.max(10, 12 * Math.min(zoom / 100, 1))}px`,
                      lineHeight: '1.2',
                      textShadow: '0 1px 2px rgba(255, 255, 255, 0.8)'
                    }}
                  >
                    {unit === 'px' ? `${Math.round(uval)}` : unit === 'in' ? uval.toFixed(1) : Math.round(uval)}
                  </div>
                </div>
              );
            }
            // Minor ticks - including negative values
            for (let uval = startVal; uval <= endVal; uval += minorStep) {
              if (Math.abs(uval % majorStep) < 1e-6) continue;
              const px = unitToPx(uval) * (zoom / 100);
              items.push(
                <div 
                  key={`min-${uval}`} 
                  className="absolute top-0 bg-gray-400" 
                  style={{ 
                    left: `${px + 24}px`, 
                    width: '0.5px', 
                    height: `${Math.max(3, 5 * Math.min(zoom / 100, 1))}px`,
                    opacity: 0.7
                  }} 
                />
              );
            }
            return items;
          }, [majorStep, minorStep, labelWidth, unit, unitToPx, pxToUnit, zoom, snapPoints.x])}
          
          {/* Snap point indicators */}
          {snapPoints.x.map((sp, idx) => {
            const px = (sp * (zoom / 100)) + 24;
            if (px < 0 || px > labelWidth * (zoom / 100) + 50) return null;
            return (
              <div
                key={`snap-x-${idx}`}
                className="absolute top-0 pointer-events-none z-5"
                style={{ left: `${px}px` }}
              >
                <div className="absolute bg-indigo-400 w-px h-full opacity-30" />
              </div>
            );
          })}
          
          {/* Mouse position indicator - Enhanced */}
          {rulerMousePos.x !== null && mousePos.x !== null && (
            <div
              className="absolute top-0 pointer-events-none z-30 transition-all duration-75"
              style={{ left: `${rulerMousePos.x}px` }}
            >
              <div className="absolute bg-blue-600 w-0.5 h-full shadow-lg shadow-blue-500/50" />
              <div className="absolute top-0 left-0 bg-gradient-to-b from-blue-600 to-blue-700 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-b-md whitespace-nowrap transform -translate-x-1/2 shadow-md border-t border-blue-800/30">
                {unit === 'px' 
                  ? `${Math.round(mousePos.x)}` 
                  : unit === 'in' 
                    ? pxToUnit(mousePos.x).toFixed(2) 
                    : pxToUnit(mousePos.x, 'mm').toFixed(1)}
                <span className="ml-1 text-[8px] opacity-75">{unit}</span>
              </div>
            </div>
          )}

          {/* Selected element indicators - Enhanced */}
          {selectedX !== null && (
            <>
              <div
                className="absolute top-0 pointer-events-none z-15 transition-all duration-200"
                style={{ left: `${selectedX}px` }}
              >
                <div className="absolute bg-gradient-to-b from-orange-500 to-orange-600 w-1 h-full opacity-80 shadow-lg shadow-orange-500/40" />
                <div className="absolute top-0 left-0 bg-orange-600 text-white text-[9px] font-bold px-1 py-0.5 rounded-b whitespace-nowrap transform -translate-x-1/2 shadow-sm">
                  {unit === 'px' 
                    ? `${Math.round(selectedElement.x)}` 
                    : unit === 'in' 
                      ? pxToUnit(selectedElement.x).toFixed(2) 
                      : pxToUnit(selectedElement.x, 'mm').toFixed(1)}
                </div>
              </div>
              {selectedW !== null && (
                <>
                  <div
                    className="absolute top-0 pointer-events-none z-15 transition-all duration-200"
                    style={{ left: `${selectedX + selectedW}px` }}
                  >
                    <div className="absolute bg-gradient-to-b from-orange-500 to-orange-600 w-1 h-full opacity-80 shadow-lg shadow-orange-500/40" />
                    <div className="absolute top-0 left-0 bg-orange-600 text-white text-[9px] font-bold px-1 py-0.5 rounded-b whitespace-nowrap transform -translate-x-1/2 shadow-sm">
                      {unit === 'px' 
                        ? `${Math.round(selectedElement.x + selectedElement.w)}` 
                        : unit === 'in' 
                          ? pxToUnit(selectedElement.x + selectedElement.w).toFixed(2) 
                          : pxToUnit(selectedElement.x + selectedElement.w, 'mm').toFixed(1)}
                    </div>
                  </div>
                  {/* Width indicator */}
                  <div
                    className="absolute top-1/2 pointer-events-none z-15 transform -translate-y-1/2"
                    style={{ 
                      left: `${selectedX}px`,
                      width: `${selectedW}px`
                    }}
                  >
                    <div className="absolute inset-0 border-t-2 border-dashed border-orange-400 opacity-60" />
                    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full bg-orange-500 text-white text-[8px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap shadow-sm">
                      {unit === 'px' 
                        ? `${Math.round(selectedElement.w)}` 
                        : unit === 'in' 
                          ? pxToUnit(selectedElement.w).toFixed(2) 
                          : pxToUnit(selectedElement.w, 'mm').toFixed(1)} {unit}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {/* Canvas Area with Vertical Ruler */}
      <div className="flex-1 flex overflow-hidden">
        {/* Vertical Ruler - Always visible */}
        <div 
          ref={verticalRulerRef}
          className="w-12 bg-gradient-to-r from-gray-50 to-white border-r-2 border-gray-400 flex-shrink-0 overflow-y-auto relative"
          style={{ 
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
          onScroll={(e) => {
            const canvasScroll = e.target.parentElement?.querySelector('.canvas-scroll-area');
            if (canvasScroll) canvasScroll.scrollTop = e.target.scrollTop;
          }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const y = e.clientY - rect.top;
            setRulerMousePos(prev => ({ ...prev, y }));
          }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickY = e.clientY - rect.top - 24;
            const actualY = (clickY / (zoom / 100));
            if (selectedElement && actualY >= 0 && actualY <= labelHeight) {
              pushUndo();
              updateElement(selectedElement.id, { y: snapValue(actualY) });
            }
          }}
        >
          <style>{`
            .ruler-vertical::-webkit-scrollbar { display: none; }
          `}</style>
          <div className="ruler-vertical w-full relative bg-gradient-to-r from-gray-50 to-white" style={{ minHeight: `${labelHeight * (zoom / 100)}px` }}>
            {useMemo(() => {
              const totalPx = labelHeight * (zoom / 100);
              const items = [];
              // Start from negative values
              const startVal = -majorStep * 3;
              const endVal = Math.ceil(pxToUnit(labelHeight)) + majorStep * 3;
              
              for (let uval = startVal; uval <= endVal; uval += majorStep) {
                const px = unitToPx(uval) * (zoom / 100);
                const isZero = Math.abs(uval) < 0.01;
                const isSnapPoint = snapPoints.y.some(sp => Math.abs(sp - unitToPx(uval)) < 1);
                
                items.push(
                  <div key={`vmaj-${uval}`} className="absolute top-0 left-0" style={{ top: `${px + 24}px` }}>
                    <div
                      className={`absolute ${isZero ? 'bg-blue-600' : isSnapPoint ? 'bg-indigo-500' : 'bg-gray-800'}`}
                      style={{ 
                        height: `${Math.max(1.5, 2.5 * Math.min(zoom / 100, 1))}px`, 
                        width: `${Math.max(8, 12 * Math.min(zoom / 100, 1))}px`, 
                        left: 0, 
                        top: '50%', 
                        transform: 'translateY(-50%)', 
                        borderRadius: '0 2px 2px 0',
                        boxShadow: isZero ? '0 1px 2px rgba(37, 99, 235, 0.3)' : 'none'
                      }}
                    />
                    <div
                      className={`absolute select-none whitespace-nowrap font-semibold ${isZero ? 'text-blue-700' : 'text-gray-900'}`}
                      style={{ 
                        left: `${Math.max(10, 14 * Math.min(zoom / 100, 1))}px`, 
                        top: '50%', 
                        transform: 'translateY(-50%) rotate(-90deg)', 
                        transformOrigin: 'center', 
                        fontSize: `${Math.max(10, 12 * Math.min(zoom / 100, 1))}px`,
                        lineHeight: '1.2',
                        width: '24px',
                        textAlign: 'center',
                        textShadow: '0 1px 2px rgba(255, 255, 255, 0.8)'
                      }}
                    >
                      {unit === 'px' ? `${Math.round(uval)}` : unit === 'in' ? uval.toFixed(1) : Math.round(uval)}
                    </div>
                  </div>
                );
              }
              // Minor ticks - including negative values
              for (let uval = startVal; uval <= endVal; uval += minorStep) {
                if (Math.abs(uval % majorStep) < 1e-6) continue;
                const px = unitToPx(uval) * (zoom / 100);
                items.push(
                  <div 
                    key={`vmin-${uval}`} 
                    className="absolute left-0 bg-gray-400" 
                    style={{ 
                      top: `${px + 24}px`, 
                      height: '0.5px', 
                      width: `${Math.max(3, 5 * Math.min(zoom / 100, 1))}px`, 
                      transform: 'translateY(-50%)',
                      opacity: 0.7
                    }} 
                  />
                );
              }
              return items;
            }, [majorStep, minorStep, labelHeight, unit, unitToPx, pxToUnit, zoom, snapPoints.y])}

            {/* Snap point indicators */}
            {snapPoints.y.map((sp, idx) => {
              const px = (sp * (zoom / 100)) + 24;
              if (px < 0 || px > labelHeight * (zoom / 100) + 50) return null;
              return (
                <div
                  key={`snap-y-${idx}`}
                  className="absolute left-0 pointer-events-none z-5"
                  style={{ top: `${px}px` }}
                >
                  <div className="absolute bg-indigo-400 h-px w-full opacity-30" />
                </div>
              );
            })}

            {/* Mouse position indicator - Enhanced */}
            {rulerMousePos.y !== null && mousePos.y !== null && (
              <div
                className="absolute left-0 pointer-events-none z-30 transition-all duration-75"
                style={{ top: `${rulerMousePos.y}px` }}
              >
                <div className="absolute bg-blue-600 h-0.5 w-full shadow-lg shadow-blue-500/50" />
                <div className="absolute top-0 left-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white text-[10px] font-semibold px-1.5 py-0.5 rounded-r-md whitespace-nowrap transform -translate-y-1/2 rotate-90 origin-left shadow-md border-l border-blue-800/30">
                  {unit === 'px' 
                    ? `${Math.round(mousePos.y)}` 
                    : unit === 'in' 
                      ? pxToUnit(mousePos.y).toFixed(2) 
                      : pxToUnit(mousePos.y, 'mm').toFixed(1)}
                  <span className="ml-1 text-[8px] opacity-75">{unit}</span>
                </div>
              </div>
            )}

            {/* Selected element indicators - Enhanced */}
            {selectedY !== null && (
              <>
                <div
                  className="absolute left-0 pointer-events-none z-15 transition-all duration-200"
                  style={{ top: `${selectedY}px` }}
                >
                  <div className="absolute bg-gradient-to-r from-orange-500 to-orange-600 h-1 w-full opacity-80 shadow-lg shadow-orange-500/40" />
                  <div className="absolute top-0 left-0 bg-orange-600 text-white text-[9px] font-bold px-1 py-0.5 rounded-r whitespace-nowrap transform -translate-y-1/2 rotate-90 origin-left shadow-sm">
                    {unit === 'px' 
                      ? `${Math.round(selectedElement.y)}` 
                      : unit === 'in' 
                        ? pxToUnit(selectedElement.y).toFixed(2) 
                        : pxToUnit(selectedElement.y, 'mm').toFixed(1)}
                  </div>
                </div>
                {selectedH !== null && (
                  <>
                    <div
                      className="absolute left-0 pointer-events-none z-15 transition-all duration-200"
                      style={{ top: `${selectedY + selectedH}px` }}
                    >
                      <div className="absolute bg-gradient-to-r from-orange-500 to-orange-600 h-1 w-full opacity-80 shadow-lg shadow-orange-500/40" />
                      <div className="absolute top-0 left-0 bg-orange-600 text-white text-[9px] font-bold px-1 py-0.5 rounded-r whitespace-nowrap transform -translate-y-1/2 rotate-90 origin-left shadow-sm">
                        {unit === 'px' 
                          ? `${Math.round(selectedElement.y + selectedElement.h)}` 
                          : unit === 'in' 
                            ? pxToUnit(selectedElement.y + selectedElement.h).toFixed(2) 
                            : pxToUnit(selectedElement.y + selectedElement.h, 'mm').toFixed(1)}
                      </div>
                    </div>
                    {/* Height indicator */}
                    <div
                      className="absolute left-1/2 pointer-events-none z-15 transform -translate-x-1/2"
                      style={{ 
                        top: `${selectedY}px`,
                        height: `${selectedH}px`
                      }}
                    >
                      <div className="absolute inset-0 border-l-2 border-dashed border-orange-400 opacity-60" />
                      <div className="absolute top-1/2 left-0 transform -translate-x-full -translate-y-1/2 bg-orange-500 text-white text-[8px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap shadow-sm">
                        {unit === 'px' 
                          ? `${Math.round(selectedElement.h)}` 
                          : unit === 'in' 
                            ? pxToUnit(selectedElement.h).toFixed(2) 
                            : pxToUnit(selectedElement.h, 'mm').toFixed(1)} {unit}
                      </div>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* Canvas Content Area */}
        <div 
          className="canvas-scroll-area flex-1 overflow-auto bg-gray-50" 
          style={{ scrollbarWidth: 'thin' }}
          onScroll={(e) => {
            const horizontalRuler = e.target.closest('.flex.flex-col')?.querySelector('.ruler-horizontal')?.parentElement;
            const verticalRuler = e.target.closest('.flex')?.querySelector('.ruler-vertical')?.parentElement;
            if (horizontalRuler) horizontalRuler.scrollLeft = e.target.scrollLeft;
            if (verticalRuler) verticalRuler.scrollTop = e.target.scrollTop;
          }}
        >
          <div className="flex items-center justify-center min-h-full p-4">
            <div
              className="bg-white shadow-md border border-slate-200 rounded-lg relative"
              style={{
                width: `${labelWidth * (zoom / 100)}px`,
                height: `${labelHeight * (zoom / 100)}px`,
                maxWidth: 'calc(100% - 32px)',
                maxHeight: 'calc(100% - 32px)',
                transform: `scale(${Math.min(zoom / 100, 1)})`,
                transformOrigin: 'top left',
                overflow: 'hidden',
              }}
            >
              {/* Grid background */}
              {showGrid && (
                <div
                  className="absolute inset-0 opacity-10 pointer-events-none"
                  style={{
                    backgroundImage: `
                      linear-gradient(to right, #94a3b8 1px, transparent 1px),
                      linear-gradient(to bottom, #94a3b8 1px, transparent 1px)
                    `,
                    backgroundSize: `${gridSize}px ${gridSize}px`,
                  }}
                />
              )}

              <div
                ref={canvasRef}
                className="absolute inset-0 bg-white"
                onClick={() => setSelectedId(null)}
              >
                {/* Alignment guides */}
                {guides.v !== null && (
                  <div
                    style={{
                      position: 'absolute',
                      left: `${guides.v}px`,
                      top: 0,
                      bottom: 0,
                      width: '1px',
                      background: '#ef4444',
                      opacity: 0.7,
                      pointerEvents: 'none',
                    }}
                  />
                )}
                {guides.h !== null && (
                  <div
                    style={{
                      position: 'absolute',
                      top: `${guides.h}px`,
                      left: 0,
                      right: 0,
                      height: '1px',
                      background: '#ef4444',
                      opacity: 0.7,
                      pointerEvents: 'none',
                    }}
                  />
                )}
                {elements.map((el) => (
                  <Rnd
                    key={el.id}
                    size={{ width: el.w, height: el.h }}
                    position={{ x: el.x, y: el.y }}
                    onDragStart={() => { setSelectedId(el.id); setGuides({ v: null, h: null }); }}
                    onDrag={(e, d) => {
                      // Alignment guides to canvas center
                      const centerX = labelWidth / 2;
                      const centerY = labelHeight / 2;
                      const elCenterX = d.x + el.w / 2;
                      const elCenterY = d.y + el.h / 2;
                      const threshold = 6;
                      setGuides({
                        v: Math.abs(elCenterX - centerX) < threshold ? centerX : null,
                        h: Math.abs(elCenterY - centerY) < threshold ? centerY : null,
                      });
                    }}
                    onDragStop={(e, d) => {
                      pushUndo();
                      const centerX = labelWidth / 2;
                      const centerY = labelHeight / 2;
                      let nextX = snapValue(d.x);
                      let nextY = snapValue(d.y);
                      const elCenterX = d.x + el.w / 2;
                      const elCenterY = d.y + el.h / 2;
                      const threshold = 6;
                      if (Math.abs(elCenterX - centerX) < threshold) {
                        nextX = Math.round(centerX - el.w / 2);
                      }
                      if (Math.abs(elCenterY - centerY) < threshold) {
                        nextY = Math.round(centerY - el.h / 2);
                      }
                      setGuides({ v: null, h: null });
                      updateElement(el.id, { x: nextX, y: nextY });
                    }}
                    onResizeStop={(e, dir, ref, delta, pos) => {
                      pushUndo();
                      let newW = snapValue(parseInt(ref.style.width));
                      let newH = snapValue(parseInt(ref.style.height));
                      // Enforce square/circle aspect if rect shape demands
                      const current = elements.find(x => x.id === el.id);
                      if (current?.type === 'rect' && (current.shape === 'square' || current.shape === 'circle')) {
                        const side = Math.max(newW, newH);
                        newW = side;
                        newH = side;
                      }
                      updateElement(el.id, {
                        w: newW,
                        h: newH,
                        x: snapValue(pos.x),
                        y: snapValue(pos.y),
                      });
                    }}
                    bounds="parent"
                    onClick={(ev) => {
                      ev.stopPropagation();
                      setSelectedId(el.id);
                    }}
                    style={{
                      border: selectedId === el.id ? '2px solid #f97316' : '1px dashed transparent',
                      background: el.type === 'rect' && el.fill !== false ? (el.color || '#f3f4f6') : 'transparent',
                      padding: 4,
                      boxSizing: 'border-box',
                      cursor: selectedId === el.id ? 'move' : 'default',
                    }}
                    disableDragging={el.locked}
                    enableResizing={el.locked ? false : undefined}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        pointerEvents: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {el.hidden ? null : renderElementContent(el)}
                    </div>
                  </Rnd>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

