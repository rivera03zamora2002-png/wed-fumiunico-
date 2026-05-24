<?php
// ============================================================
//  FumiÚnico – Guardar cotización desde el formulario web
//  Archivo: guardar_cotizacion.php
//  Método:  POST (llamado con fetch() desde app.js)
//  Retorna: JSON { ok: bool, mensaje: string, id?: int }
// ============================================================

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');   // ajusta en producción

require_once __DIR__ . '/db.php';

// ── 1. Sólo se aceptan POST ──────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Método no permitido.']);
    exit;
}

// ── 2. Leer y sanear los datos del formulario ────────────────
$nombre      = trim(filter_input(INPUT_POST, 'nombre',   FILTER_SANITIZE_SPECIAL_CHARS) ?? '');
$telefono    = trim(filter_input(INPUT_POST, 'telefono', FILTER_SANITIZE_SPECIAL_CHARS) ?? '');
$servicio_txt = trim(filter_input(INPUT_POST, 'servicio', FILTER_SANITIZE_SPECIAL_CHARS) ?? '');
$mensaje     = trim(filter_input(INPUT_POST, 'mensaje',  FILTER_SANITIZE_SPECIAL_CHARS) ?? '');

// ── 3. Validaciones básicas ──────────────────────────────────
$errores = [];
if (mb_strlen($nombre) < 2)    $errores[] = 'El nombre es obligatorio.';
if (mb_strlen($telefono) < 7)  $errores[] = 'El teléfono es obligatorio.';
if ($servicio_txt === '')       $errores[] = 'Debes seleccionar un servicio.';

if (!empty($errores)) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'errores' => $errores]);
    exit;
}

// ── 4. Resolver el servicio_id desde el catálogo ─────────────
$pdo = db();
$stmt = $pdo->prepare('SELECT id FROM servicios WHERE nombre = ? AND activo = 1 LIMIT 1');
$stmt->execute([$servicio_txt]);
$fila = $stmt->fetch();
$servicio_id = $fila ? (int)$fila['id'] : null;

// ── 5. Insertar la cotización ─────────────────────────────────
$ip = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? null;

$insert = $pdo->prepare('
    INSERT INTO cotizaciones
        (nombre, telefono, servicio_id, servicio_txt, mensaje, canal_origen, ip_origen)
    VALUES
        (:nombre, :telefono, :servicio_id, :servicio_txt, :mensaje, :canal, :ip)
');

$insert->execute([
    ':nombre'       => $nombre,
    ':telefono'     => $telefono,
    ':servicio_id'  => $servicio_id,
    ':servicio_txt' => $servicio_txt,
    ':mensaje'      => $mensaje ?: null,
    ':canal'        => 'web',
    ':ip'           => $ip,
]);

$nuevo_id = (int)$pdo->lastInsertId();

// ── 6. Respuesta exitosa ──────────────────────────────────────
echo json_encode([
    'ok'      => true,
    'mensaje' => '¡Cotización recibida! Te contactaremos pronto.',
    'id'      => $nuevo_id,
]);
