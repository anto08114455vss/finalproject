<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/lib/Exception.php';
require __DIR__ . '/lib/PHPMailer.php';
require __DIR__ . '/lib/SMTP.php';

define('MENSAJES_FILE', __DIR__ . '/data/mensajes.json');
define('SMTP_USER',     getenv('SMTP_USER') ?: 'sawaerrw@gmail.com');
define('SMTP_PASS',     getenv('SMTP_PASS') ?: '');
define('ADMIN_EMAIL',   getenv('ADMIN_EMAIL') ?: 'sawaerrw@gmail.com');
define('TIENDA',        'Crónicas & Pergaminos');

$accion = $_GET['accion'] ?? 'listar';

// ── Listar mensajes ──────────────────────────────────────────
if ($accion === 'listar') {
    if (!file_exists(MENSAJES_FILE)) {
        echo json_encode([]);
        exit;
    }
    $mensajes = json_decode(file_get_contents(MENSAJES_FILE), true) ?: [];
    echo json_encode($mensajes);
    exit;
}

// ── Marcar como leído ────────────────────────────────────────
if ($accion === 'leer' && isset($_GET['id'])) {
    $id = $_GET['id'];
    $mensajes = json_decode(file_get_contents(MENSAJES_FILE), true) ?: [];
    foreach ($mensajes as &$m) {
        if ($m['id'] == $id) $m['leido'] = true;
    }
    file_put_contents(MENSAJES_FILE, json_encode($mensajes, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    echo json_encode(['ok' => true]);
    exit;
}

// ── Eliminar mensaje ─────────────────────────────────────────
if ($accion === 'borrar' && isset($_GET['id'])) {
    $id = $_GET['id'];
    $mensajes = json_decode(file_get_contents(MENSAJES_FILE), true) ?: [];
    $mensajes = array_values(array_filter($mensajes, fn($m) => $m['id'] != $id));
    file_put_contents(MENSAJES_FILE, json_encode($mensajes, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    echo json_encode(['ok' => true]);
    exit;
}

// ── Responder mensaje ────────────────────────────────────────
if ($accion === 'responder' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $raw = file_get_contents('php://input');
    $body = json_decode($raw, true) ?: $_POST;
    $id        = trim((string)($body['id'] ?? ''));
    $correo    = trim((string)($body['correo'] ?? ''));
    $nombre    = trim((string)($body['nombre'] ?? ''));
    $asunto    = trim((string)($body['asunto'] ?? ('Re: Tu consulta en ' . TIENDA)));
    $respuesta = trim((string)($body['respuesta'] ?? ''));

    if (!$correo || !$respuesta) {
        echo json_encode(['ok' => false, 'msg' => 'El correo y la respuesta son obligatorios.']);
        exit;
    }

    try {
        $mail = new PHPMailer(true);
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = SMTP_USER;
        $mail->Password   = SMTP_PASS;
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = 587;
        $mail->CharSet    = 'UTF-8';
        $mail->setFrom(SMTP_USER, TIENDA);
        $mail->addAddress($correo, $nombre);
        $mail->addReplyTo(ADMIN_EMAIL, TIENDA);
        $mail->Subject = $asunto;
        $mail->Body =
            "Hola" . ($nombre ? " {$nombre}" : "") . ",\n\n" .
            "{$respuesta}\n\n" .
            "────────────────────────────\n" .
            TIENDA . "\nWhatsApp: +51 902 684 010\nPiura, Perú";
        $mail->send();
    } catch (Exception $e) {
        echo json_encode(['ok' => false, 'msg' => 'Error al enviar respuesta: ' . $e->getMessage()]);
        exit;
    }

    if ($id && file_exists(MENSAJES_FILE)) {
        $mensajes = json_decode(file_get_contents(MENSAJES_FILE), true) ?: [];
        $fechaResp = date('Y-m-d H:i:s');
        foreach ($mensajes as &$m) {
            if ($m['id'] == $id) {
                $m['leido'] = true;
                if (!isset($m['respuestas']) || !is_array($m['respuestas'])) {
                    $m['respuestas'] = [];
                }
                $m['respuestas'][] = ['texto' => $respuesta, 'fecha' => $fechaResp];
            }
        }
        file_put_contents(MENSAJES_FILE, json_encode($mensajes, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    }

    echo json_encode(['ok' => true, 'msg' => "Respuesta enviada a {$correo}."]);
    exit;
}

echo json_encode(['error' => 'Acción no reconocida']);
