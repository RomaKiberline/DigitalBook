<?php
declare(strict_types=1);

function request_json(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false) {
        return [];
    }

    $raw = trim($raw);
    if ($raw === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}
