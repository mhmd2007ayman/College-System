// components/SearchBar.jsx
import React from 'react';

function SearchBar({ onSearch, placeholder = "🔍 ابحث عن فصل..." }) {
  return (
    <input 
      type="text" 
      className="search-box" 
      placeholder={placeholder}
      onChange={(e) => onSearch(e.target.value)}
    />
  );
}

export default SearchBar;