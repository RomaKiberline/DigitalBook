import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { achievementService } from '../services/api';
import { useTheme } from '../hooks/useTheme.jsx';
import { BarChart, PieChart } from '../components/Charts';
import '../styles/faculty.css';

function Faculty() {
  const { facultyName } = useParams();
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadFacultyRecords();
  }, [facultyName]);

  const loadFacultyRecords = async () => {
    try {
      setLoading(true);
      const response = await achievementService.getAll();
      const allRecords = response.data?.records || response.data || [];
      
      // Filter records for this faculty
      const facultyRecords = allRecords.filter(r => 
        r.faculty?.toLowerCase() === facultyName?.toLowerCase() ||
        r.faculty?.includes(facultyName)
      );
      
      setRecords(facultyRecords);
    } catch (err) {
      setError('Не вдалося завантажити досягнення факультету');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  // Statistics
  const stats = useMemo(() => {
    const total = records.length;
    const students = new Set(records.map(r => r.studentName)).size;
    const categories = {};
    
    records.forEach(r => {
      const cat = r.category || 'Інше';
      categories[cat] = (categories[cat] || 0) + 1;
    });
    
    return { total, students, categories };
  }, [records]);

  // Chart data
  const categoryData = useMemo(() => {
    const colors = ['#16a34a', '#22c55e', '#15803d', '#4ade80', '#86efac'];
    return Object.entries(stats.categories).map(([label, value], index) => ({
      label,
      value,
      color: colors[index % colors.length]
    }));
  }, [stats.categories]);

  const handleRecordClick = (id) => {
    navigate(`/record/${id}`);
  };

  if (loading) {
    return (
      <div className={`faculty-page ${isDarkMode ? 'dark-mode' : ''}`}>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Завантаження досягнень факультету...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`faculty-page ${isDarkMode ? 'dark-mode' : ''}`}>
        <div className="error-state">
          <p>{error}</p>
          <button onClick={loadFacultyRecords}>Спробувати ще раз</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`faculty-page ${isDarkMode ? 'dark-mode' : ''}`}>
      {/* Header */}
      <div className="faculty-header">
        <h1>🏛️ {facultyName}</h1>
        <p className="faculty-subtitle">
          {stats.total} {stats.total === 1 ? 'досягнення' : stats.total < 5 ? 'досягнення' : 'досягнень'} • {stats.students} {stats.students === 1 ? 'студент' : stats.students < 5 ? 'студенти' : 'студентів'}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="faculty-stats">
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <h3>{stats.total}</h3>
          <p>Досягнень</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👨‍🎓</div>
          <h3>{stats.students}</h3>
          <p>Студентів</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <h3>{Object.keys(stats.categories).length}</h3>
          <p>Категорій</p>
        </div>
      </div>

      {/* Charts */}
      {categoryData.length > 0 && (
        <div className="faculty-charts">
          <BarChart 
            title="🏆 Досягнення за категоріями"
            data={categoryData}
          />
          <PieChart 
            title="📊 Розподіл за категоріями"
            data={categoryData.slice(0, 5)}
          />
        </div>
      )}

      {/* Records List */}
      <div className="faculty-records">
        <h2>📋 Список досягнень</h2>
        
        {records.length === 0 ? (
          <div className="empty-state">
            <p>Немає досягнень для цього факультету</p>
          </div>
        ) : (
          <div className="records-list">
            {records.map(record => (
              <div 
                key={record.id} 
                className="record-item"
                onClick={() => handleRecordClick(record.id)}
              >
                <div className="record-info">
                  <h3>{record.eventName}</h3>
                  <p className="record-student">
                    <strong>{record.studentName}</strong> • Група {record.group}
                  </p>
                  <p className="record-details">
                    {record.category} • {new Date(record.eventDate).toLocaleDateString('uk-UA')} • {record.result}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Faculty;
