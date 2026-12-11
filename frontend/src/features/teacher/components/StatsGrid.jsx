// components/StatsGrid.jsx
import React from 'react';

const StatsGrid = ({ stats }) => {
  return (
    <div className="stats-grid">
      {stats.map((stat) => (
        <div key={stat.id} className="stat-box">
          <div className="stat-number">{stat.number}</div>
          <div className="text-secondary">{stat.label}</div>
        </div>
      ))}
    </div>
  );
};

export default StatsGrid;