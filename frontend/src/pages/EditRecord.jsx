import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { achievementService } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme.jsx';
import '../styles/edit-record.css';

function EditRecord() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isAdmin, isTeacher, loading: authLoading } = useAuth();
  const { isDarkMode } = useTheme();
  
  const [formData, setFormData] = useState({
    studentName: '',
    faculty: '',
    group: '',
    category: 'Спортивні змагання',
    eventName: '',
    eventDate: '',
    location: '',
    result: '',
    description: ''
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Categories (canonical)
  const categories = [
    'Спортивні змагання',
    'Академічні олімпіади',
    'ІТ-конкурси',
    'Творчі конкурси',
    'Міжнародні події',
    'Рекорди університету'
  ];

  useEffect(() => {
    // Wait for auth to finish loading before checking authentication
    if (authLoading) {
      return;
    }
    
    if (!isAuthenticated) {
      // Save current location and redirect to login
      navigate('/login', { state: { from: location } });
      return;
    }
    
    // Check admin/teacher status only once after auth loads
    const canEdit = isAdmin() || isTeacher();
    if (!canEdit) {
      // Redirect non-admins away
      navigate('/records');
      return;
    }
    
    loadRecord();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isAuthenticated, authLoading]);

  const loadRecord = async () => {
    try {
      setLoading(true);
      const response = await achievementService.getById(id);
      const recordData = response.data?.record || response.data;
      
      if (recordData && (recordData.event_name || recordData.eventName)) {
        setFormData({
          studentName: recordData.student_name || recordData.studentName || '',
          faculty: recordData.faculty || '',
          group: recordData.group_name || recordData.groupName || recordData.group || '',
          category: recordData.category || 'Спортивні змагання',
          eventName: recordData.event_name || recordData.eventName || '',
          eventDate: recordData.event_date || recordData.eventDate || '',
          location: recordData.location || '',
          result: recordData.result || '',
          description: recordData.description || ''
        });
      } else {
        setError('Запис не знайдено');
      }
    } catch (err) {
      console.error('Error loading record:', err);
      setError('Помилка завантаження запису');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      await achievementService.update(id, formData);
      navigate(`/record/${id}`);
    } catch (err) {
      console.error('Error updating record:', err);
      setError('Помилка збереження. Спробуйте ще раз.');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className={`edit-record ${isDarkMode ? 'dark-mode' : ''}`}>
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Завантаження...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`edit-record ${isDarkMode ? 'dark-mode' : ''}`}>
      <div className="form-container">
        <h1>✏️ Редагування досягнення</h1>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Назва події *</label>
            <input
              type="text"
              name="eventName"
              value={formData.eventName}
              onChange={handleChange}
              required
              placeholder="Введіть назву події"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>ПІБ учасника *</label>
              <input
                type="text"
                name="studentName"
                value={formData.studentName}
                onChange={handleChange}
                required
                placeholder="Введіть ПІБ"
              />
            </div>

            <div className="form-group">
              <label>Категорія *</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Факультет *</label>
              <input
                type="text"
                name="faculty"
                value={formData.faculty}
                onChange={handleChange}
                required
                placeholder="Введіть факультет"
              />
            </div>

            <div className="form-group">
              <label>Група *</label>
              <input
                type="text"
                name="group"
                value={formData.group}
                onChange={handleChange}
                required
                placeholder="Введіть групу"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Дата події *</label>
              <input
                type="date"
                name="eventDate"
                value={formData.eventDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Місце проведення</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                placeholder="Введіть місце проведення"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Результат *</label>
            <input
              type="text"
              name="result"
              value={formData.result}
              onChange={handleChange}
              required
              placeholder="Наприклад: 1 місце, диплом, переможець"
            />
          </div>

          <div className="form-group">
            <label>Опис</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Додайте опис досягнення"
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate(`/record/${id}`)}
              className="btn btn-secondary btn-lg"
              disabled={saving}
            >
              Скасувати
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={saving}
            >
              {saving ? 'Збереження...' : '💾 Зберегти зміни'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditRecord;
