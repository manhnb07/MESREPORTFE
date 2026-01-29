import React, { useMemo, useState } from 'react';
import StatusBadge from './StatusBadge';
import { rtmStyles, theme } from '../uiTheme';

export default function DetailsPanel({ item, onClose }) {
  const [tab, setTab] = useState('overview');
  const tabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'throughput', label: 'Throughput' },
    { key: 'logs', label: 'Logs' }
  ];

  const panel = useMemo(() => {
    if (!item) return (
      <div style={rtmStyles.detailsEmpty}>Select a connection to view details</div>
    );

    if (tab === 'overview') {
      return (
        <div style={rtmStyles.detailsSection}>
          <div style={rtmStyles.detailsRow}><span>Name</span><b style={rtmStyles.kvStrong}>{item.name}</b></div>
          <div style={rtmStyles.detailsRow}><span>Status</span><b style={rtmStyles.kvStrong}><StatusBadge status={item.status} /></b></div>
          <div style={rtmStyles.detailsRow}><span>Host</span><b style={rtmStyles.kvStrong}>{item.host}</b></div>
          <div style={rtmStyles.detailsRow}><span>Port</span><b style={rtmStyles.kvStrong}>{item.port}</b></div>
          <div style={rtmStyles.detailsRow}><span>Avg Latency</span><b style={rtmStyles.kvStrong}>{item.avgLatencyMs} ms</b></div>
          <div style={rtmStyles.detailsRow}><span>Errors (24h)</span><b style={rtmStyles.kvStrong}>{item.errors24h}</b></div>
        </div>
      );
    }

    if (tab === 'throughput') {
      return (
        <div style={rtmStyles.detailsSection}>
          <div style={{ ...rtmStyles.sparkline, ...rtmStyles.sparklineLg }}>
            {item.last60Min.map((v, idx) => (
              <span key={idx} style={{ ...rtmStyles.sparkBar, height: Math.max(4, v), background: theme.accent }} />
            ))}
          </div>
          <div style={rtmStyles.detailsGrid}>
            <div style={rtmStyles.kpi}><span>Current</span><b style={rtmStyles.kvStrong}>{item.throughputMbps} Mbps</b></div>
            <div style={rtmStyles.kpi}><span>Peak (24h)</span><b style={rtmStyles.kvStrong}>{item.peakMbps} Mbps</b></div>
            <div style={rtmStyles.kpi}><span>Avg (24h)</span><b style={rtmStyles.kvStrong}>{item.avgMbps} Mbps</b></div>
          </div>
        </div>
      );
    }

    return (
      <div>
        {item.logs.slice(-50).map((line, idx) => (
          <div key={idx} style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace', fontSize: 12, color: '#cbd5e1', padding: '2px 0' }}>{line}</div>
        ))}
      </div>
    );
  }, [item, tab]);

  return (
    <aside style={rtmStyles.details}>
      <div style={rtmStyles.detailsHeader}>
        <div style={rtmStyles.detailsTitle}>Details</div>
        <div style={rtmStyles.tabsWrap}>
          {tabs.map((t) => (
            <button
              key={t.key}
              style={{ ...rtmStyles.tab, ...(tab === t.key ? rtmStyles.tabActive : {}) }}
              onClick={() => setTab(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button style={rtmStyles.closeBtn} onClick={onClose}>×</button>
      </div>
      <div style={rtmStyles.detailsBody}>
        {panel}
      </div>
    </aside>
  );
}


