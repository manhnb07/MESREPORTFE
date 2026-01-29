import React from 'react';
import ConnectionCard from './ConnectionCard';
import { rtmStyles } from '../uiTheme';

export default function ConnectionsGrid({ items, selectedId, onSelect }) {
  return (
    <div style={rtmStyles.grid}>
      {items.map((item) => (
        <ConnectionCard
          key={item.id}
          item={item}
          selected={item.id === selectedId}
          onClick={onSelect}
        />
      ))}
    </div>
  );
}


