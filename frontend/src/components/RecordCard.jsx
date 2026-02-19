import React, { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/record-card.css';

const CATEGORY_ICONS = {
  'Спорт': '🏆',
  'Наука': '🎓',
  'Хакатон': '💻',
  'Мистецтво': '🎨',
  'Міжнародні': '🌍',
  'Рекорд': '⭐'
};

function RecordCard({ record }) {
  const navigate = useNavigate();

  const handleClick = useCallback(() => {
    navigate(`/record/${record.id}`);
  }, [record.id]);

  const icon = CATEGORY_ICONS[record.category] || '🏅';

  return (
    <div className="record-card" onClick={handleClick} style={{ height: 'auto', minHeight: 'auto' }}>
      <div className="record-card-header">
        <span className="category-badge">{icon} {record.category}</span>
        <span className="year-badge">{new Date(record.eventDate).getFullYear()}</span>
      </div>

      {record.certificateImage && (
        <div className="record-card-image" style={{ height: 'auto' }}>
          <img src={record.certificateImage} alt={record.eventName} />
        </div>
      )}

      <div className="record-card-content" style={{ height: 'auto' }}>
        <h3 className="record-title">{record.eventName}</h3>
        <p className="record-student"><strong>{record.studentName}</strong></p>
        <p className="record-faculty">{record.faculty} • Група {record.group}</p>
        
        <div className="record-details" style={{ marginBottom: 0 }}>
          <div className="detail">
            <span className="label">Результат:</span>
            <span className="value">{record.result}</span>
          </div>
          <div className="detail">
            <span className="label">Дата:</span>
            <span className="value">{new Date(record.eventDate).toLocaleDateString('uk-UA')}</span>
          </div>
        </div>

        {record.description && (
          <p className="record-description">{record.description}</p>
        )}
      </div>
    </div>
  );
}

export default React.memo(RecordCard);
