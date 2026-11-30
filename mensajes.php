<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

define('MENSAJES_FILE', __DIR__ . '/data/mensajes.json');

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

echo json_encode(['error' => 'Acción no reconocida']);
