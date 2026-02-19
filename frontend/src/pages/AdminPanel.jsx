import { useEffect, useState, useCallback, memo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { achievementService, statsService } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { BarChart, PieChart, ProgressRing, AnimatedCounter, TimelineChart, TopPerformers } from '../components/Charts';
import '../styles/admin-panel-new.css';

// Skeleton component for loading states
const SkeletonCard = memo(() => (
  <div className="stat-card skeleton">
    <div className="skeleton-text skeleton-number"></div>
    <div className="skeleton-text skeleton-label"></div>
  </div>
));

const SkeletonTable = memo(() => (
  <div className="skeleton-table">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="skeleton-row">
        <div className="skeleton-cell" style={{ width: '20%' }}></div>
        <div className="skeleton-cell" style={{ width: '20%' }}></div>
        <div className="skeleton-cell" style={{ width: '15%' }}></div>
        <div className="skeleton-cell" style={{ width: '25%' }}></div>
        <div className="skeleton-cell" style={{ width: '15%' }}></div>
        <div className="skeleton-cell" style={{ width: '5%' }}></div>
      </div>
    ))}
  </div>
));

// Error boundary component
const ErrorFallback = ({ error, onRetry }) => (
  <div className="error-container fade-in">
    <div className="error-icon">⚠️</div>
    <h3>Щось пішло не так</h3>
    <p>{error}</p>
    <button onClick={onRetry} className="btn btn-primary pulse">
      Спробувати ще раз
    </button>
  </div>
);

// Success notification
const SuccessToast = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="toast success fade-in-up">
      <span>✅ {message}</span>
      <button onClick={onClose}>×</button>
    </div>
  );
};

function AdminPanel() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [stats, setStats] = useState({
    overview: { totalAchievements: 0, totalStudents: 0, totalFaculties: 0, activeParticipants: 0 },
    categories: {},
    types: {},
    monthlyActivity: [],
    comparisons: {},
    topFacultets: [],
    topStudents: [],
    yearlyGoals: {}
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('overview');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  // Track if component is mounted
  const isMountedRef = useRef(false);
  const hasLoadedRef = useRef(false);

  // Check admin status once
  const userRole = (user?.role ?? user?.data?.role ?? '').toString().toLowerCase();
  const isAdminUser = userRole === 'admin';

  // DEBUG: Log auth state
  useEffect(() => {
    console.log('AdminPanel Debug:', {
      authLoading,
      user,
      userRole,
      isAdminUser,
      records: records.length,
      tab
    });
  }, [authLoading, user, userRole, isAdminUser, records, tab]);

  // Optimized data fetching - runs when needed
  const loadAdminData = useCallback(async () => {
    try {
      if (isMountedRef.current) {
        setLoading(true);
      }
      setError(null);
      
      // Load data from backend
      const [recordsRes, statsRes, topFacultiesRes, topStudentsRes, chartDataRes] = await Promise.allSettled([
        achievementService.getAll({ limit: 100 }),
        statsService.getStats(new Date().getFullYear()),
        statsService.getTopFaculties(),
        statsService.getTopStudents(),
        statsService.getChartData()
      ]);

      // Extract data from responses
      const recordsData = recordsRes.status === 'fulfilled' 
        ? recordsRes.value.data?.records || recordsRes.value.data || []
        : [];
      
      const statsData = statsRes.status === 'fulfilled'
        ? statsRes.value.data || {}
        : {};

      const topFacultiesData = topFacultiesRes.status === 'fulfilled'
        ? topFacultiesRes.value.data || []
        : [];

      const topStudentsData = topStudentsRes.status === 'fulfilled'
        ? topStudentsRes.value.data || []
        : [];

      const chartData = chartDataRes.status === 'fulfilled'
        ? chartDataRes.value.data || {}
        : {};

      // DEBUG: Log responses
      console.log('Backend responses:', {
        records: recordsRes.status,
        stats: statsRes.status,
        topFaculties: topFacultiesRes.status,
        topStudents: topStudentsRes.status,
        chartDataStatus: chartDataRes.status,
        recordsData: recordsData.length,
        statsData,
        topFacultiesData,
        topStudentsData,
        chartData
      });

      // Use only real data from backend
      const combinedStats = {
        overview: {
          totalAchievements: recordsData.length,
          totalStudents: statsData.totalStudents || 0,
          totalFaculties: statsData.totalFaculties || 0,
          activeParticipants: new Set(recordsData.map(r => r.student_name || r.studentName)).size
        },
        categories: chartData.categories || {},
        types: chartData.types || {},
        monthlyActivity: chartData.monthlyActivity || [],
        comparisons: chartData.comparisons || {},
        topFacultets: topFacultiesData,
        topStudents: topStudentsData,
        yearlyGoals: chartData.yearlyGoals || {}
      };

      // Only update state if component is still mounted
      if (isMountedRef.current) {
        setRecords(recordsData);
        setStats(combinedStats);
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
      if (isMountedRef.current) {
        setError('Помилка завантаження даних. Перевірте з\'єднання з сервером.');
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Load data when auth is ready and user is admin
  useEffect(() => {
    isMountedRef.current = true;

    if (!authLoading && isAdminUser) {
      loadAdminData();
    }
    
    return () => {
      isMountedRef.current = false;
    };
  }, [authLoading, isAdminUser, loadAdminData]);

  // Handler for adding new record
  const handleAddRecord = () => {
    navigate('/add-record');
  };

  // Handler for exporting data
  const handleExport = () => {
    const dataStr = JSON.stringify(records, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `achievements_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setSuccessMessage('Дані успішно експортовано');
  };

  // Handler for settings
  const handleSettings = () => {
    setSuccessMessage('Налаштування в розробці 🔧');
  };
  const handleDelete = useCallback(async (recordId) => {
    try {
      await achievementService.delete(recordId);
      setRecords(prev => prev.filter(r => r.id !== recordId));
      setDeleteConfirm(null);
      setSuccessMessage('Запис успішно видалено');
    } catch (error) {
      console.error('Помилка видалення:', error);
      setError('Не вдалося видалити запис. Спробуйте ще раз.');
    }
  }, []);

  const handleEdit = (recordId) => {
    navigate(`/edit-record/${recordId}`);
  };

  if (authLoading) {
    return (
      <div className="admin-panel">
        <header className="admin-header fade-in">
          <div className="header-content">
            <div>
              <h1>⚙️ Панель адміністратора</h1>
              <p className="welcome-text">Завантаження...</p>
            </div>
          </div>
        </header>
        <main className="admin-content fade-in">
          <section className="admin-overview">
            <h2>📊 Статистика системи</h2>
            <div className="stats-grid">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          </section>
        </main>
      </div>
    );
  }

  if (!isAdminUser) {
    return (
      <div className="access-denied fade-in">
        <div className="access-denied-content">
          <div className="access-icon">🚫</div>
          <h2>Доступ заборонено</h2>
          <p>Потрібні права адміністратора для перегляду цієї сторінки.</p>
          <p className="hint">Увійдіть як адміністратор (email: admin@university.local)</p>
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorFallback error={error} onRetry={loadAdminData} />;
  }

  return (
    <div className="admin-panel">
      {successMessage && (
        <SuccessToast 
          message={successMessage} 
          onClose={() => setSuccessMessage(null)} 
        />
      )}

      <header className="admin-header fade-in">
        <div className="header-content">
          <div>
            <h1>⚙️ Панель адміністратора</h1>
            <p className="welcome-text">Ласкаво просимо, <span className="user-name">Адміністратор</span></p>
          </div>
          <div className="header-actions">
            <button 
              className="btn btn-refresh"
              onClick={() => {
                loadAdminData();
              }}
              disabled={loading}
            >
              {loading ? '⟳' : '↻'} Оновити
            </button>
          </div>
        </div>
      </header>

      <div className="admin-container">
        <nav className="admin-tabs">
          {[
            { id: 'overview', label: '📊 Огляд' },
            { id: 'records', label: '📝 Записи' },
            { id: 'analytics', label: '📈 Аналітика' }
          ].map(({ id, label }) => (
            <button
              key={id}
              className={`tab ${tab === id ? 'active' : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <main className="admin-content fade-in">
        {tab === 'overview' && (
          <section className="admin-overview">
            <h2>📊 Статистика системи</h2>
            <div className="stats-grid">
              <div className="stat-card slide-up" style={{ animationDelay: '0.1s' }}>
                <div className="stat-icon">🏆</div>
                <h3>{stats.overview.totalAchievements}</h3>
                <p>Всього досягнень</p>
              </div>
              <div className="stat-card slide-up" style={{ animationDelay: '0.2s' }}>
                <div className="stat-icon">👨‍🎓</div>
                <h3>{stats.overview.totalStudents}</h3>
                <p>Студентів</p>
              </div>
              <div className="stat-card slide-up" style={{ animationDelay: '0.3s' }}>
                <div className="stat-icon">🏛️</div>
                <h3>{stats.overview.totalFaculties}</h3>
                <p>Факультетів</p>
              </div>
              <div className="stat-card slide-up highlight" style={{ animationDelay: '0.4s' }}>
                <div className="stat-icon">⭐</div>
                <h3>{stats.overview.activeParticipants}</h3>
                <p>Активних учасників</p>
              </div>
            </div>

            <div className="quick-actions">
              <h3>Швидкі дії</h3>
              <div className="action-buttons">
                <button className="action-btn" onClick={handleAddRecord}>
                  <span>➕</span> Додати запис
                </button>
                <button className="action-btn" onClick={handleExport}>
                  <span>📥</span> Експорт даних
                </button>
                <button className="action-btn" onClick={handleSettings}>
                  <span>⚙️</span> Налаштування
                </button>
              </div>
            </div>
          </section>
        )}

        {tab === 'records' && (
          <section className="admin-records">
            <h2>Управління записами</h2>
            <div className="records-table-wrapper">
              <table className="records-table">
                <thead>
                  <tr>
                    <th>Студент</th>
                    <th>Факультет</th>
                    <th>Категорія</th>
                    <th>Подія</th>
                    <th>Дата</th>
                    <th>Дії</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map(record => (
                    <tr key={record.id}>
                      <td>{record.student_name || record.studentName}</td>
                      <td>{record.faculty}</td>
                      <td>{record.category}</td>
                      <td>{record.event_name || record.eventName}</td>
                      <td>{new Date(record.event_date || record.eventDate).toLocaleDateString('uk-UA')}</td>
                      <td className="actions">
                        <button className="btn-small edit" onClick={() => handleEdit(record.id)}>✏️</button>
                        <button 
                          className="btn-small delete"
                          onClick={() => setDeleteConfirm(record.id)}
                        >
                          🗑️
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {deleteConfirm && (
              <div className="delete-confirm">
                <p>Ви впевнені що хочете видалити цей запис?</p>
                <button 
                  onClick={() => handleDelete(deleteConfirm)}
                  className="btn btn-danger"
                >
                  Видалити
                </button>
                <button 
                  onClick={() => setDeleteConfirm(null)}
                  className="btn btn-secondary"
                >
                  Скасувати
                </button>
              </div>
            )}
          </section>
        )}

        {tab === 'analytics' && (
          <section className="admin-analytics">
            <h2>📈 Аналітика та статистика</h2>
            
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">🏆</div>
                <h3>{stats.overview.totalAchievements}</h3>
                <p>Всього досягнень</p>
              </div>
              <div className="stat-card">
                <div className="stat-icon">👨‍🎓</div>
                <h3>{stats.overview.totalStudents}</h3>
                <p>Студентів</p>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🏛️</div>
                <h3>{stats.overview.totalFaculties}</h3>
                <p>Факультетів</p>
              </div>
              <div className="stat-card">
                <div className="stat-icon">⭐</div>
                <h3>{stats.overview.activeParticipants}</h3>
                <p>Активних учасників</p>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="charts-row">
              <BarChart 
                title="🏆 Досягнення за категоріями"
                data={Object.entries(stats.categories).map(([label, value], index) => ({
                  label,
                  value,
                  color: ['#16a34a', '#22c55e', '#15803d', '#4ade80', '#86efac', '#bbf7d0'][index]
                }))}
              />
              
              <PieChart 
                title="📊 Розподіл за типами"
                data={Object.entries(stats.types).map(([label, value], index) => {
                  const labels = {
                    'sport': 'Спортивні змагання',
                    'science': 'Академічні олімпіади',
                    'creativity': 'Творчі конкурси',
                    'hackathon': 'ІТ-конкурси'
                  };
                  return {
                    label: labels[label] || label,
                    value,
                    color: ['#16a34a', '#22c55e', '#15803d', '#4ade80'][index] || '#6b7280'
                  };
                })}
              />
            </div>

            {/* Timeline */}
            <TimelineChart 
              title="📅 Активність за місяцями"
              data={stats.monthlyActivity}
            />

            {/* Sport vs Science Comparison */}
            <div className="charts-row" style={{ marginTop: '16px' }}>
              <PieChart 
                title="⚽ Спортивні змагання vs Академічні олімпіади"
                data={[
                  { label: 'Спортивні змагання', value: stats.comparisons?.sportVsScience?.sport || 0, color: '#16a34a' },
                  { label: 'Академічні олімпіади', value: stats.comparisons?.sportVsScience?.science || 0, color: '#22c55e' },
                ]}
              />
              <PieChart 
                title="🎨 Творчі конкурси vs ІТ-конкурси"
                data={[
                  { label: 'Творчі конкурси', value: stats.comparisons?.creativityVsHackathons?.creativity || 0, color: '#15803d' },
                  { label: 'ІТ-конкурси', value: stats.comparisons?.creativityVsHackathons?.hackathons || 0, color: '#4ade80' },
                ]}
              />
            </div>

            {/* Top Performers */}
            <div className="charts-row">
              <TopPerformers 
                title="🏅 Топ факультетів"
                icon="🏛️"
                data={Array.isArray(stats.topFacultets) ? stats.topFacultets.slice(0, 4).map(faculty => ({
                  name: faculty.name,
                  detail: `${faculty.achievements} досягнень`,
                  score: faculty.achievements
                })) : []}
              />
              
              <TopPerformers 
                title="👨‍🎓 Топ студентів"
                icon="👤"
                data={Array.isArray(stats.topStudents) ? stats.topStudents.slice(0, 3).map(student => ({
                  name: student.name,
                  detail: `${student.faculty}, ${student.achievements} нагород`,
                  score: student.achievements
                })) : []}
              />
            </div>

            {/* Progress Rings */}
            <div className="charts-row" style={{ marginTop: '30px' }}>
              <div className="chart-container">
                <h4 className="chart-title">🎯 Ціль на рік</h4>
                <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: '20px' }}>
                  <ProgressRing value={stats.yearlyGoals?.achievementsProgress || 0} max={100} label="Досягнень" color="#16a34a" />
                  <ProgressRing value={stats.yearlyGoals?.studentsProgress || 0} max={100} label="Студентів" color="#22c55e" />
                  <ProgressRing value={stats.yearlyGoals?.activityProgress || 0} max={100} label="Активність" color="#15803d" />
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      </div>
    </div>
  );
}

export default AdminPanel;
