-- Видаляємо старі таблиці
DROP TABLE IF EXISTS achievements CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS faculties CASCADE;

-- Створюємо таблицю факультетів
CREATE TABLE faculties (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL UNIQUE,
    short_code VARCHAR(20) UNIQUE
);

-- Додаємо факультети
INSERT INTO faculties (name, short_code) VALUES
('Факультет математики та інформатики', 'FMI'),
('Фізико-технічний факультет', 'FTF'),
('Економічний факультет', 'EF'),
('Факультет психології', 'FP'),
('Факультет іноземних мов', 'FIM'),
('Факультет фізичного виховання і спорту', 'FFVS'),
('Факультет природничих наук', 'FPN'),
('Факультет філології', 'FF'),
('Педагогічний факультет', 'PF'),
('Факультет управління', 'FU'),
('Факультет туризму', 'FT'),
('Факультет історії та міжнародних відносин', 'FHIMV');

-- Створюємо таблицю користувачів
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    role VARCHAR(20) DEFAULT 'user',
    faculty_id INT REFERENCES faculties(id),
    group_name VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Додаємо адміністратора
INSERT INTO users (username, password_hash, full_name, email, role, faculty_id)
VALUES (
    'admin',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi',
    'Головний Адміністратор',
    'admin@university.edu.ua',
    'admin',
    1
);

-- Створюємо таблицю досягнень
CREATE TABLE achievements (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    student_id INT REFERENCES users(id),
    faculty_id INT REFERENCES faculties(id),
    event_date DATE NOT NULL,
    location VARCHAR(100),
    result VARCHAR(100),
    status VARCHAR(50) DEFAULT 'approved',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Перевірка
SELECT 'Таблиці створено успішно!' as status;
SELECT COUNT(*) as faculties_count FROM faculties;
SELECT COUNT(*) as users_count FROM users;
SELECT COUNT(*) as admin_count FROM users WHERE username = 'admin';
