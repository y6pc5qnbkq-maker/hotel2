<?php
// Test simple de PHP
header('Content-Type: application/json; charset=utf-8');

echo json_encode([
    'status' => 'ok',
    'message' => 'PHP funciona correctamente',
    'timestamp' => date('Y-m-d H:i:s')
]);
?>
