import { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { achievementService } from '../services/api';
import { useTheme } from '../hooks/useTheme.jsx';
import '../styles/records-new.css';

// Icons
const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8"></circle>
    <path d="m21 21-4.35-4.35"></path>
  </svg>
);

const FilterIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
  </svg>
);

const SortIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="m3 16 4 4 4-4"></path>
    <path d="M7 20V4"></path>
    <path d="m21 8-4-4-4 4"></path>
    <path d="M17 4v16"></path>
  </svg>
);

const TrophyIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
    <path d="M4 22h16"></path>
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path>
    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path>
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path>
  </svg>
);

// Categories with icons (canonical names aligned with backend)
const CATEGORIES = {
  'Спортивні змагання': { icon: '🏆', label: 'Спортивні змагання' },
  'Академічні олімпіади': { icon: '🎓', label: 'Академічні олімпіади' },
  'ІТ-конкурси': { icon: '💻', label: 'ІТ-конкурси та хакатони' },
  'Творчі конкурси': { icon: '🎨', label: 'Творчі конкурси' },
  'Міжнародні події': { icon: '🌍', label: 'Міжнародні заходи' },
  'Наукові конференції': { icon: '🔬', label: 'Наукові конференції' },
  'Громадська діяльність': { icon: '🤝', label: 'Громадська діяльність' },
  'Волонтерство': { icon: '💝', label: 'Волонтерські проекти' },
  'Студентські ініціативи': { icon: '📚', label: 'Студентські ініціативи' },
  'Рекорди університету': { icon: '⭐', label: 'Рекорди університету' }
};

const YEARS = ['2024', '2023', '2022', '2021', '2020'];

function RecordsNew() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { isDarkMode } = useTheme();
  
  // State
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const sortRef = useRef(null);
  const [viewMode, setViewMode] = useState('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const [total, setTotal] = useState(0);

  // Close sort dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sortRef.current && !sortRef.current.contains(event.target)) {
        setShowSortDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Reset to first page when filters/search change
  useEffect(() => {
    setPage(1);
  }, [selectedCategory, selectedYear, selectedFaculty, searchTerm]);

  // Load records with server-side filters
  useEffect(() => {
    loadRecords();
  }, [page, selectedCategory, selectedYear, selectedFaculty, searchTerm]);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const response = await achievementService.getAll({
        page,
        limit,
        category: selectedCategory || undefined,
        year: selectedYear || undefined,
        faculty: selectedFaculty || undefined,
        search: (searchTerm || '').trim() || undefined
      });
      const data = response.data?.records || response.data || [];
      const totalCount = response.data?.total ?? 0;
      setRecords(Array.isArray(data) ? data : []);
      setTotal(Number.isFinite(totalCount) ? totalCount : 0);
    } catch (err) {
      setError('Не вдалося завантажити досягнення');
      setRecords([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  // Sort records (server filters applied)
  const filteredRecords = useMemo(() => {
    let result = [...records];
    // Sort
    result.sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.event_date || b.eventDate) - new Date(a.event_date || a.eventDate);
      }
      if (sortBy === 'name') {
        return (a.student_name || a.studentName)?.localeCompare(b.student_name || b.studentName);
      }
      return 0;
    });
    
    return result;
  }, [records, sortBy]);

  // Get unique faculties
  const faculties = useMemo(() => {
    const unique = new Set(records.map(r => r.faculty).filter(Boolean));
    return Array.from(unique).sort();
  }, [records]);

  const handleRecordClick = (id) => {
    navigate(`/record/${id}`);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedYear('');
    setSelectedFaculty('');
    setSortBy('date');
  };

  const hasActiveFilters = searchTerm || selectedCategory || selectedYear || selectedFaculty;

  return (
    <div className={`records-new ${isDarkMode ? 'dark-mode' : ''}`}>
      {/* Header */}
      <div className="records-header-section">
        <div className="header-content">
          <h1>Каталог досягнень</h1>
          <p className="header-subtitle">{total} {total === 1 ? 'запис' : total < 5 ? 'записи' : 'записів'} знайдено</p>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="controls-bar">
        <div className="search-box">
          <SearchIcon />
          <input
            type="text"
            placeholder="Пошук за ім'ям, подією або факультетом..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <button 
          className={`filter-toggle ${showFilters ? 'active' : ''}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <FilterIcon />
          <span>Фільтри</span>
          {hasActiveFilters && <span className="badge"></span>}
        </button>

        <div className="sort-box" ref={sortRef} onClick={() => setShowSortDropdown(!showSortDropdown)}>
          <SortIcon />
          <div className="custom-dropdown">
            <button className="dropdown-trigger">
              {sortBy === 'date' ? 'За датою' : 'За іменем'}
              <span className="dropdown-arrow">▼</span>
            </button>
            {showSortDropdown && (
              <div className="dropdown-menu">
                <button 
                  className={sortBy === 'date' ? 'active' : ''}
                  onClick={() => { setSortBy('date'); setShowSortDropdown(false); }}
                >
                  За датою
                </button>
                <button 
                  className={sortBy === 'name' ? 'active' : ''}
                  onClick={() => { setSortBy('name'); setShowSortDropdown(false); }}
                >
                  За іменем
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="view-toggle">
          <button 
            className={viewMode === 'grid' ? 'active' : ''}
            onClick={() => setViewMode('grid')}
          >
            ⊞
          </button>
          <button 
            className={viewMode === 'list' ? 'active' : ''}
            onClick={() => setViewMode('list')}
          >
            ☰
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="filters-panel">
          <div className="filter-group">
            <label>Категорія</label>
            <div className="category-filters">
              <button
                className={!selectedCategory ? 'active' : ''}
                onClick={() => setSelectedCategory('')}
              >
                Всі
              </button>
              {Object.entries(CATEGORIES).map(([key, { icon, label }]) => (
                <button
                  key={key}
                  className={selectedCategory === key ? 'active' : ''}
                  onClick={() => setSelectedCategory(key)}
                >
                  {icon} {label}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-row">
            <div className="filter-group">
              <label>Рік</label>
              <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                <option value="">Всі роки</option>
                {YEARS.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Факультет</label>
              <select value={selectedFaculty} onChange={(e) => setSelectedFaculty(e.target.value)}>
                <option value="">Всі факультети</option>
                {faculties.map(faculty => (
                  <option key={faculty} value={faculty}>{faculty}</option>
                ))}
              </select>
            </div>
          </div>

          {hasActiveFilters && (
            <button className="clear-filters" onClick={clearFilters}>
              Очистити фільтри ✕
            </button>
          )}
        </div>
      )}

      {/* Records Grid */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Завантаження досягнень...</p>
        </div>
      ) : error ? (
        <div className="error-state">
          <p>{error}</p>
          <button onClick={loadRecords}>Спробувати ще раз</button>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="empty-state">
          <TrophyIcon />
          <h3>Досягнення не знайдені</h3>
          <p>Спробуйте змінити параметри пошуку або фільтри</p>
          {hasActiveFilters && (
            <button onClick={clearFilters}>Очистити фільтри</button>
          )}
        </div>
      ) : (
        <div className={`records-container ${viewMode}`}>
          {filteredRecords.map(record => {
            const category = CATEGORIES[record.category] || CATEGORIES['Спортивні змагання'];
            const year = new Date(record.event_date || record.eventDate).getFullYear();
            
            return (
              <div
                key={record.id}
                className="record-item"
                onClick={() => handleRecordClick(record.id)}
                style={{ '--category-color': category.color }}
              >
                <div className="record-accent"></div>
                
                <div className="record-image">
                  {record.certificateImage ? (
                    <img src={record.certificateImage} alt={record.event_name || record.eventName} />
                  ) : (
                    <div className="placeholder" style={{ background: category.color + '20' }}>
                      <span style={{ color: category.color }}>{category.icon}</span>
                    </div>
                  )}
                </div>

                <div className="record-info">
                  <div className="record-meta">
                    <span className="category-badge" style={{ background: category.color }}>
                      {category.icon} {record.category}
                    </span>
                    <span className="year-badge">{year}</span>
                  </div>

                  <h3 className="record-title">{record.event_name || record.eventName}</h3>
                  
                  <p className="record-student">
                    <strong>{record.student_name || record.studentName}</strong>
                  </p>
                  
                  <p className="record-faculty">
                    {record.faculty} • Група {record.group_name || record.groupName || record.group}
                  </p>

                  <div className="record-result">
                    <span className="result-label">Результат:</span>
                    <span className="result-value">{record.result}</span>
                  </div>
                </div>
              </div>
            );
          })}
          <div className="pagination">
            <button
              className="page-btn"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              ‹ Попередня
            </button>
            <div className="page-info">
              <span className="page-current">{page}</span>
              <span className="page-sep">/</span>
              <span className="page-total">{Math.max(1, Math.ceil((total || 0) / limit))}</span>
              <span className="page-count">{total} записів</span>
            </div>
            <button
              className="page-btn"
              onClick={() => setPage(p => Math.min(Math.ceil((total || 0) / limit) || 1, p + 1))}
              disabled={page >= (Math.ceil((total || 0) / limit) || 1)}
            >
              Наступна ›
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default RecordsNew;
