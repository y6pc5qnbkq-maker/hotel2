<?php
// ================================================
// CONFIGURACIÓN BD - OPTIMIZADO
// ================================================

$host = 'db5019436460.hosting-data.io';
$database = 'dbs15206287';
$user = 'dbu1346973';
$password = '2848112aS@';
$port = 3306;

try {
    $conexion = mysqli_init();
    $conexion->options(MYSQLI_OPT_CONNECT_TIMEOUT, 10);
    
    if (!@$conexion->real_connect($host, $user, $password, $database, $port)) {
        $db_error = $conexion->connect_error ?: 'Tiempo de espera agotado';
        throw new Exception($db_error);
    }
    
    $conexion->set_charset("utf8mb4");
} catch (Exception $e) {
    $conexion = null;
    $db_error = $e->getMessage();
}


// ================================================================
// FUNCIONES AUXILIARES OPTIMIZADAS
// ================================================================

function ejecutarQuery($conexion, $sql) {
    if (!$conexion) {
        return ['error' => true, 'mensaje' => 'Sin conexión BD'];
    }
    
    $resultado = $conexion->query($sql);
    if (!$resultado) {
        error_log("Error en query: " . $sql);
        error_log("Error MySQL: " . $conexion->error);
        return ['error' => true, 'mensaje' => 'Error en BD'];
    }
    return ['error' => false, 'resultado' => $resultado];
}

function obtenerJSON($conexion, $sql) {
    if (!$conexion) return [];
    
    $resultado = $conexion->query($sql);
    $datos = [];
    if ($resultado) {
        while ($fila = $resultado->fetch_assoc()) {
            $datos[] = $fila;
        }
        $resultado->free(); // ⚡ Liberar memoria
    }
    return $datos;
}

function obtenerRegistro($conexion, $sql) {
    if (!$conexion) return null;
    
    $resultado = $conexion->query($sql);
    if ($resultado && $resultado->num_rows > 0) {
        $data = $resultado->fetch_assoc();
        $resultado->free(); // ⚡ Liberar memoria
        return $data;
    }
    return null;
}

// ⚡ CERRAR CONEXIÓN AL FINALIZAR
register_shutdown_function(function() use ($conexion) {
    if ($conexion) {
        error_log("Cerrando conexión BD");
        $conexion->close();
    }
});
?>