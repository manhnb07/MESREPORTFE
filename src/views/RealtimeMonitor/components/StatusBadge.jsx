import React from 'react';
import { rtmStyles } from '../uiTheme';

const COLOR_MAP = {
  connected: '#10b981',
  warning: '#f59e0b',
  disconnected: '#ef4444'
};

export default function StatusBadge({ status }) {
  const color = COLOR_MAP[status] || '#6b7280';
  return (
    <span style={{ ...rtmStyles.badge, backgroundColor: color }}>
      {status}
    </span>
  );
}


