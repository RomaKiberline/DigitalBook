<?php
declare(strict_types=1);

final class User
{

    public static function find_by_username(string $username): ?array
    {
        global $pdo;
        if ($pdo === null) { return null; }
        
        $stmt = $pdo->prepare("SELECT * FROM users WHERE LOWER(username) = LOWER(:username) LIMIT 1");
        $stmt->execute([':username' => $username]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        return $user ?: null;
    }

    public static function find_by_email(string $email): ?array
    {
        global $pdo;
        if ($pdo === null) { return null; }
        
        $stmt = $pdo->prepare("SELECT * FROM users WHERE LOWER(email) = LOWER(:email) LIMIT 1");
        $stmt->execute([':email' => $email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        return $user ?: null;
    }

    public static function find_by_username_or_email(string $identifier): ?array
    {
        $user = self::find_by_username($identifier);
        if ($user) {
            return $user;
        }
        
        return self::find_by_email($identifier);
    }

    public static function create(array $data): ?array
    {
        global $pdo;
        if ($pdo === null) {
            return null;
        }
        
        $stmt = $pdo->prepare("
            INSERT INTO users (username, email, password_hash, full_name, role, created_at)
            VALUES (:username, :email, :password_hash, :full_name, :role, NOW())
            RETURNING *
        ");
        
        $result = $stmt->execute([
            ':username' => $data['username'],
            ':email' => $data['email'],
            ':password_hash' => $data['password_hash'],
            ':full_name' => $data['full_name'] ?? '',
            ':role' => $data['role'] ?? 'student'
        ]);
        
        if ($result) {
            return $stmt->fetch(PDO::FETCH_ASSOC);
        }
        
        return null;
    }

    public static function public_user(array $user): array
    {
        return [
            'id' => (int)$user['id'],
            'username' => (string)($user['username'] ?? ''),
            'email' => (string)($user['email'] ?? ''),
            'name' => (string)($user['full_name'] ?? $user['name'] ?? ''),
            'full_name' => (string)($user['full_name'] ?? $user['name'] ?? ''),
            'role' => (string)$user['role'],
        ];
    }
}
