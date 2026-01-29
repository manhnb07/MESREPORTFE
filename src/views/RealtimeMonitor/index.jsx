import React, { useMemo, useState } from 'react';
import Toolbar from './components/Toolbar';
import ConnectionsGrid from './components/ConnectionsGrid';
import DetailsPanel from './components/DetailsPanel';
import { useRealtimeFtpData } from './useRealtimeFtpData';
import { rtmStyles } from './uiTheme';

const statusOptions = [
  { value: 'all', label: 'All' },
  { value: 'connected', label: 'Connected' },
  { value: 'warning', label: 'Warning' },
  { value: 'disconnected', label: 'Disconnected' }
];

export default function RealtimeMonitor() {
  const {
    connections,
    isLoading,
    isError,
    lastUpdatedAt,
    refresh,
    isPaused,
    setPaused
  } = useRealtimeFtpData();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return connections.filter((c) => {
      const matchesQuery = !q ||
        c.name.toLowerCase().includes(q) ||
        c.host.toLowerCase().includes(q) ||
        String(c.port).includes(q);
      const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [connections, query, statusFilter]);

  const selected = useMemo(() => filtered.find((c) => c.id === selectedId) || null, [filtered, selectedId]);

  return (
    <div style={rtmStyles.page}>
      <div style={rtmStyles.header}>
        <h1 style={rtmStyles.title}>Real-Time Interface Monitor</h1>
        <div style={rtmStyles.subtitle}>Multi-FTP Connections Health & Throughput</div>
      </div>

      <Toolbar
        query={query}
        onQueryChange={setQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        statusOptions={statusOptions}
        lastUpdatedAt={lastUpdatedAt}
        isLoading={isLoading}
        isPaused={isPaused}
        onTogglePause={() => setPaused((p) => !p)}
        onRefresh={refresh}
      />

      {isError ? (
        <div style={{ ...rtmStyles.state, ...rtmStyles.error }}>Failed to load data. Please try refresh.</div>
      ) : isLoading ? (
        <div style={{ ...rtmStyles.state, ...rtmStyles.loading }}>Loading connections…</div>
      ) : filtered.length === 0 ? (
        <div style={{ ...rtmStyles.state, ...rtmStyles.empty }}>No connections match your criteria.</div>
      ) : (
        <div style={rtmStyles.content}>
          <ConnectionsGrid
            items={filtered}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <DetailsPanel
            item={selected}
            onClose={() => setSelectedId(null)}
          />
        </div>
      )}
    </div>
  );
}


