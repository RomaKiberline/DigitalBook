<?php

$host = 'localhost';
$db   = 'cool_people';
$user = 'postgres';
$pass = 'romaqwertyuiop';
$port = "5432";

$pdo = null;

try {
    $pdo = new PDO("pgsql:host=$host;port=$port;dbname=$db", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    error_log("Database connection failed: " . $e->getMessage());
    $pdo = null;
}