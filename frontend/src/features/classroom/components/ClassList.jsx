// components/ClassList.jsx

import React from 'react';
import ClassCard from './ClassCard';

function ClassList({ classes }) {
  if (!classes || classes.length === 0) {
    return null;
  }

  return (
    <div className="row g-4">
      {classes.map((classItem) => (
        <div key={classItem.id} className="col-lg-4 col-md-6">
          <ClassCard classData={classItem} />
        </div>
      ))}
    </div>
  );
}

export default ClassList;