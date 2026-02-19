import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { statsService, achievementService } from '../services/api';
import '../styles/home.css';

function Home() {
  const [topFaculties, setTopFaculties] = useState([]);
  const [topStudents, setTopStudents] = useState([]);
  const [recentRecords, setRecentRecords] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadHomeData();
  }, []);

  const loadHomeData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Load data from backend
      const [statsRes, facultiesRes, studentsRes, recordsRes] = await Promise.all([
        statsService.getStats(new Date().getFullYear()).catch(() => ({ data: {} })),
        statsService.getTopFaculties().catch(() => ({ data: [] })),
        statsService.getTopStudents().catch(() => ({ data: [] })),
        achievementService.getAll({ page: 1, limit: 6 }).catch(() => ({ data: [] }))
      ]);

      setStats(statsRes.data || {});
      setTopFaculties(facultiesRes.data || []);
      setTopStudents(studentsRes.data || []);
      setRecentRecords(recordsRes.data || []);
    } catch (err) {
      console.error('Error loading home data:', err);
      setError('Помилка завантаження даних');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Завантаження...</div>;
  }

  return (
    <div className="home">
      <section className="hero">
        <div className="hero-decoration hero-decoration-1"></div>
        <div className="hero-decoration hero-decoration-2"></div>
        <div className="hero-decoration hero-decoration-3"></div>
        <div className="hero-content">
          <div className="hero-badge">
            <span className="icon">🏆</span>
            <span>Університетський портал досягнень</span>
          </div>
          <h1>Цифрова Книга <span>Рекордів</span></h1>
          <p>Архів спортивних досягнень, нагород та визначних результатів студентів університету</p>
          <div className="hero-buttons">
            <Link to="/records" className="btn btn-primary">Переглянути каталог →</Link>
            <Link to="/about" className="btn btn-secondary">Про університет</Link>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div className="section-header">
          <h2>Статистика</h2>
          <p>Огляд досягнень університету в цифрах</p>
        </div>
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <h3>{stats?.totalRecords || 0}</h3>
            <p>Всього досягнень</p>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👨‍🎓</div>
            <h3>{stats?.totalStudents || 0}</h3>
            <p>Студентів нагороджено</p>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏛️</div>
            <h3>{stats?.totalFaculties || 0}</h3>
            <p>Факультетів</p>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <h3>{stats?.currentYear || new Date().getFullYear()}</h3>
            <p>Поточний рік</p>
          </div>
        </div>
      </section>

      <section className="rankings-section">
        <div className="section-header">
          <h2>🏆 Рейтинги</h2>
          <p>Найкращі факультети та студенти</p>
        </div>
        <div className="rankings-grid">
          <div className="ranking-card">
            <h3><span className="icon">🏆</span> ТОП Факультетів</h3>
            <div className="ranking-list">
              {Array.isArray(topFaculties) && topFaculties.slice(0, 5).map((faculty, index) => (
                <div key={faculty.id} className="ranking-item">
                  <span className="ranking-rank">{index + 1}</span>
                  <span className="ranking-name">{faculty.name}</span>
                  <span className="ranking-count">{faculty.recordCount} нагород</span>
                </div>
              ))}
            </div>
          </div>

          <div className="ranking-card">
            <h3><span className="icon">⭐</span> ТОП Студентів</h3>
            <div className="ranking-list">
              {Array.isArray(topStudents) && topStudents.slice(0, 5).map((student, index) => (
                <div key={student.id} className="ranking-item">
                  <span className="ranking-rank">{index + 1}</span>
                  <span className="ranking-name">{student.name}</span>
                  <span className="ranking-count">{student.recordCount} досягнень</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="recent-section">
        <div className="section-header">
          <h2>Недавні досягнення</h2>
          <p>Останні записи в книзі рекордів</p>
        </div>
        <div className="recent-grid">
          {Array.isArray(recentRecords) && recentRecords.map(record => (
            <Link key={record.id} to={`/record/${record.id}`} className="recent-card">
              <div className="recent-card-image">
                {record.certificateImage ? (
                  <img src={record.certificateImage} alt={record.eventName} />
                ) : (
                  <span>🏆</span>
                )}
              </div>
              <div className="recent-card-content">
                <span className="recent-card-category">{record.category}</span>
                <h4>{record.eventName}</h4>
                <p className="recent-card-student">{record.studentName}</p>
              </div>
            </Link>
          ))}
        </div>
        <Link to="/records" className="view-all-btn">Переглянути всі досягнення →</Link>
      </section>

      <section className="categories-section">
        <div className="section-header">
          <h2>Категорії</h2>
          <p>Різноманітні види досягнень</p>
        </div>
        <div className="categories-grid">
          <div className="category-card">
            <div className="category-icon">🏆</div>
            <h3>Спортивні досягнення</h3>
            <p>Чемпіонати, турніри, рекорди</p>
          </div>
          <div className="category-card">
            <div className="category-icon">🎓</div>
            <h3>Академічні олімпіади</h3>
            <p>Конкурси знань, наукові роботи</p>
          </div>
          <div className="category-card">
            <div className="category-icon">💻</div>
            <h3>Хакатони та ІТ-конкурси</h3>
            <p>Технологічні змагання</p>
          </div>
          <div className="category-card">
            <div className="category-icon">🎨</div>
            <h3>Творчі фестивалі</h3>
            <p>Мистецькі змагання</p>
          </div>
          <div className="category-card">
            <div className="category-icon">🌍</div>
            <h3>Міжнародні події</h3>
            <p>Світові конкурси</p>
          </div>
          <div className="category-card">
            <div className="category-icon">⭐</div>
            <h3>Рекорди університету</h3>
            <p>Унікальні досягнення</p>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
