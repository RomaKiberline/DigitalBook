import { useState, useEffect, useCallback } from 'react';
import '../styles/search-bar.css';

function SearchBar({ onSearch, placeholder = "Пошук студента, факультету, події..." }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [debounceTimer, setDebounceTimer] = useState(null);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    
    const timer = setTimeout(() => {
      onSearch(searchTerm);
    }, 300);
    
    setDebounceTimer(timer);

    return () => clearTimeout(timer);
  }, [searchTerm, onSearch]);

  const handleClear = useCallback(() => {
    setSearchTerm('');
  }, []);

  return (
    <div className="search-bar">
      <div className="search-input-wrapper">
        <input
          type="text"
          className="search-input"
          placeholder={placeholder}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Пошук досягнень"
        />
        {searchTerm && (
          <button className="clear-btn" onClick={handleClear} aria-label="Очистити пошук">✕</button>
        )}
        <span className="search-icon">🔍</span>
      </div>
    </div>
  );
}

export default SearchBar;
