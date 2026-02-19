<?php
declare(strict_types=1);

require_once __DIR__ . '/../utils/response.php';
require_once __DIR__ . '/authMiddleware.php';

function require_role(string $role): array
{
    $user = require_auth();

    $userRole = (string)($user['role'] ?? '');
    if ($userRole !== $role) {
        json_error('Forbidden: role required ' . $role, 403);
    }

    return $user;
}
