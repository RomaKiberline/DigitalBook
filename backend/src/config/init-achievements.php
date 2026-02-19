<?php
require_once __DIR__ . '/../config/database.php';

if ($pdo === null) {
    die("No database connection\n");
}

$sql = "
CREATE TABLE IF NOT EXISTS achievements (
    id SERIAL PRIMARY KEY,
    student_name VARCHAR(255) NOT NULL,
    faculty VARCHAR(255),
    group_name VARCHAR(100),
    event_name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    event_date DATE,
    location VARCHAR(255),
    result VARCHAR(255),
    description TEXT,
    year INTEGER,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Insert demo data
INSERT INTO achievements (student_name, faculty, group_name, event_name, category, event_date, location, result, description, year) VALUES
('Іван Петренко', 'Факультет інформатики', 'ІТ-31', 'Чемпіонат університету з футболу', 'Спорт', '2024-05-15', 'Спортивний комплекс', '1 місце', 'Капітан команди, забив переможний гол', 2024),
('Марія Коваль', 'Факультет економіки', 'ЕК-22', 'Міжнародна наукова конференція', 'Наука', '2024-03-20', 'Конференц-зал', 'Диплом І ступеня', 'Найкраща студентська робота', 2024),
('Олександр Сидоренко', 'Факультет права', 'ПР-15', 'Концерт студентської творчості', 'Мистецтво', '2024-04-10', 'Актова зала', 'Гран-прі', 'Сольний виступ з фортепіано', 2024)
ON CONFLICT DO NOTHING;
";

try {
    $pdo->exec($sql);
    echo "Table created and demo data inserted!\n";
} catch (PDOException $e) {
    echo "Error: " . $e->getMessage() . "\n";
}
