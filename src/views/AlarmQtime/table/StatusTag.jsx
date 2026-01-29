import React, { useMemo } from "react";
import { 
  ClockCircleOutlined, 
  AlertOutlined, 
  CheckCircleOutlined, 
  InfoCircleOutlined,
  StopOutlined
} from "@ant-design/icons";

const StatusTag = ({ value }) => {
  // Memoized status configuration
  const statusConfig = useMemo(() => {
    const configs = {
      "HOLD": {
          icon: <AlertOutlined className="text-[10px]" />,
          text: "Hold",
          className: "bg-rose-50/50 text-rose-600 border-rose-200 hover:bg-rose-100/50"
      },
      "ALERT_HOLD": {
          icon: <AlertOutlined className="text-[10px]" />,
          text: "Alert Hold",
          className: "bg-amber-50/50 text-amber-600 border-amber-200 hover:bg-amber-100/50"
      },
      "CHƯA OUT ĐƯỢC LOT": {
          icon: <StopOutlined className="text-[10px]" />,
          text: "Can Not Out",
          className: "bg-violet-50/50 text-violet-600 border-violet-200 hover:bg-violet-100/50"
      },
      "OK": {
          icon: <CheckCircleOutlined className="text-[10px]" />,
          text: "OK",
          className: "bg-emerald-50/50 text-emerald-600 border-emerald-200 hover:bg-emerald-100/50"
      }
        };

    return configs[value] || {
          icon: <ClockCircleOutlined className="text-[10px]" />,
      text: value || 'Unknown',
          className: "bg-gray-50/50 text-gray-600 border-gray-200 hover:bg-gray-100/50"
        };
  }, [value]);

  return (
    <div className="flex items-center justify-center">
      <div className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium rounded-full border transition-colors duration-200 ${statusConfig.className}`}>
        {statusConfig.icon}
        <span>{statusConfig.text}</span>
      </div>
    </div>
  );
};

// Optimized cell renderer for Glide Data Grid
export const StatusCellRenderer = {
  kind: "status",
  needsHover: true,
  useLabel: true,
  needsHoverPosition: false,
  
  measure: (ctx, cell) => {
    const config = getStatusConfig(cell.data.value);
    const textWidth = ctx.measureText(config.text).width;
    return textWidth + 40; // Add padding and icon width
  },
  
  draw: (ctx, cell, theme) => {
    const config = getStatusConfig(cell.data.value);
    const { x, y, width, height } = cell.rect;
    
    // Draw background
    ctx.fillStyle = config.className.split(' ')[0].replace('bg-', '#');
    ctx.beginPath();
    ctx.roundRect(x + 2, y + 2, width - 4, height - 4, 12);
    ctx.fill();
    
    // Draw border
    ctx.strokeStyle = config.className.split(' ')[2].replace('border-', '#');
    ctx.lineWidth = 1;
    ctx.stroke();
    
    // Draw text
    ctx.fillStyle = config.className.split(' ')[1].replace('text-', '#');
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(config.text, x + width/2, y + height/2);
  }
};

// Memoized status config getter for cell renderer
const getStatusConfig = (status) => {
  const configs = {
    "HOLD": {
      text: "Hold",
      className: "bg-rose-50/50 text-rose-600 border-rose-200"
    },
    "ALERT_HOLD": {
      text: "Alert Hold", 
      className: "bg-amber-50/50 text-amber-600 border-amber-200"
    },
    "CHƯA OUT ĐƯỢC LOT": {
      text: "Can Not Out",
      className: "bg-violet-50/50 text-violet-600 border-violet-200"
    },
    "OK": {
      text: "OK",
      className: "bg-emerald-50/50 text-emerald-600 border-emerald-200"
    }
  };

  return configs[status] || {
    text: status || 'Unknown',
    className: "bg-gray-50/50 text-gray-600 border-gray-200"
  };
};

export default StatusTag;
