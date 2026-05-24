<?php
// ============================================================
//  FumiÚnico – Conexión y funciones de base de datos
//  Archivo: db.php
//  Requiere: PHP 7.4+, extensión PDO + PDO_MySQL
// ============================================================

define('DB_HOST', 'localhost');
define('DB_NAME', 'fumiunico');
define('DB_USER', 'root');          // ← cambia por tu usuario
define('DB_PASS', '');              // ← cambia por tu contraseña
define('DB_CHARSET', 'utf8mb4');

/**
 * Retorna una conexión PDO singleton.
 */
function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = sprintf(
            'mysql:host=%s;dbname=%s;charset=%s',
            DB_HOST, DB_NAME, DB_CHARSET
        );
        $opciones = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ];
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $opciones);
        } catch (PDOException $e) {
            http_response_code(500);
            die(json_encode(['ok' => false, 'error' => 'Error de conexión a la base de datos.']));
        }
    }
    return $pdo;
}
