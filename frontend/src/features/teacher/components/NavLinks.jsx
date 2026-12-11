// components/NavLinks.jsx
import React from 'react';

const NavLinks = ({ activeLink, onLinkClick }) => {
  const links = [
    { id: 'dashboard', label: 'الرئيسية' },
    { id: 'exams', label: 'الامتحانات' },
    { id: 'classroom', label: 'إدارة الفصل الدراسي' },
    { id: 'Assignments', label: 'الواجبات' },
    { id: 'library', label: 'المكتبة' },
  ];

  return (
    <div className="container mt-4">
      <div className="nav-links">
        {links.map((link) => (
          <a
            key={link.id}
            href={`#${link.id}`}
            className={`nav-link-item ${activeLink === link.id ? 'active' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              onLinkClick(link.id);
            }}
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
};

export default NavLinks;