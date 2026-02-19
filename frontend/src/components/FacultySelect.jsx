import React, { useState, useEffect } from 'react';

const FacultySelect = ({ value, onChange, required = false }) => {
  const faculties = [
    'Факультет філології',
    'Економічний факультет',
    'Педагогічний факультет',
    'Факультет історії, політології і міжнародних відносин',
    'Факультет математики та інформатики',
    'Фізико-технічний факультет',
    'Факультет природничих наук',
    'Факультет іноземних мов',
    'Факультет психології',
    'Факультет туризму',
    'Факультет фізичного виховання і спорту',
    'Факультет управління'
  ];

  return (
    <select
      value={value}
      onChange={onChange}
      required={required}
      className="faculty-select"
    >
      <option value="">Оберіть факультет</option>
      {faculties.map((faculty, index) => (
        <option key={index} value={faculty}>
          {faculty}
        </option>
      ))}
    </select>
  );
};

export default FacultySelect;
