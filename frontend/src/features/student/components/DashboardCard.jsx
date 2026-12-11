// components/DashboardCard.jsx
// components/DashboardCard.jsx

import React from 'react';
import { Link } from 'react-router-dom';

function DashboardCard({ title, description, icon, target }) {
  return (
    <div className="dashboard-card">
      <div className="card-icon">{icon}</div>
      <h3 className="card-title">{title}</h3>
      <p className="text-secondary small">{description}</p>
      <Link to={target} className="card-link">دخول</Link>
    </div>
  );
}

export default DashboardCard;