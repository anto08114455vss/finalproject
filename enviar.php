<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/lib/Exception.php';
require __DIR__ . '/lib/PHPMailer.php';
require __DIR__ . '/lib/SMTP.php';

// ── Configuración ────────────────────────────────────────────
define('SMTP_USER',    getenv('SMTP_USER') ?: 'sawaerrw@gmail.com');
define('SMTP_PASS',    getenv('SMTP_PASS') ?: '');       // define SMTP_PASS en variables de entorno o local
define('ADMIN_EMAIL',  getenv('ADMIN_EMAIL') ?: 'sawaerrw@gmail.com');      // correo que recibirá los mensajes
define('TIENDA',       'Crónicas & Pergaminos');
define('MENSAJES_FILE', __DIR__ . '/data/mensajes.json');
// ─────────────────────────────────────────────────────────────

function responder($ok, $msg) {
    echo json_encode(['ok' => $ok, 'msg' => $msg]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    responder(false, 'Método no permitido.');
}

// Sanitizar entradas
$nombre  = trim(strip_tags($_POST['nombre']  ?? ''));
$correo  = trim(strip_tags($_POST['correo']  ?? ''));
$mensaje = trim(strip_tags($_POST['mensaje'] ?? ''));

if (!$nombre || !$correo || !$mensaje) {
    responder(false, 'Todos los campos son obligatorios.');
}
if (!filter_var($correo, FILTER_VALIDATE_EMAIL)) {
    responder(false, 'El correo no es válido.');
}

// ── Guardar mensaje en JSON ──────────────────────────────────
if (!is_dir(__DIR__ . '/data')) {
    mkdir(__DIR__ . '/data', 0755, true);
}
$mensajes = [];
if (file_exists(MENSAJES_FILE)) {
    $mensajes = json_decode(file_get_contents(MENSAJES_FILE), true) ?: [];
}
$nuevo = [
    'id'      => time() . rand(100, 999),
    'nombre'  => $nombre,
    'correo'  => $correo,
    'mensaje' => $mensaje,
    'fecha'   => date('Y-m-d H:i:s'),
    'leido'   => false,
];
array_unshift($mensajes, $nuevo);
file_put_contents(MENSAJES_FILE, json_encode($mensajes, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));

// ── Función helper para crear mailer ────────────────────────
function crearMailer(): PHPMailer {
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
    return $mail;
}

// ── Email de CONFIRMACIÓN al usuario ────────────────────────
try {
    $mail = crearMailer();
    $mail->addAddress($correo, $nombre);
    $mail->Subject = '✅ Recibimos tu mensaje – ' . TIENDA;
    $mail->Body =
        "Hola {$nombre},\n\n" .
        "¡Gracias por contactarnos! Hemos recibido tu mensaje y nos pondremos en contacto contigo a la brevedad.\n\n" .
        "────────────────────────────\n" .
        "Tu mensaje:\n\"{$mensaje}\"\n" .
        "────────────────────────────\n\n" .
        "Horario de atención: Lun–Sáb  9:00 – 19:00\n" .
        "WhatsApp: +51 902 684 010\n\n" .
        "Saludos,\n" . TIENDA . "\nPiura, Perú";
    $mail->send();
} catch (Exception $e) {
    // No bloqueamos si falla el correo al usuario
}

// ── Email de NOTIFICACIÓN al administrador ───────────────────
try {
    $mail = crearMailer();
    $mail->addAddress(ADMIN_EMAIL, 'Admin ' . TIENDA);
    $mail->addReplyTo($correo, $nombre);
    $mail->Subject = "📩 Nuevo mensaje de " . $nombre . " – " . TIENDA;
    $mail->Body =
        "Nuevo mensaje recibido en el formulario de contacto:\n\n" .
        "Nombre : {$nombre}\n" .
        "Correo : {$correo}\n" .
        "Fecha  : " . date('d/m/Y H:i') . "\n\n" .
        "Mensaje:\n{$mensaje}\n\n" .
        "────────────────────────────\n" .
        "Responde directamente a este correo para contestar al cliente.";
    $mail->send();
} catch (Exception $e) {
    // Si falla el aviso al admin, igual el mensaje quedó guardado
}

responder(true, '¡Mensaje enviado! Te hemos enviado una confirmación a tu correo.');
