import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import QRCode from 'qrcode.react';
import { achievementService } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme.jsx';
import '../styles/record-details.css';

// Icon components
const UserIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
    <circle cx="12" cy="7" r="4"></circle>
  </svg>
);

const BuildingIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M3 21h18M5 21V7l8-4 8 4v14M8 21v-4a2 2 0 0 1 4 0v4"></path>
  </svg>
);

const TrophyIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M6 9v11M18 9v11M9 5a3 3 0 0 1 3-3h0a3 3 0 0 1 3 3M9 5h6"></path>
  </svg>
);

const CalendarIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);

const LocationIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
    <circle cx="12" cy="10" r="3"></circle>
  </svg>
);

const DescriptionIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);

const LinkIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
  </svg>
);

function RecordDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, isTeacher } = useAuth();
  
  const canEdit = isAdmin() || isTeacher();
  const { isDarkMode } = useTheme();
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [similarRecords, setSimilarRecords] = useState([]);
  const [similarLoading, setSimilarLoading] = useState(false);

  useEffect(() => {
    loadRecord();
  }, [id]);

  useEffect(() => {
    if (record) {
      loadSimilarRecords();
    }
  }, [record]);

  const loadRecord = async () => {
    try {
      setLoading(true);
      const response = await achievementService.getById(id);
      
      // Handle different response structures
      const recordData = response.data?.record || response.data;
      
      // Check if we got valid data
      if (!recordData || typeof recordData !== 'object' || !(recordData.event_name || recordData.eventName)) {
        throw new Error('Некоректні дані від сервера');
      }
      
      setRecord(recordData);
      setError(null);
    } catch (err) {
      setError('Запис не знайдено або сталася помилка');
    } finally {
      setLoading(false);
    }
  };

  const loadSimilarRecords = async () => {
    try {
      setSimilarLoading(true);
      const response = await achievementService.getSimilar(id);
      setSimilarRecords(response.records || []);
    } catch (err) {
      setSimilarRecords([]);
    } finally {
      setSimilarLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Ви впевнені що хочете видалити цей запис?')) return;
    
    try {
      setIsDeleting(true);
      await achievementService.delete(id);
      navigate('/records');
    } catch (err) {
      setError('Помилка видалення запису');
    } finally {
      setIsDeleting(false);
    }
  };

  const getCategoryLabel = (category) => {
    const labels = {
      'Спортивні змагання': '🏆 Спортивні змагання',
      'Академічні олімпіади': '🎓 Академічні олімпіади',
      'ІТ-конкурси': '💻 ІТ-конкурси та хакатони',
      'Творчі конкурси': '🎨 Творчі конкурси та фестивалі',
      'Міжнародні події': '🌍 Міжнародні заходи',
      'Наукові конференції': '🔬 Наукові конференції',
      'Громадська діяльність': '🤝 Громадська діяльність',
      'Волонтерство': '💝 Волонтерські проекти',
      'Студентські ініціативи': '📚 Студентські ініціативи',
      'Рекорди університету': '⭐ Рекорди університету',
      // Legacy support
      'sport': '🏆 Спортивні змагання',
      'olympiad': '🎓 Академічні олімпіади',
      'hackathon': '💻 ІТ-конкурси та хакатони',
      'art': '🎨 Творчі конкурси та фестивалі',
      'international': '🌍 Міжнародні заходи',
      'record': '⭐ Рекорди університету'
    };
    return labels[category] || category;
  };

  const getCategoryColor = (category) => {
    const colors = {
      'Спортивні змагання': '#22c55e',
      'Академічні олімпіади': '#3b82f6',
      'ІТ-конкурси': '#8b5cf6',
      'Творчі конкурси': '#f59e0b',
      'Міжнародні події': '#06b6d4',
      'Наукові конференції': '#10b981',
      'Громадська діяльність': '#f97316',
      'Волонтерство': '#ec4899',
      'Студентські ініціативи': '#6366f1',
      'Рекорди університету': '#ef4444',
      // Legacy support
      'sport': '#22c55e',
      'olympiad': '#3b82f6',
      'hackathon': '#8b5cf6',
      'art': '#f59e0b',
      'international': '#06b6d4',
      'record': '#ef4444'
    };
    return colors[category] || '#22c55e';
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'Спортивні змагання': '🏆',
      'Академічні олімпіади': '🎓',
      'ІТ-конкурси': '💻',
      'Творчі конкурси': '🎨',
      'Міжнародні події': '🌍',
      'Наукові конференції': '🔬',
      'Громадська діяльність': '🤝',
      'Волонтерство': '💝',
      'Студентські ініціативи': '📚',
      'Рекорди університету': '⭐',
      // Legacy support
      'sport': '🏆',
      'olympiad': '🎓',
      'hackathon': '💻',
      'art': '🎨',
      'international': '🌍',
      'record': '⭐'
    };
    return icons[category] || '🏆';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Дата не вказана';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Дата не вказана';
      return date.toLocaleDateString('uk-UA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return 'Дата не вказана';
    }
  };

  if (loading) {
    return (
      <div className="loading-state">
        <div className="spinner"></div>
        <p>Завантаження досягнення...</p>
      </div>
    );
  }

  if (error || !record) {
    return (
      <div className="error-state">
        <p>{error || 'Запис не знайдено'}</p>
        <button onClick={() => navigate('/records')}>Повернутися до каталогу</button>
        <button onClick={loadRecord} style={{marginLeft: '10px'}}>Спробувати ще раз</button>
      </div>
    );
  }

  const recordId = record?.id || id;
  const recordUrl = `${window.location.origin}/record/${recordId}`;

  return (
    <div className={`record-details ${isDarkMode ? 'dark-mode' : ''}`}>
      <button className="back-btn" onClick={() => navigate('/records')}>
        <span className="back-icon">←</span>
        <span>Назад до каталогу</span>
      </button>

      <div className="details-container">
        <div className="details-left">
          <div className="category-sticker" style={{ background: getCategoryColor(record.category) }}>
            {getCategoryIcon(record.category)}
          </div>
          {record.certificateImage ? (
            <div className="certificate-image">
              <img src={record.certificateImage} alt={record.eventName} />
            </div>
          ) : (
            <div className="certificate-placeholder">
              <TrophyIcon />
              <span>Сертифікат</span>
            </div>
          )}
        </div>

        <div className="details-right">
          <div className="details-header">
            {canEdit && (
              <div className="admin-actions">
                <button onClick={() => navigate(`/edit-record/${record.id}`)} className="edit-btn">✏️ Редагувати</button>
                <button onClick={handleDelete} disabled={isDeleting} className="delete-btn">
                  {isDeleting ? 'Видалення...' : '🗑️ Видалити'}
                </button>
              </div>
            )}
          </div>

          <h1 className="event-title">{record.event_name || record.eventName || 'Назва події не вказана'}</h1>

          <div className="details-info">
            {/* Учасники */}
            <div className="info-card">
              <div className="info-card-icon">
                <UserIcon />
              </div>
              <div className="info-card-content">
                <h3 className="info-card-title">Учасник(и)</h3>
                <p className="info-card-value">{record.student_name || record.studentName || 'Не вказано'}</p>
              </div>
            </div>

            {/* Факультет та група */}
            <div className="info-card">
              <div className="info-card-icon">
                <BuildingIcon />
              </div>
              <div className="info-card-content">
                <h3 className="info-card-title">Навчальний підрозділ</h3>
                <p className="info-card-value">{record.faculty || 'Не вказано'}</p>
                <p className="info-card-subtitle">Група: {record.group_name || record.groupName || record.group || 'Не вказано'}</p>
              </div>
            </div>

            {/* Результат */}
            <div className="info-card result-card">
              <div className="info-card-icon trophy-icon">
                <TrophyIcon />
              </div>
              <div className="info-card-content">
                <h3 className="info-card-title">Досягнутий результат</h3>
                <p className="result-value">{record.result || 'Не вказано'}</p>
              </div>
            </div>

            {/* Дата */}
            <div className="info-card">
              <div className="info-card-icon">
                <CalendarIcon />
              </div>
              <div className="info-card-content">
                <h3 className="info-card-title">Дата події</h3>
                <p className="info-card-value">{formatDate(record.event_date || record.eventDate)}</p>
              </div>
            </div>

            {/* Місце */}
            {record.location && (
              <div className="info-card">
                <div className="info-card-icon">
                  <LocationIcon />
                </div>
                <div className="info-card-content">
                  <h3 className="info-card-title">Місце проведення</h3>
                  <p className="info-card-value">{record.location}</p>
                </div>
              </div>
            )}

            {/* Опис */}
            {record.description && (
              <div className="info-card description-card">
                <div className="info-card-icon">
                  <DescriptionIcon />
                </div>
                <div className="info-card-content">
                  <h3 className="info-card-title">Детальний опис</h3>
                  <p className="info-card-description">{record.description}</p>
                </div>
              </div>
            )}

            {/* Посилання */}
            <div className="info-card link-card">
              <div className="info-card-icon">
                <LinkIcon />
              </div>
              <div className="info-card-content">
                <h3 className="info-card-title">Посилання на запис</h3>
                <p className="record-link">{recordUrl}</p>
              </div>
            </div>
          </div>

          <div className="qr-section">
            <div className="qr-header">
              <h3>QR-код для швидкого доступу</h3>
              <p>Відскануйте код смартфоном, щоб відкрити цей запис</p>
            </div>
            <div className="qr-code">
              <QRCode value={recordUrl} size={150} level="H" includeMargin={true} />
            </div>
          </div>
        </div>
      </div>

      <div className="related-records">
        <h3>Подібні досягнення</h3>
        {similarLoading ? (
          <p>Завантаження...</p>
        ) : similarRecords.length > 0 ? (
          <div className="similar-records-grid">
            {similarRecords.map(similar => (
              <div key={similar.id} className="similar-record-card">
                <h4>{similar.event_name || similar.eventName}</h4>
                <p className="similar-category">{getCategoryLabel(similar.category)}</p>
                <p className="similar-student">{similar.student_name || similar.studentName}</p>
                <p className="similar-date">{formatDate(similar.event_date || similar.eventDate)}</p>
              </div>
            ))}
          </div>
        ) : (
          <p>Подібних досягнень не знайдено</p>
        )}
      </div>
    </div>
  );
}

export default RecordDetails;
