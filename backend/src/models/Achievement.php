<?php

class Achievement {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    public function getPdo() {
        return $this->pdo;
    }

    // Отримати всі досягнення
    public function getAll() {
        $stmt = $this->pdo->query("SELECT * FROM achievements");
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // Отримати одне досягнення по id
    public function getById($id) {
        $stmt = $this->pdo->prepare("SELECT * FROM achievements WHERE id = :id");
        $stmt->execute(['id' => $id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // Додати нове досягнення
    public function create($data) {
    $sql = "INSERT INTO achievements (
        student_name, faculty, group_name, event_name,
        category, event_date, location, result, description, year
    ) VALUES (
        :student_name, :faculty, :group_name, :event_name,
        :category, :event_date, :location, :result, :description, :year
    )";

    $stmt = $this->pdo->prepare($sql);
    $stmt->execute($data);

    return $this->pdo->lastInsertId();
    }

    public function delete($id) {
    $stmt = $this->pdo->prepare(
        "DELETE FROM achievements WHERE id = :id"
    );
    return $stmt->execute(['id' => $id]);
    }

    public function getFiltered($category, $year, $faculty, $search, $limit, $offset) {
    $sql = "SELECT * FROM achievements WHERE 1=1";
    $params = [];

    if ($category) {
        $sql .= " AND category = :category";
        $params['category'] = $category;
    }

    if ($year) {
        $sql .= " AND year = :year";
        $params['year'] = $year;
    }

    if ($faculty) {
        $sql .= " AND faculty ILIKE :faculty";
        $params['faculty'] = "%$faculty%";
    }

    if ($search) {
        $sql .= " AND (
            student_name ILIKE :search
            OR event_name ILIKE :search
        )";
        $params['search'] = "%$search%";
    }

    $sql .= " ORDER BY event_date DESC LIMIT :limit OFFSET :offset";

    $stmt = $this->pdo->prepare($sql);

    foreach ($params as $key => $value) {
        $stmt->bindValue(":$key", $value);
    }

    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);

    $stmt->execute();
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

public function countFiltered($category, $year, $faculty, $search) {
    $sql = "SELECT COUNT(*) FROM achievements WHERE 1=1";
    $params = [];

    if ($category) {
        $sql .= " AND category = :category";
        $params['category'] = $category;
    }

    if ($year) {
        $sql .= " AND year = :year";
        $params['year'] = $year;
    }

    if ($faculty) {
        $sql .= " AND faculty ILIKE :faculty";
        $params['faculty'] = "%$faculty%";
    }

    if ($search) {
        $sql .= " AND (
            student_name ILIKE :search
            OR event_name ILIKE :search
        )";
        $params['search'] = "%$search%";
    }

    $stmt = $this->pdo->prepare($sql);
    $stmt->execute($params);
    return (int)$stmt->fetchColumn();
}

public function getYears() {
    $stmt = $this->pdo->query("SELECT DISTINCT year FROM achievements WHERE year IS NOT NULL ORDER BY year DESC");
    return $stmt->fetchAll(PDO::FETCH_COLUMN);
}

public function getSimilar($id, $limit = 5) {
    $current = $this->getById($id);
    if (!$current) {
        return [];
    }
    
    $sql = "SELECT * FROM achievements WHERE id != :id AND (";
    $params = ['id' => $id, 'limit' => $limit];
    
    // Find by same category
    $conditions = [];
    if (!empty($current['category'])) {
        $conditions[] = "category = :category";
        $params['category'] = $current['category'];
    }
    
    // Find by same faculty
    if (!empty($current['faculty'])) {
        $conditions[] = "faculty ILIKE :faculty";
        $params['faculty'] = $current['faculty'];
    }
    
    // Find by same year
    if (!empty($current['year'])) {
        $conditions[] = "year = :year";
        $params['year'] = $current['year'];
    }
    
    // Find by similar event names
    if (!empty($current['event_name'])) {
        $conditions[] = "event_name ILIKE :event_name";
        $params['event_name'] = "%" . explode(' ', $current['event_name'])[0] . "%";
    }
    
    if (!empty($conditions)) {
        $sql .= implode(" OR ", $conditions);
    } else {
        return []; 
    }
    
    $sql .= ") ORDER BY event_date DESC LIMIT :limit";
    
    $stmt = $this->pdo->prepare($sql);
    
    foreach ($params as $key => $value) {
        if ($key !== 'limit') {
            $stmt->bindValue(":$key", $value);
        }
    }
    
    $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
    $stmt->execute();
    
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}

public function update($id, $data) {
    $sql = "UPDATE achievements SET 
        student_name = :student_name,
        faculty = :faculty,
        group_name = :group_name,
        event_name = :event_name,
        category = :category,
        event_date = :event_date,
        location = :location,
        result = :result,
        description = :description,
        year = :year
        WHERE id = :id";
    
    $data['id'] = $id;
    
    $stmt = $this->pdo->prepare($sql);
    return $stmt->execute($data);
}
}
