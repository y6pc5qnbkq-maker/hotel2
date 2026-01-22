<?php
require_once 'config-db.php';
// Añadir columna activo si no existe
$conexion->query("ALTER TABLE productos ADD COLUMN activo TINYINT(1) DEFAULT 1");
// Asegurar que todos los actuales estén activos
$conexion->query("UPDATE productos SET activo = 1 WHERE activo IS NULL");
echo "Migración completada";
?>
