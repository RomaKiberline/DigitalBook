<?php
declare(strict_types=1);

function json_ok(array $data = [], int $code = 200): void
{
    http_response_code($code);
    echo json_encode(
        ['ok' => true, 'data' => $data],
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );
    exit;
}

function json_error(string $message, int $code = 400, array $extra = []): void
{
    http_response_code($code);
    echo json_encode(
        ['ok' => false, 'error' => $message, 'extra' => $extra],
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );
    exit;
}
