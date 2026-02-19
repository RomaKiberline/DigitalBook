-- Факультети
CREATE TABLE faculties (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL UNIQUE,
  short_code VARCHAR(20) UNIQUE
);

-- Користувачі
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  username VARCHAR(255) UNIQUE,
  email VARCHAR(255) UNIQUE,
  password_hash VARCHAR(255),
  full_name VARCHAR(255),
  role VARCHAR(50) NOT NULL DEFAULT 'student',
  faculty_id INT REFERENCES faculties(id),
  group_name VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Досягнення
CREATE TABLE achievements (
  id SERIAL PRIMARY KEY,
  student_name VARCHAR(255) NOT NULL,
  faculty VARCHAR(200) NOT NULL,
  group_name VARCHAR(50) NOT NULL,
  event_name VARCHAR(300) NOT NULL,
  category VARCHAR(50) NOT NULL,
  event_date DATE NOT NULL,
  location VARCHAR(255),
  result VARCHAR(100),
  description TEXT,
  certificate_image VARCHAR(500),
  year INT NOT NULL,
  created_by INT REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
