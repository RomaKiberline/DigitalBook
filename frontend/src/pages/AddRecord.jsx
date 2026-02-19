import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { achievementService } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import FacultySelect from '../components/FacultySelect';
import '../styles/add-record.css';

function AddRecord() {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, isTeacher, user } = useAuth();
  
  const canAddRecord = isAdmin() || isTeacher();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    studentName: '',
    faculty: '',
    group: '',
    category: 'Спортивні змагання',
    eventName: '',
    eventDate: new Date().toISOString().split('T')[0],
    location: '',
    result: '1 місце',
    description: '',
    certificate: null
  });

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  }, []);

  const handleFileChange = useCallback((e) => {
    const file = e.target.files[0];
    setFormData(prev => ({
      ...prev,
      certificate: file
    }));
  }, []);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();
    setError(null);

    try {
      setLoading(true);

      const response = await achievementService.create(formData);
      
      if (response.data.id) {
        navigate(`/record/${response.data.id}`);
      }
    } catch (err) {
      console.error('Error adding record:', err);
      setError('Помилка додавання запису');
    } finally {
      setLoading(false);
    }
  }, [formData, navigate]);

  if (!isAuthenticated) {
    return (
      <div className="error">
        <p>Будь ласка, увійдіть в акаунт щоб додати запис</p>
        <button onClick={() => navigate('/login')}>Вхід</button>
      </div>
    );
  }

  if (!canAddRecord) {
    return (
      <div className="error">
        <p>⛔ У вас немає прав для додавання записів</p>
        <p>Тільки адміністратори можуть додавати досягнення</p>
        <button onClick={() => navigate('/records')}>Повернутися до каталогу</button>
      </div>
    );
  }

  const categories = [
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

  const resultOptions = [
    '1 місце',
    '2 місце',
    '3 місце',
    'Диплом',
    'Сертифікат',
    'Рекорд',
    'Нагорода',
    'Грамота'
  ];

  return (
    <div className="add-record">
      <div className="form-header">
        <h1>Додати нагороду</h1>
        <p>Заповніть форму щоб додати нове досягнення</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit} className="record-form">
        <div className="form-section">
          <h2>Інформація про учасника</h2>
          
          <div className="form-group">
            <label htmlFor="studentName">ПІБ студента/команди *</label>
            <input
              type="text"
              id="studentName"
              name="studentName"
              value={formData.studentName}
              onChange={handleInputChange}
              placeholder="Введіть ім'я"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="faculty">Факультет *</label>
              <FacultySelect
                value={formData.faculty}
                onChange={(e) => handleInputChange({ target: { name: 'faculty', value: e.target.value } })}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="group">Група *</label>
              <input
                type="text"
                id="group"
                name="group"
                value={formData.group}
                onChange={handleInputChange}
                placeholder="ІПЗ-21"
                required
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Інформація про досягнення</h2>
          
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="category">Категорія *</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                required
              >
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="result">Результат *</label>
              <select
                id="result"
                name="result"
                value={formData.result}
                onChange={handleInputChange}
                required
              >
                {resultOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="eventName">Назва події *</label>
            <input
              type="text"
              id="eventName"
              name="eventName"
              value={formData.eventName}
              onChange={handleInputChange}
              placeholder="Чемпіонат з програмування"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="eventDate">Дата проведення *</label>
              <input
                type="date"
                id="eventDate"
                name="eventDate"
                value={formData.eventDate}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="location">Місце проведення</label>
              <input
                type="text"
                id="location"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                placeholder="Місто, область"
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="description">Опис (необов'язково)</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Додаткова інформація про досягнення"
              rows={5}
            />
          </div>
        </div>

        <div className="form-section">
          <h2>Підтвердження</h2>
          
          <div className="form-group">
            <label htmlFor="certificate">Сертифікат/Фото</label>
            <div className="file-upload-wrapper">
              <input
                type="file"
                id="certificate"
                name="certificate"
                onChange={handleFileChange}
                accept="image/*,.pdf"
              />
              <label htmlFor="certificate" className="file-upload-btn">
                <span className="icon">📁</span>
                <span>Обрати файл</span>
              </label>
              {formData.certificate && (
                <div className="file-name">
                  <span>✓</span>
                  <span>{formData.certificate.name}</span>
                </div>
              )}
            </div>
            <small className="file-requirements">
              <span className="icon">ℹ️</span>
              Формати: JPG, PNG, PDF (макс. 10MB)
            </small>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" onClick={() => navigate('/records')} className="btn btn-secondary">
            Скасувати
          </button>
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Додавання...' : 'Додати запис'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddRecord;
