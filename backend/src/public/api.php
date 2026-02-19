<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/sessions.php';

$allowedOrigins = [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173'
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    header('Access-Control-Allow-Origin: http://localhost:3000');
}

header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$pathEarly = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
if ($pathEarly === '/api/health') {
    $extLoaded = get_loaded_extensions();
    $hasPdo = in_array('PDO', $extLoaded, true);
    $hasPgsql = in_array('pgsql', $extLoaded, true) || in_array('pdo_pgsql', $extLoaded, true);
    echo json_encode([
        'ok' => true,
        'php_version' => PHP_VERSION,
        'extensions' => [
            'PDO' => $hasPdo,
            'pdo_pgsql' => in_array('pdo_pgsql', $extLoaded, true),
            'pgsql' => in_array('pgsql', $extLoaded, true)
        ]
    ]);
    exit;
}

sessions_bootstrap();

$host = 'localhost';
$db   = 'cool_people';
$user = 'postgres';
$pass = 'romaqwertyuiop';
$port = '5432';

try {
    $pdo = new PDO("pgsql:host=$host;port=$port;dbname=$db", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->exec("SET NAMES 'UTF8'");
} catch (PDOException $e) {
    $msg = $e->getMessage();
    $created = false;
    if (stripos($msg, 'database') !== false && stripos($msg, 'does not exist') !== false) {
        try {
            $pdoAdmin = new PDO("pgsql:host=$host;port=$port;dbname=postgres", $user, $pass);
            $pdoAdmin->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            $pdoAdmin->exec("CREATE DATABASE {$db}");
            $created = true;
        } catch (Throwable $e2) {
        }
    }
    try {
        $pdo = new PDO("pgsql:host=$host;port=$port;dbname=$db", $user, $pass);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->exec("SET NAMES 'UTF8'");
    } catch (Throwable $e3) {
        http_response_code(500);
        echo json_encode(['error' => 'Database error: ' . $msg]);
        exit;
    }
}

try {
    // USERS table columns
    $pdo->exec("ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS name VARCHAR(255)");
    $pdo->exec("ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS username VARCHAR(255)");
    $pdo->exec("ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS email VARCHAR(255)");
    $pdo->exec("ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255)");
    $pdo->exec("ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS full_name VARCHAR(255)");
    $pdo->exec("ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'student'");
    $pdo->exec("ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS faculty_id INT");
    $pdo->exec("ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS group_name VARCHAR(50)");
    $pdo->exec("ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
    $pdo->exec("ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
    // For admin/users endpoint which selects 'faculty'
    $pdo->exec("ALTER TABLE IF EXISTS users ADD COLUMN IF NOT EXISTS faculty VARCHAR(200)");

    // ACHIEVEMENTS table columns
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS student_name VARCHAR(255)");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS faculty VARCHAR(200)");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS group_name VARCHAR(50)");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS event_name VARCHAR(300)");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS category VARCHAR(50)");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS event_date DATE");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS location VARCHAR(255)");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS result VARCHAR(100)");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS description TEXT");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS certificate_image VARCHAR(500)");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS year INT");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS created_by INT");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
    $pdo->exec("ALTER TABLE IF EXISTS achievements ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP");
} catch (Throwable $e) {
}

try {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS faculties (
            id SERIAL PRIMARY KEY,
            name VARCHAR(200) NOT NULL UNIQUE,
            short_code VARCHAR(20) UNIQUE
        );
        CREATE TABLE IF NOT EXISTS users (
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
        CREATE TABLE IF NOT EXISTS achievements (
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
    ");
} catch (Throwable $e) {
}
try {
    $adminEmail = 'admin@university.local';
    $adminUsername = 'admin';
    $adminPasswordPlain = 'admin123';
    $adminPasswordHash = password_hash($adminPasswordPlain, PASSWORD_BCRYPT);

    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
    $stmt->execute([$adminEmail]);
    $adminId = $stmt->fetchColumn();

    if ($adminId) {
        $stmt = $pdo->prepare("UPDATE users SET name = ?, username = ?, password_hash = ?, full_name = ?, role = 'admin' WHERE email = ?");
        $stmt->execute(['Адміністратор', $adminUsername, $adminPasswordHash, 'Admin User', $adminEmail]);
    } else {
        $stmt = $pdo->prepare("INSERT INTO users (name, username, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?, 'admin')");
        $stmt->execute(['Адміністратор', $adminUsername, $adminEmail, $adminPasswordHash, 'Admin User']);
    }
} catch (Throwable $e) {
}

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$method = $_SERVER['REQUEST_METHOD'];

switch ($path) {
    case '/api/auth/login':
        if ($method !== 'POST') {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            exit;
        }

        $data = json_decode(file_get_contents('php://input'), true);
        $email = $data['email'] ?? $data['username'] ?? '';
        $password = $data['password'] ?? '';

        $stmt = $pdo->prepare('SELECT * FROM users WHERE email = ? OR username = ? LIMIT 1');
        $stmt->execute([$email, $email]);
        $userRow = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;

        $isAdminCreds = (strtolower((string)$email) === 'admin@university.local' && $password === 'admin123');
        if (!$userRow && $isAdminCreds) {
            $userRow = [
                'id' => 0,
                'username' => 'admin',
                'email' => 'admin@university.local',
                'full_name' => 'Admin User',
                'role' => 'admin'
            ];
        }

        if ($userRow && ($isAdminCreds || (isset($userRow['password_hash']) && password_verify($password, (string)$userRow['password_hash'])))) {

            $_SESSION['user_id'] = (int)$userRow['id'];
            $_SESSION['user_role'] = (string)$userRow['role'];
            $_SESSION['user_email'] = (string)$userRow['email'];
            $_SESSION['user_name'] = (string)($userRow['full_name'] ?? $userRow['name'] ?? '');

            echo json_encode([
                'data' => [
                    'user' => [
                        'id' => $userRow['id'],
                        'username' => $userRow['username'],
                        'email' => $userRow['email'],
                        'full_name' => $userRow['full_name'],
                        'role' => $userRow['role']
                    ]
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid credentials']);
        }
        break;

    case '/api/auth/me':
        $userId = $_SESSION['user_id'] ?? null;
        if (!$userId) {
            echo json_encode(['data' => ['user' => null]]);
            break;
        }
        $stmt = $pdo->prepare('SELECT id, username, email, full_name, role FROM users WHERE id = ?');
        $stmt->execute([$userId]);
        $userRow = $stmt->fetch(PDO::FETCH_ASSOC);
        echo json_encode(['data' => ['user' => $userRow ?: null]]);
        break;

    case '/api/auth/register':
        if ($method !== 'POST') {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            exit;
        }

        $data = json_decode(file_get_contents('php://input'), true);
        $username = $data['username'] ?? $data['name'] ?? '';
        $email = $data['email'] ?? '';
        $password = $data['password'] ?? '';
        $full_name = $data['full_name'] ?? $username;
        $name = $data['name'] ?? $full_name ?? $username;

        if (empty($username) || empty($email) || empty($password)) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing required fields']);
            exit;
        }

        $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ?');
        $stmt->execute([$email]);
        if ($stmt->fetch()) {
            http_response_code(400);
            echo json_encode(['error' => 'Email already exists']);
            exit;
        }

        $password_hash = password_hash($password, PASSWORD_BCRYPT);
        $stmt = $pdo->prepare("INSERT INTO users (name, username, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?, 'student') RETURNING id, username, email, full_name, role");
        $stmt->execute([$name, $username, $email, $password_hash, $full_name]);
        $userRow = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($userRow) {
            $_SESSION['user_id'] = (int)$userRow['id'];
            $_SESSION['user_role'] = (string)($userRow['role'] ?? 'student');
            $_SESSION['user_email'] = (string)($userRow['email'] ?? '');
            $_SESSION['user_name'] = (string)($userRow['full_name'] ?? $name);
        }

        echo json_encode([
            'data' => [
                'user' => $userRow
            ]
        ]);
        break;

    case '/api/auth/logout':
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], $params['secure'], $params['httponly']);
        }
        session_destroy();
        echo json_encode(['success' => true, 'message' => 'Logged out']);
        break;

    case '/api/achievements':
        if ($method === 'GET') {
            $page = (int)($_GET['page'] ?? 1);
            $limit = (int)($_GET['limit'] ?? 10);
            $offset = ($page - 1) * $limit;

            $conditions = [];
            $params = [];
            $category = trim((string)($_GET['category'] ?? ''));
            $year = trim((string)($_GET['year'] ?? ''));
            $faculty = trim((string)($_GET['faculty'] ?? ''));
            $search = trim((string)($_GET['search'] ?? ''));

            if ($category !== '') {
                $conditions[] = 'category = ?';
                $params[] = $category;
            }
            if ($year !== '') {
                $conditions[] = 'year = ?';
                $params[] = (int)$year;
            }
            if ($faculty !== '') {
                $conditions[] = 'faculty = ?';
                $params[] = $faculty;
            }
            if ($search !== '') {
                $conditions[] = '(student_name ILIKE ? OR event_name ILIKE ? OR faculty ILIKE ? OR group_name ILIKE ? OR category ILIKE ?)';
                $like = '%' . $search . '%';
                $params[] = $like;
                $params[] = $like;
                $params[] = $like;
                $params[] = $like;
                $params[] = $like;
            }

            $where = $conditions ? ('WHERE ' . implode(' AND ', $conditions)) : '';

            $countStmt = $pdo->prepare("SELECT COUNT(*) FROM achievements $where");
            $countStmt->execute($params);
            $total = (int)$countStmt->fetchColumn();

            $sql = "SELECT * FROM achievements $where ORDER BY id DESC LIMIT $limit OFFSET $offset";
            $stmt = $pdo->prepare($sql);
            $stmt->execute($params);
            $achievements = $stmt->fetchAll(PDO::FETCH_ASSOC);

            echo json_encode([
                'records' => $achievements,
                'total' => $total
            ]);
        } elseif ($method === 'POST') {
            $data = json_decode(file_get_contents('php://input'), true);

            $studentName = $data['student_name'] ?? $data['studentName'] ?? '';
            $groupName = $data['group_name'] ?? $data['groupName'] ?? $data['group'] ?? '';
            $eventName = $data['event_name'] ?? $data['eventName'] ?? '';
            $eventDate = $data['event_date'] ?? $data['eventDate'] ?? null;

            $stmt = $pdo->prepare('INSERT INTO achievements (student_name, faculty, group_name, event_name, category, event_date, location, result, description, year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *');
            $stmt->execute([
                $studentName,
                $data['faculty'] ?? '',
                $groupName,
                $eventName,
                $data['category'] ?? '',
                $eventDate,
                $data['location'] ?? '',
                $data['result'] ?? '',
                $data['description'] ?? '',
                $data['year'] ?? date('Y')
            ]);
            $achievement = $stmt->fetch(PDO::FETCH_ASSOC);

            echo json_encode(['achievement' => $achievement, 'id' => $achievement['id']]);
        } else {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
        }
        break;

    case '/api/stats':
        if ($method !== 'GET') {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            exit;
        }

        $total = $pdo->query('SELECT COUNT(*) FROM achievements')->fetchColumn();
        $students = $pdo->query('SELECT COUNT(DISTINCT student_name) FROM achievements')->fetchColumn();
        $faculties = $pdo->query('SELECT COUNT(DISTINCT faculty) FROM achievements')->fetchColumn();

        echo json_encode([
            'totalRecords' => (int)$total,
            'totalStudents' => (int)$students,
            'totalFaculties' => (int)$faculties,
            'year' => 2024
        ]);
        break;

    case '/api/stats/top-faculties':
        if ($method !== 'GET') {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            exit;
        }

        $stmt = $pdo->query("SELECT faculty AS name, COUNT(*)::int AS achievements FROM achievements WHERE faculty IS NOT NULL AND faculty != '' GROUP BY faculty ORDER BY achievements DESC");
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($result);
        break;

    case '/api/stats/top-students':
        if ($method !== 'GET') {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            exit;
        }

        $stmt = $pdo->query("SELECT student_name AS name, MAX(faculty) AS faculty, COUNT(*)::int AS achievements FROM achievements GROUP BY student_name ORDER BY achievements DESC LIMIT 10");
        $result = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($result);
        break;

    case '/api/stats/chart-data':
        if ($method !== 'GET') {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            exit;
        }

        $categories = [];
        $types = [];
        $monthlyActivity = [];
        $comparisons = [
            'sportVsScience' => ['sport' => 0, 'science' => 0],
            'creativityVsHackathons' => ['creativity' => 0, 'hackathons' => 0]
        ];

        $stmt = $pdo->query("SELECT category, COUNT(*)::int AS count FROM achievements WHERE category IS NOT NULL AND category != '' GROUP BY category");
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $categories[$row['category']] = (int)$row['count'];
        }

        $types = [
            'sport' => (int)($categories['Спортивні змагання'] ?? 0),
            'science' => (int)($categories['Академічні олімпіади'] ?? 0),
            'creativity' => (int)($categories['Творчі конкурси'] ?? 0),
            'hackathon' => (int)($categories['ІТ-конкурси'] ?? 0)
        ];

        $stmt = $pdo->query("SELECT TO_CHAR(event_date, 'YYYY-MM') AS month, COUNT(*)::int AS count FROM achievements WHERE event_date IS NOT NULL GROUP BY month ORDER BY month");
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $monthlyActivity[] = ['month' => $row['month'], 'value' => (int)$row['count']];
        }

        $comparisons['sportVsScience'] = [
            'sport' => (int)($types['sport'] ?? 0),
            'science' => (int)($types['science'] ?? 0)
        ];
        $comparisons['creativityVsHackathons'] = [
            'creativity' => (int)($types['creativity'] ?? 0),
            'hackathons' => (int)($types['hackathon'] ?? 0)
        ];

        $currentYear = (int)date('Y');
        $stmt = $pdo->prepare('SELECT COUNT(*)::int AS total, COUNT(DISTINCT student_name)::int AS students FROM achievements WHERE year = ?');
        $stmt->execute([$currentYear]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC) ?: ['total' => 0, 'students' => 0];

        $yearlyGoals = [
            'achievementsProgress' => min(100, (int)round(((int)$row['total']) / 50 * 100)),
            'studentsProgress' => min(100, (int)round(((int)$row['students']) / 30 * 100)),
            'activityProgress' => min(100, (int)round(((int)$row['total']) / 100 * 100))
        ];

        echo json_encode([
            'categories' => $categories,
            'types' => $types,
            'monthlyActivity' => $monthlyActivity,
            'comparisons' => $comparisons,
            'yearlyGoals' => $yearlyGoals
        ]);
        break;

    case '/api/faculties':
        if ($method !== 'GET') {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            exit;
        }

        $stmt = $pdo->query("SELECT DISTINCT faculty as name, COUNT(*) as record_count FROM achievements WHERE faculty IS NOT NULL AND faculty != '' GROUP BY faculty ORDER BY record_count DESC");
        $faculties = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode(['faculties' => $faculties]);
        break;

    

    case '/api/admin/users':
        if ($method !== 'GET') {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            exit;
        }

        $stmt = $pdo->query('SELECT id, username, email, full_name, role, faculty, group_name, created_at FROM users ORDER BY id DESC');
        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode(['users' => $users]);
        break;

    case '/api/admin/achievements':
        if ($method === 'GET') {
            $stmt = $pdo->query('SELECT * FROM achievements ORDER BY id DESC');
            $achievements = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode(['achievements' => $achievements]);
        } elseif ($method === 'POST') {
            $data = json_decode(file_get_contents('php://input'), true);

            $stmt = $pdo->prepare('INSERT INTO achievements (student_name, faculty, group_name, event_name, category, event_date, location, result, description, year) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *');
            $stmt->execute([
                $data['student_name'] ?? '',
                $data['faculty'] ?? '',
                $data['group_name'] ?? '',
                $data['event_name'] ?? '',
                $data['category'] ?? '',
                $data['event_date'] ?? null,
                $data['location'] ?? '',
                $data['result'] ?? '',
                $data['description'] ?? '',
                $data['year'] ?? date('Y')
            ]);
            $achievement = $stmt->fetch(PDO::FETCH_ASSOC);
            echo json_encode(['achievement' => $achievement]);
        } else {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
        }
        break;
}

if (strpos((string)$path, '/api/') === 0) {
    if (!preg_match('#^/api/achievements/\d+$#', (string)$path)) {
        exit;
    }
}

if (preg_match('#^/api/achievements/(\d+)$#', (string)$path, $matches)) {
    $id = (int)$matches[1];

    if ($method === 'GET') {
        $stmt = $pdo->prepare('SELECT * FROM achievements WHERE id = ?');
        $stmt->execute([$id]);
        $achievement = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($achievement) {
            echo json_encode($achievement);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Not found']);
        }
        exit;
    }

    if ($method === 'PUT' || $method === 'PATCH') {
        $data = json_decode(file_get_contents('php://input'), true);

        $studentName = $data['student_name'] ?? $data['studentName'] ?? null;
        $groupName = $data['group_name'] ?? $data['groupName'] ?? $data['group'] ?? null;
        $eventName = $data['event_name'] ?? $data['eventName'] ?? null;
        $eventDate = $data['event_date'] ?? $data['eventDate'] ?? null;

        $fields = [];
        $values = [];

        if ($studentName !== null) { $fields[] = 'student_name = ?'; $values[] = $studentName; }
        if (array_key_exists('faculty', $data)) { $fields[] = 'faculty = ?'; $values[] = $data['faculty']; }
        if ($groupName !== null) { $fields[] = 'group_name = ?'; $values[] = $groupName; }
        if ($eventName !== null) { $fields[] = 'event_name = ?'; $values[] = $eventName; }
        if (array_key_exists('category', $data)) { $fields[] = 'category = ?'; $values[] = $data['category']; }
        if ($eventDate !== null) { $fields[] = 'event_date = ?'; $values[] = $eventDate; }
        if (array_key_exists('location', $data)) { $fields[] = 'location = ?'; $values[] = $data['location']; }
        if (array_key_exists('result', $data)) { $fields[] = 'result = ?'; $values[] = $data['result']; }
        if (array_key_exists('description', $data)) { $fields[] = 'description = ?'; $values[] = $data['description']; }
        if (array_key_exists('year', $data)) { $fields[] = 'year = ?'; $values[] = $data['year']; }

        if (empty($fields)) {
            http_response_code(400);
            echo json_encode(['error' => 'No fields to update']);
            exit;
        }

        $values[] = $id;
        $sql = 'UPDATE achievements SET ' . implode(', ', $fields) . ' WHERE id = ? RETURNING *';
        $stmt = $pdo->prepare($sql);
        $stmt->execute($values);
        $updated = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($updated) {
            echo json_encode(['achievement' => $updated, 'success' => true]);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Not found']);
        }
        exit;
    }

    if ($method === 'DELETE') {
        $stmt = $pdo->prepare('DELETE FROM achievements WHERE id = ? RETURNING id');
        $stmt->execute([$id]);
        $deleted = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($deleted) {
            echo json_encode(['success' => true, 'message' => 'Achievement deleted']);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Not found']);
        }
        exit;
    }

    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit;
}

http_response_code(404);
echo json_encode(['error' => 'Not found']);
