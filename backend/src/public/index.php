<?php

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$uri = urldecode($uri);

$publicPath = __DIR__ . $uri;
if ($uri !== '/' && file_exists($publicPath) && is_file($publicPath)) {
    return false; 
}

require __DIR__ . '/api.php';