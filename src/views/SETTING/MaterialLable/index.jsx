import React, { useState, useRef, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import JsBarcode from "jsbarcode";
import { toPng } from "html-to-image";
import TopToolbar from "./components/TopToolbar";
import TextToolbar from "./components/TextToolbar";
import LeftSidebar from "./components/LeftSidebar";
import CanvasArea from "./components/CanvasArea";
import AttributesPanel from "./components/AttributesPanel";
import BottomToolbar from "./components/BottomToolbar";

export default function LabelEditor() {
  const [elements, setElements] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [zoom, setZoom] = useState(100);
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [gridSize, setGridSize] = useState(10);
  const [unit, setUnit] = useState('in'); // 'px' | 'in' | 'mm'
  const [labelWidth, setLabelWidth] = useState(800); // pixels
  const [labelHeight, setLabelHeight] = useState(420); // pixels
  const [guides, setGuides] = useState({ v: null, h: null });
  const canvasRef = useRef();
  const barcodeRefs = useRef({});
  const fileInputRef = useRef(null);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Delete" && selectedId != null) {
        pushUndo();
        setElements((s) => s.filter((el) => el.id !== selectedId));
        setSelectedId(null);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === "y" || (e.key === "z" && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "d") {
        e.preventDefault();
        const el = elements.find(x => x.id === selectedId);
        if (el) {
          pushUndo();
          setElements(s => s.concat([{ ...el, id: Date.now(), x: el.x + 20, y: el.y + 20 }]));
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, elements]);

  useEffect(() => {
    // Initialize barcode canvases
    elements.forEach(el => {
      if (el.type === 'barcode' && barcodeRefs.current[el.id]) {
        try {
          JsBarcode(barcodeRefs.current[el.id], el.content || "123456789012", {
            format: "CODE128",
            width: 2,
            height: el.h || 40,
            displayValue: true,
            fontSize: 12,
          });
        } catch (e) {
          console.error("Barcode error:", e);
        }
      }
    });
  }, [elements]);

  const pushUndo = () => {
    setUndoStack((s) => [...s, JSON.parse(JSON.stringify(elements))].slice(-50));
    setRedoStack([]);
  };

  const handleUndo = () => {
    setUndoStack((u) => {
      if (!u.length) return u;
      const prev = u[u.length - 1];
      setRedoStack((r) => [...r, JSON.parse(JSON.stringify(elements))].slice(-50));
      setElements(prev);
      return u.slice(0, -1);
    });
  };
  const handleRedo = () => {
    setRedoStack((r) => {
      if (!r.length) return r;
      const next = r[r.length - 1];
      setUndoStack((u) => [...u, JSON.parse(JSON.stringify(elements))].slice(-50));
      setElements(next);
      return r.slice(0, -1);
    });
  };

  const snapValue = (value) => {
    return snapToGrid ? Math.round(value / gridSize) * gridSize : value;
  };

  const unitToPx = (value, u = unit) => {
    if (u === 'px') return value;
    if (u === 'in') return value * 96;
    if (u === 'mm') return (value / 25.4) * 96;
    return value;
  };
  const pxToUnit = (px, u = unit) => {
    if (u === 'px') return px;
    if (u === 'in') return px / 96;
    if (u === 'mm') return (px / 96) * 25.4;
    return px;
  };

  const addElement = (type) => {
    pushUndo();
    const id = Date.now();
    const defaults = {
      text: { id, type, x: 120, y: 80, w: 200, h: 40, content: "Text here", fontSize: 18, fontFamily: "Arial", color: "#000000", bold: false, italic: false, underline: false, align: "left" },
      barcode: { id, type, x: 120, y: 80, w: 200, h: 60, content: "123456789012" },
      qrcode: { id, type, x: 120, y: 80, w: 120, h: 120, content: "https://example.com" },
      image: { id, type, x: 120, y: 80, w: 200, h: 120, content: "" },
      line: { id, type, x: 120, y: 80, w: 200, h: 2, color: "#000000", strokeWidth: 2 },
      rect: { id, type, x: 120, y: 80, w: 200, h: 100, color: "#f3f4f6", strokeColor: "#000000", strokeWidth: 1, fill: true },
      table: { id, type, x: 120, y: 80, w: 300, h: 150, rows: 3, cols: 3, content: "Table" },
      time: { id, type, x: 120, y: 80, w: 200, h: 40, format: "YYYY-MM-DD HH:mm:ss", fontSize: 18, fontFamily: "Arial", color: "#000000" },
      excel: { id, type, x: 120, y: 80, w: 250, h: 100, content: "Excel Data" },
    };
    const base = defaults[type] || defaults.text;
    setElements((s) => [...s, base]);
    setSelectedId(id);
  };

  const updateElement = (id, patch) => {
    setElements((s) => s.map((el) => (el.id === id ? { ...el, ...patch } : el)));
  };

  const onDownloadPNG = async () => {
    const node = canvasRef.current;
    if (!node) return;
    try {
      const dataUrl = await toPng(node, {
        quality: 1.0,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = 'label.png';
      a.click();
    } catch (error) {
      console.error("Export error:", error);
      alert("Export failed. Please try again.");
    }
  };

  const onPrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const node = canvasRef.current;
    if (!node) return;
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print Label</title>
          <style>
            @media print {
              @page {
                margin: 0;
                size: auto;
              }
              body {
                margin: 0;
                padding: 0;
              }
            }
            body {
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
              margin: 0;
              padding: 20px;
            }
            .label-container {
              background: white;
              box-shadow: none;
            }
          </style>
        </head>
        <body>
          <div class="label-container">${node.innerHTML}</div>
          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() {
                window.close();
              };
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const onSaveTemplate = () => {
    const template = JSON.stringify({ elements, zoom, gridSize });
    const blob = new Blob([template], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
    a.download = 'label-template.json';
        a.click();
    URL.revokeObjectURL(a.href);
  };

  const onLoadTemplate = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const template = JSON.parse(event.target.result);
            pushUndo();
            setElements(template.elements || []);
            if (template.zoom) setZoom(template.zoom);
            if (template.gridSize) setGridSize(template.gridSize);
            setSelectedId(null);
          } catch (error) {
            alert("Failed to load template. Invalid file format.");
          }
        };
        reader.readAsText(file);
      }
    };
    input.click();
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        pushUndo();
        const id = Date.now();
        setElements(s => [...s, { id, type: 'image', x: 120, y: 80, w: 200, h: 120, content: event.target.result }]);
        setSelectedId(id);
      };
      reader.readAsDataURL(file);
    }
  };

  const formatDateTime = (format) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    return format
      .replace('YYYY', year)
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes)
      .replace('ss', seconds);
  };

  const renderElementContent = (el) => {
    if (el.type === 'text') {
      const style = {
        fontSize: el.fontSize + 'px',
        fontFamily: el.fontFamily,
        fontWeight: el.bold ? 700 : 400,
        fontStyle: el.italic ? 'italic' : 'normal',
        textDecoration: el.underline ? 'underline' : 'none',
        color: el.color || '#000000',
        lineHeight: '1',
        textAlign: el.align || 'left',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: el.align === 'center' ? 'center' : el.align === 'right' ? 'flex-end' : 'flex-start',
      };
      return <div style={style}>{el.content}</div>;
    }
    if (el.type === 'barcode') {
      return (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg ref={(ref) => { if (ref) barcodeRefs.current[el.id] = ref; }} style={{ maxWidth: '100%', maxHeight: '100%' }} />
        </div>
      );
    }
    if (el.type === 'qrcode') {
      return (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px' }}>
          <QRCodeSVG value={el.content || "https://example.com"} size={Math.min(el.w, el.h) - 8} level="M" />
        </div>
      );
    }
    if (el.type === 'image') {
      return <img src={el.content} alt="img" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />;
    }
    if (el.type === 'line') {
      const isHorizontal = el.w > el.h;
      return (
        <svg style={{ width: '100%', height: '100%' }}>
          <line
            x1={isHorizontal ? 0 : el.w / 2}
            y1={isHorizontal ? el.h / 2 : 0}
            x2={isHorizontal ? el.w : el.w / 2}
            y2={isHorizontal ? el.h / 2 : el.h}
            stroke={el.color || '#000000'}
            strokeWidth={el.strokeWidth || 2}
          />
        </svg>
      );
    }
    if (el.type === 'rect') {
      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: el.fill !== false ? (el.color || '#f3f4f6') : 'transparent',
            border: `${el.strokeWidth || 1}px solid ${el.strokeColor || '#000000'}`,
            borderRadius: el.borderRadius || 0,
          }}
        />
      );
    }
    if (el.type === 'table') {
      const rows = el.rows || 3;
      const cols = el.cols || 3;
      return (
        <table style={{ width: '100%', height: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
          <tbody>
            {Array.from({ length: rows }).map((_, i) => (
              <tr key={i}>
                {Array.from({ length: cols }).map((_, j) => (
                  <td key={j} style={{ border: '1px solid #ccc', padding: '4px', textAlign: 'center' }}>
                    {i === 0 && j === 0 ? 'Cell' : ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    }
    if (el.type === 'time') {
      const style = {
        fontSize: el.fontSize + 'px',
        fontFamily: el.fontFamily,
        color: el.color || '#000000',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      };
      return <div style={style}>{formatDateTime(el.format || 'YYYY-MM-DD HH:mm:ss')}</div>;
    }
    if (el.type === 'excel') {
      return (
        <div style={{ width: '100%', height: '100%', padding: '8px', fontSize: '12px', overflow: 'auto' }}>
          <pre style={{ margin: 0, fontFamily: 'monospace' }}>{el.content || 'Excel Data'}</pre>
        </div>
      );
    }
    return <div />;
  };

  const selectedElement = elements.find(x => x.id === selectedId);
  const [lineHeight, setLineHeight] = useState(0);
  const [letterSpacing, setLetterSpacing] = useState(1);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      <TopToolbar
        pushUndo={pushUndo}
        setElements={setElements}
        setSelectedId={setSelectedId}
        selectedElement={selectedElement}
        onSaveTemplate={onSaveTemplate}
        onLoadTemplate={onLoadTemplate}
        onPrint={onPrint}
        labelWidth={labelWidth}
        labelHeight={labelHeight}
        setLabelWidth={setLabelWidth}
        setLabelHeight={setLabelHeight}
        undoStack={undoStack}
        redoStack={redoStack}
        handleUndo={handleUndo}
        handleRedo={handleRedo}
        zoom={zoom}
        setZoom={setZoom}
        unit={unit}
        setUnit={setUnit}
      />
      <TextToolbar
        selectedElement={selectedElement}
        pushUndo={pushUndo}
        updateElement={updateElement}
        lineHeight={lineHeight}
        setLineHeight={setLineHeight}
        letterSpacing={letterSpacing}
        setLetterSpacing={setLetterSpacing}
      />

      <div className="flex flex-1 overflow-hidden">
        <LeftSidebar
          addElement={addElement}
          fileInputRef={fileInputRef}
          handleImageUpload={handleImageUpload}
        />

        <CanvasArea
          labelWidth={labelWidth}
          labelHeight={labelHeight}
          zoom={zoom}
          unit={unit}
          unitToPx={unitToPx}
          pxToUnit={pxToUnit}
          showGrid={showGrid}
          gridSize={gridSize}
          canvasRef={canvasRef}
          guides={guides}
          setGuides={setGuides}
          elements={elements}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          updateElement={updateElement}
          pushUndo={pushUndo}
          snapValue={snapValue}
          renderElementContent={renderElementContent}
        />

        <AttributesPanel
          unit={unit}
          labelWidth={labelWidth}
          labelHeight={labelHeight}
          setLabelWidth={setLabelWidth}
          setLabelHeight={setLabelHeight}
          elements={elements}
          selectedId={selectedId}
          selectedElement={selectedElement}
          setSelectedId={setSelectedId}
          updateElement={updateElement}
          pushUndo={pushUndo}
          setElements={setElements}
          snapValue={snapValue}
        />
      </div>

      <BottomToolbar zoom={zoom} setZoom={setZoom} />
    </div>
  );
}
