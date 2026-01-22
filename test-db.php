<?php
require_once 'config-db.php';
if ($conexion) {
    echo "Conexión exitosa";
} else {
    echo "Error: " . $db_error;
}
?>
