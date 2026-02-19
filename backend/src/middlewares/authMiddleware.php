<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/sessions.php';
require_once __DIR__ . '/../utils/response.php';

/**
 * Check if user is authenticated
 */
function require_auth(): ?array {
    sessions_bootstrap();
    
    error_log('DEBUG require_auth: session_id=' . session_id() . ', user_id=' . ($_SESSION['user_id'] ?? 'NOT SET'));
    
    if (!isset($_SESSION['user_id'])) {
        error_log('DEBUG: No user_id in session, returning 401');
        json_error('Unauthorized', 401);
        return null;
    }
    
    return [
        'id' => $_SESSION['user_id'],
        'role' => $_SESSION['user_role'] ?? 'student',
        'email' => $_SESSION['user_email'] ?? '',
        'name' => $_SESSION['user_name'] ?? ''
    ];
}

/**
 * Check if user is admin
 */
function require_admin(): ?array {
    $user = require_auth();
    
    if (!$user || $user['role'] !== 'admin') {
        json_error('Forbidden: Admin access required', 403);
        return null;
    }
    
    return $user;
}

/**
 * Get current user from session (without requiring auth)
 */
function current_user(): ?array {
    sessions_bootstrap();
    
    if (!isset($_SESSION['user_id'])) {
        return null;
    }
    
    return [
        'id' => $_SESSION['user_id'],
        'role' => $_SESSION['user_role'] ?? 'student',
        'email' => $_SESSION['user_email'] ?? '',
        'name' => $_SESSION['user_name'] ?? ''
    ];
}
