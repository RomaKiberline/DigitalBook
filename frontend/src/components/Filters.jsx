import { useEffect, useState, useCallback, useMemo } from 'react';
import { facultyService } from '../services/api';
import '../styles/filters.css';

const CATEGORIES = [
  { value: 'Спортивні змагання', label: '🏆 Спортивні змагання' },
  { value: 'Академічні олімпіади', label: '🎓 Академічні олімпіади' },
  { value: 'ІТ-конкурси', label: '💻 ІТ-конкурси та хакатони' },
  { value: 'Творчі конкурси', label: '🎨 Творчі конкурси та фестивалі' },
  { value: 'Міжнародні події', label: '🌍 Міжнародні заходи' },
  { value: 'Наукові конференції', label: '🔬 Наукові конференції' },
  { value: 'Громадська діяльність', label: '🤝 Громадська діяльність' },
  { value: 'Волонтерство', label: '💝 Волонтерські проекти' },
  { value: 'Студентські ініціативи', label: '📚 Студентські ініціативи' },
  { value: 'Рекорди університету', label: '⭐ Рекорди університету' }
];

let cachedFaculties = null;

function Filters({ onFilterChange }) {
  const [faculties, setFaculties] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState('');
  const [loading, setLoading] = useState(!cachedFaculties);

  useEffect(() => {
    if (cachedFaculties) {
      setFaculties(cachedFaculties);
      setLoading(false);
      return;
    }

    const loadFaculties = async () => {
      try {
        const response = await facultyService.getAll();
        let data = response.data || [];
        
        if (!Array.isArray(data) && data && typeof data === 'object') {
          data = Object.values(data);
        }
        if (!Array.isArray(data)) {
          data = [];
        }
        
        cachedFaculties = data;
        setFaculties(data);
      } catch {
        setFaculties([]);
      } finally {
        setLoading(false);
      }
    };

    loadFaculties();
  }, []);

  useEffect(() => {
    onFilterChange({
      category: selectedCategory,
      year: selectedYear,
      faculty: selectedFaculty
    });
  }, [selectedCategory, selectedYear, selectedFaculty]);

  const currentYear = new Date().getFullYear();
  const years = useMemo(() => 
    Array.from({ length: 10 }, (_, i) => currentYear - i),
    [currentYear]
  );

  const handleReset = useCallback(() => {
    setSelectedCategory('');
    setSelectedYear('');
    setSelectedFaculty('');
  }, []);

  return (
    <div className="filters">
      <div className="filters-header">
        <h3>Фільтри</h3>
        <button onClick={handleReset} className="reset-btn">Очистити</button>
      </div>

      <div className="filter-group">
        <label>Категорія</label>
        <select 
          value={selectedCategory} 
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Вибрати категорію"
        >
          <option value="">Всі категорії</option>
          {CATEGORIES.map(cat => (
            <option key={cat.value} value={cat.value}>{cat.label}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>Рік</label>
        <select 
          value={selectedYear} 
          onChange={(e) => setSelectedYear(e.target.value)}
          aria-label="Вибрати рік"
        >
          <option value="">Всі роки</option>
          {years.map(year => (
            <option key={year} value={year}>{year}</option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>Факультет</label>
        {loading ? (
          <p>Завантаження...</p>
        ) : (
          <select 
            value={selectedFaculty} 
            onChange={(e) => setSelectedFaculty(e.target.value)}
            aria-label="Вибрати факультет"
          >
            <option value="">Всі факультети</option>
            {faculties.map(faculty => (
              <option key={faculty.id} value={faculty.id}>{faculty.name}</option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}

export default Filters;
