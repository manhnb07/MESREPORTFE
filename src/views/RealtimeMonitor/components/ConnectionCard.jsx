import React from 'react';
import StatusBadge from './StatusBadge';
import { rtmStyles, theme } from '../uiTheme';

export default function ConnectionCard({ item, selected, onClick }) {
  return (
    <div
      style={{ ...rtmStyles.card, ...(selected ? rtmStyles.cardSelected : {}) }}
      onClick={() => onClick(item.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') onClick(item.id); }}
    >
      <div style={rtmStyles.cardHeader}> 
        <div style={rtmStyles.cardTitle}>{item.name}</div>
        <StatusBadge status={item.status} />
      </div>
      <div>
        <div style={rtmStyles.kvRow}><span>Host</span><b style={rtmStyles.kvStrong}>{item.host}</b></div>
        <div style={rtmStyles.kvRow}><span>Port</span><b style={rtmStyles.kvStrong}>{item.port}</b></div>
        <div style={rtmStyles.kvRow}><span>Throughput</span><b style={rtmStyles.kvStrong}>{item.throughputMbps} Mbps</b></div>
        <div style={rtmStyles.kvRow}><span>Queue</span><b style={rtmStyles.kvStrong}>{item.queueDepth}</b></div>
      </div>
      <div>
        <div style={rtmStyles.sparkline}>
          {item.last5Min.map((v, idx) => (
            <span key={idx} style={{ ...rtmStyles.sparkBar, height: Math.max(4, v), background: theme.accent }} />
          ))}
        </div>
      </div>
    </div>
  );
}


