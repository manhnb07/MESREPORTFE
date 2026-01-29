import React from 'react';
import { rtmStyles } from '../uiTheme';

export default function Toolbar({
  query,
  onQueryChange,
  statusFilter,
  onStatusFilterChange,
  statusOptions,
  lastUpdatedAt,
  isLoading,
  isPaused,
  onTogglePause,
  onRefresh
}) {
  return (
    <div style={rtmStyles.toolbar}>
      <div style={{ flex: 1 }}>
        <input
          style={rtmStyles.input}
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search by name, host, or port…"
        />
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <select
          style={rtmStyles.select}
          value={statusFilter}
          onChange={(e) => onStatusFilterChange(e.target.value)}
        >
          {statusOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <button style={rtmStyles.button} onClick={onTogglePause}>
          {isPaused ? 'Resume' : 'Pause'}
        </button>

        <button style={rtmStyles.button} onClick={onRefresh} disabled={isLoading}>
          {isLoading ? 'Refreshing…' : 'Refresh'}
        </button>

        <div style={rtmStyles.updated}>
          Updated {lastUpdatedAt ? new Date(lastUpdatedAt).toLocaleTimeString() : '—'}
        </div>
      </div>
    </div>
  );
}


