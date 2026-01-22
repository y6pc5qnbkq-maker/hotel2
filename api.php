<?php
// ================================================
// API HOSPEDAPRO - ULTRA OPTIMIZADA v2
// ================================================

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

ob_start();
error_reporting(0);
ini_set('display_errors', 0);

require_once 'config-db.php';

// ⚡ TIMEOUT OPTIMIZADO - 5 segundos máximo
$conexion->options(MYSQLI_OPT_CONNECT_TIMEOUT, 5);

if (!$conexion) {
    http_response_code(500);
    die(json_encode(['success' => false, 'error' => 'Error de conexión BD']));
}

$method = $_SERVER['REQUEST_METHOD'];
$request = isset($_GET['endpoint']) ? explode('/', trim($_GET['endpoint'], '/')) : [];
$endpoint = $request[0] ?? '';

// ================================================================
// CACHÉ MEJORADO CON TIEMPO DE VIDA CORTO
// ================================================================
class SimpleCache {
    private static $cache = [];
    
    public static function get($key) {
        if (!isset(self::$cache[$key])) return null;
        
        $item = self::$cache[$key];
        
        // Verificar expiración
        if ($item['expires'] < time()) {
            unset(self::$cache[$key]);
            return null;
        }
        
        return $item['value'];
    }
    
    public static function set($key, $value, $ttl = 60) {
        self::$cache[$key] = [
            'value' => $value,
            'expires' => time() + $ttl
        ];
        return true;
    }
    
    public static function delete($key) {
        unset(self::$cache[$key]);
        return true;
    }
    
    public static function clear() {
        self::$cache = [];
    }
}

// ================================================================
// LOGIN
// ================================================================
if ($endpoint === 'login' && $method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (!$data || !isset($data['email']) || !isset($data['password'])) {
        http_response_code(400);
        die(json_encode(['error' => 'Email y contraseña requeridos', 'success' => false]));
    }
    
    try {
        $email = $conexion->real_escape_string($data['email']);
        $password_hash = md5($data['password']);
        
        // ⚡ QUERY OPTIMIZADA CON ÍNDICES
        $sql = "SELECT id, nombre, email, rol, estado 
                FROM usuarios 
                WHERE email = '$email' 
                AND password = '$password_hash' 
                AND estado = 'Activo' 
                LIMIT 1";
        
        $resultado = $conexion->query($sql);
        
        if ($resultado && $resultado->num_rows > 0) {
            $usuario = $resultado->fetch_assoc();
            ob_clean();
            echo json_encode([
                'success' => true,
                'usuario' => [
                    'id' => (int)$usuario['id'],
                    'nombre' => $usuario['nombre'],
                    'email' => $usuario['email'],
                    'rol' => $usuario['rol'],
                    'token' => md5(uniqid(mt_rand(), true))
                ]
            ]);
        } else {
            http_response_code(401);
            ob_clean();
            echo json_encode(['error' => 'Credenciales inválidas', 'success' => false]);
        }
    } catch (Exception $e) {
        http_response_code(500);
        ob_clean();
        echo json_encode(['error' => 'Error del servidor', 'success' => false]);
    }
    exit;
}

// ================================================================
// DASHBOARD - OPTIMIZADO CON JOIN ÚNICO
// ================================================================
if ($endpoint === 'dashboard-summary' && $method === 'GET') {
    $cacheKey = 'dashboard_summary';
    $cached = SimpleCache::get($cacheKey);
    
    if ($cached !== null) {
        header('X-Cache: HIT');
        echo json_encode(['success' => true, 'data' => $cached]);
        exit;
    }
    
    header('X-Cache: MISS');
    
    try {
        $today_start = date('Y-m-d 00:00:00');
        $today_end = date('Y-m-d 23:59:59');
        
        // ⚡ STATS EN UNA SOLA QUERY
        $stats_query = "
            SELECT 
                SUM(CASE WHEN estado = 'Disponible' THEN 1 ELSE 0 END) as disponible,
                SUM(CASE WHEN estado = 'Ocupada' THEN 1 ELSE 0 END) as ocupada,
                SUM(CASE WHEN estado = 'Mantenimiento' THEN 1 ELSE 0 END) as mantenimiento
            FROM habitaciones
        ";
        $stats = $conexion->query($stats_query)->fetch_assoc();
        
        // ⚡ VENTAS DEL DÍA
        $ventas_query = "
            SELECT 
                COALESCE(SUM(v.total), 0) as ventas_productos,
                COALESCE((SELECT SUM(monto) FROM reservas 
                          WHERE fecha_entrada BETWEEN '$today_start' AND '$today_end' 
                          AND estado IN ('CheckIn', 'CheckOut', 'Confirmada')), 0) as ventas_habitaciones
            FROM ventas v
            WHERE v.fecha_venta BETWEEN '$today_start' AND '$today_end'
        ";
        $ventas = $conexion->query($ventas_query)->fetch_assoc();
        
        // ⚡ HABITACIONES DISPONIBLES
        $disponibles = [];
        $res1 = $conexion->query("
            SELECT id, numero, tipo, precio 
            FROM habitaciones 
            WHERE estado = 'Disponible' 
            ORDER BY numero ASC 
            LIMIT 20
        ");
        while($r = $res1->fetch_assoc()) $disponibles[] = $r;
        
        // ⚡ HABITACIONES OCUPADAS CON CLIENTE
        $ocupadas = [];
        $res2 = $conexion->query("
            SELECT 
                h.id, 
                h.numero, 
                h.tipo,
                (SELECT r.cliente_nombre 
                 FROM reservas r 
                 WHERE r.habitacion_id = h.id 
                 AND r.estado IN ('CheckIn', 'Confirmada')
                 ORDER BY r.id DESC 
                 LIMIT 1) as cliente_nombre
            FROM habitaciones h 
            WHERE h.estado = 'Ocupada' 
            ORDER BY h.numero ASC 
            LIMIT 20
        ");
        if ($res2) {
            while($r = $res2->fetch_assoc()) {
                $r['cliente_nombre'] = $r['cliente_nombre'] ?? 'Huésped';
                $ocupadas[] = $r;
            }
        }
        
        $response = [
            'stats' => [
                'Disponible' => (int)$stats['disponible'],
                'Ocupada' => (int)$stats['ocupada'],
                'Mantenimiento' => (int)$stats['mantenimiento']
            ],
            'total_ventas_hoy' => (float)$ventas['ventas_productos'] + (float)$ventas['ventas_habitaciones'],
            'disponibles_list' => $disponibles,
            'ocupadas_list' => $ocupadas
        ];
        
        // ⚡ Cache por 30 segundos (más agresivo)
        SimpleCache::set($cacheKey, $response, 30);
        
        echo json_encode(['success' => true, 'data' => $response]);
    } catch (Exception $e) {
        error_log("Error en dashboard: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'error' => 'Error al cargar dashboard',
            'success' => false
        ]);
    }
    exit;
}

// ================================================================
// HABITACIONES - GET
// ================================================================
if ($endpoint === 'habitaciones' && $method === 'GET') {
    $cacheKey = 'habitaciones_list';
    $cached = SimpleCache::get($cacheKey);
    
    if ($cached !== null) {
        echo json_encode(['success' => true, 'data' => $cached]);
        exit;
    }
    
    try {
        $datos = [];
        $result = $conexion->query("
            SELECT id, numero, tipo, estado, precio, capacidad 
            FROM habitaciones 
            ORDER BY numero ASC 
            LIMIT 100
        ");
        while($row = $result->fetch_assoc()) $datos[] = $row;
        
        SimpleCache::set($cacheKey, $datos, 60);
        echo json_encode(['success' => true, 'data' => $datos]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Error', 'success' => false]);
    }
    exit;
}

// ================================================================
// HABITACIONES - POST
// ================================================================
if ($endpoint === 'habitaciones' && $method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    try {
        $num = $conexion->real_escape_string($data['numero']);
        $check = $conexion->query("SELECT id FROM habitaciones WHERE numero = '$num'")->num_rows;
        if($check > 0) throw new Exception("La habitación $num ya existe.");

        $stmt = $conexion->prepare("INSERT INTO habitaciones (numero, tipo, precio, capacidad, estado) VALUES (?, ?, ?, ?, ?)");
        
        $numero = $data['numero'];
        $tipo = $data['tipo'];
        $precio = str_replace(',', '.', $data['precio']);
        $capacidad = (int)str_replace(',', '.', $data['capacidad']);
        $estado = $data['estado'] ?? 'Disponible';

        $stmt->bind_param("ssdis", $numero, $tipo, $precio, $capacidad, $estado);
        $stmt->execute();

        SimpleCache::clear();
        echo json_encode(['success' => true, 'message' => 'Habitación creada']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage(), 'success' => false]);
    }
    exit;
}

// ================================================================
// HABITACIONES - PUT
// ================================================================
if ($endpoint === 'habitaciones' && $method === 'PUT' && isset($request[1])) {
    $habitacion_id = (int)$request[1];
    $data = json_decode(file_get_contents('php://input'), true);
    
    try {
        $conexion->begin_transaction();
        
        if (isset($data['numero'])) {
            // EDICIÓN COMPLETA
            $stmt = $conexion->prepare("UPDATE habitaciones SET numero = ?, tipo = ?, precio = ?, capacidad = ?, estado = ? WHERE id = ?");
            
            $numero = $data['numero'];
            $tipo = $data['tipo'];
            $precio = str_replace(',', '.', $data['precio']);
            $capacidad = (int)str_replace(',', '.', $data['capacidad']);
            $estado = $data['estado'];

            $stmt->bind_param("ssdisi", $numero, $tipo, $precio, $capacidad, $estado, $habitacion_id);
            $stmt->execute();
            $message = 'Habitación actualizada';
        } else {
            // SOLO CHECKOUT
            $nuevo_estado = $data['estado'] ?? 'Disponible';
            
            $stmt = $conexion->prepare("UPDATE habitaciones SET estado = ? WHERE id = ?");
            $stmt->bind_param("si", $nuevo_estado, $habitacion_id);
            $stmt->execute();
            
            $stmt = $conexion->prepare("UPDATE reservas SET estado = 'CheckOut' WHERE habitacion_id = ? AND estado IN ('CheckIn', 'Confirmada') ORDER BY id DESC LIMIT 1");
            $stmt->bind_param("i", $habitacion_id);
            $stmt->execute();
            $message = 'Checkout realizado';
        }
        
        $conexion->commit();
        SimpleCache::clear();
        echo json_encode(['success' => true, 'message' => $message]);
    } catch (Exception $e) {
        $conexion->rollback();
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage(), 'success' => false]);
    }
    exit;
}

// ================================================================
// HABITACIONES - DELETE
// ================================================================
if ($endpoint === 'habitaciones' && $method === 'DELETE' && isset($request[1])) {
    $habitacion_id = (int)$request[1];
    try {
        $conexion->query("DELETE FROM habitaciones WHERE id = $habitacion_id");
        SimpleCache::clear();
        echo json_encode(['success' => true, 'message' => 'Habitación eliminada']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage(), 'success' => false]);
    }
    exit;
}

// ================================================================
// RESERVAS - POST
// ================================================================
if ($endpoint === 'reservas' && $method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    try {
        $conexion->begin_transaction();
        
        $stmt = $conexion->prepare("INSERT INTO reservas (habitacion_id, cliente_nombre, cliente_email, cliente_telefono, fecha_entrada, fecha_salida, tipo_estadia, monto, estado, usuario_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Confirmada', ?)");
        
        $habitacion_id = (int)$data['habitacion_id'];
        $cliente_nombre = $data['cliente_nombre'];
        $cliente_email = $data['cliente_email'] ?? '';
        $cliente_telefono = $data['cliente_telefono'] ?? '';
        $fecha_entrada = $data['fecha_entrada'];
        $fecha_salida = $data['fecha_salida'];
        $tipo_estadia = $data['tipo_estadia'] ?? 'Noche';
        $monto = (float)str_replace(',', '.', $data['monto']);
        $usuario_id = (int)($data['usuario_id'] ?? 1);
        
        $stmt->bind_param("issssssdi", 
            $habitacion_id,
            $cliente_nombre,
            $cliente_email,
            $cliente_telefono,
            $fecha_entrada,
            $fecha_salida,
            $tipo_estadia,
            $monto,
            $usuario_id
        );
        $stmt->execute();
        $reserva_id = $conexion->insert_id;
        
        $stmt = $conexion->prepare("UPDATE habitaciones SET estado = 'Ocupada' WHERE id = ?");
        $stmt->bind_param("i", $habitacion_id);
        $stmt->execute();
        
        $conexion->commit();
        SimpleCache::clear();
        
        echo json_encode(['success' => true, 'message' => 'Reserva creada', 'id' => $reserva_id]);
    } catch (Exception $e) {
        $conexion->rollback();
        http_response_code(500);
        echo json_encode(['error' => 'Error al crear reserva', 'success' => false]);
    }
    exit;
}

// ================================================================
// RESERVAS - GET
// ================================================================
if ($endpoint === 'reservas' && $method === 'GET') {
    try {
        $sql = "SELECT r.id, r.cliente_nombre, r.cliente_email, h.numero as habitacion, r.fecha_entrada, r.fecha_salida, r.estado, r.monto 
                FROM reservas r 
                JOIN habitaciones h ON r.habitacion_id = h.id 
                ORDER BY r.fecha_entrada DESC 
                LIMIT 100";
        
        $datos = [];
        $result = $conexion->query($sql);
        while($row = $result->fetch_assoc()) $datos[] = $row;
        
        echo json_encode(['success' => true, 'data' => $datos]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Error', 'success' => false]);
    }
    exit;
}

// ================================================================
// PRODUCTOS - GET
// ================================================================
if ($endpoint === 'productos' && $method === 'GET') {
    $cacheKey = 'productos_list';
    $cached = SimpleCache::get($cacheKey);
    
    if ($cached !== null) {
        echo json_encode(['success' => true, 'data' => $cached]);
        exit;
    }
    
    try {
        $datos = [];
        $result = $conexion->query("SELECT id, nombre, categoria, precio, stock, stock_minimo FROM productos ORDER BY nombre ASC LIMIT 100");
        while($row = $result->fetch_assoc()) $datos[] = $row;
        
        SimpleCache::set($cacheKey, $datos, 60);
        echo json_encode(['success' => true, 'data' => $datos]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Error', 'success' => false]);
    }
    exit;
}

// ================================================================
// PRODUCTOS - POST
// ================================================================
if ($endpoint === 'productos' && $method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    try {
        if (!$data) throw new Exception("Datos no recibidos");

        $precio = (float)str_replace(',', '.', $data['precio'] ?? '0');
        $stock = (int)str_replace(',', '.', $data['stock'] ?? '0');
        $stock_min = (int)str_replace(',', '.', $data['stock_minimo'] ?? '5');

        $stmt = $conexion->prepare("INSERT INTO productos (nombre, categoria, precio, stock, stock_minimo) VALUES (?, ?, ?, ?, ?)");
        
        $nombre = $data['nombre'] ?? 'Sin nombre';
        $categoria = $data['categoria'] ?? 'General';
        
        $stmt->bind_param("ssdii", $nombre, $categoria, $precio, $stock, $stock_min);
        $stmt->execute();
        
        SimpleCache::delete('productos_list');
        SimpleCache::delete('dashboard_summary');
        
        ob_clean();
        echo json_encode(['success' => true, 'message' => 'Producto creado']);
    } catch (Exception $e) {
        http_response_code(500);
        ob_clean();
        echo json_encode(['error' => $e->getMessage(), 'success' => false]);
    }
    exit;
}

// ================================================================
// PRODUCTOS - PUT
// ================================================================
if ($endpoint === 'productos' && $method === 'PUT' && isset($request[1])) {
    $id = (int)$request[1];
    $data = json_decode(file_get_contents('php://input'), true);
    
    try {
        if (!$data) throw new Exception("Datos no recibidos");

        $precio = (float)str_replace(',', '.', $data['precio'] ?? '0');
        $stock = (int)str_replace(',', '.', $data['stock'] ?? '0');
        $stock_min = (int)str_replace(',', '.', $data['stock_minimo'] ?? '5');

        $stmt = $conexion->prepare("UPDATE productos SET nombre = ?, categoria = ?, precio = ?, stock = ?, stock_minimo = ? WHERE id = ?");
        
        $nombre = $data['nombre'];
        $categoria = $data['categoria'];
        
        $stmt->bind_param("ssdiii", $nombre, $categoria, $precio, $stock, $stock_min, $id);
        $stmt->execute();
        
        SimpleCache::delete('productos_list');
        SimpleCache::delete('dashboard_summary');
        
        ob_clean();
        echo json_encode(['success' => true, 'message' => 'Producto actualizado']);
    } catch (Exception $e) {
        http_response_code(500);
        ob_clean();
        echo json_encode(['error' => $e->getMessage(), 'success' => false]);
    }
    exit;
}

// ================================================================
// PRODUCTOS - DELETE
// ================================================================
if ($endpoint === 'productos' && $method === 'DELETE' && isset($request[1])) {
    $id = (int)$request[1];
    try {
        $stmt = $conexion->prepare("DELETE FROM productos WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        
        SimpleCache::delete('productos_list');
        SimpleCache::delete('dashboard_summary');
        
        ob_clean();
        echo json_encode(['success' => true, 'message' => 'Producto eliminado']);
    } catch (Exception $e) {
        http_response_code(500);
        ob_clean();
        echo json_encode(['error' => $e->getMessage(), 'success' => false]);
    }
    exit;
}

// ================================================================
// VENTAS - GET
// ================================================================
if ($endpoint === 'ventas' && $method === 'GET') {
    try {
        $sql = "
            (SELECT 
                v.id,
                p.nombre as producto,
                v.cantidad,
                v.precio_unitario,
                v.total,
                v.cliente,
                v.fecha_venta,
                'Producto' as tipo
            FROM ventas v 
            JOIN productos p ON v.producto_id = p.id 
            WHERE DATE(v.fecha_venta) = CURDATE())
            
            UNION ALL
            
            (SELECT 
                r.id,
                CONCAT('Habitación ', h.numero, ' - ', h.tipo) as producto,
                1 as cantidad,
                r.monto as precio_unitario,
                r.monto as total,
                r.cliente_nombre as cliente,
                r.fecha_entrada as fecha_venta,
                'Habitación' as tipo
            FROM reservas r
            JOIN habitaciones h ON r.habitacion_id = h.id
            WHERE DATE(r.fecha_entrada) = CURDATE()
            AND r.estado IN ('CheckIn', 'Confirmada', 'CheckOut'))
            
            ORDER BY fecha_venta DESC
            LIMIT 100
        ";
        
        $datos = [];
        $result = $conexion->query($sql);
        
        if (!$result) {
            throw new Exception($conexion->error);
        }
        
        while($row = $result->fetch_assoc()) $datos[] = $row;
        
        echo json_encode(['success' => true, 'data' => $datos]);
    } catch (Exception $e) {
        error_log("Error en ventas GET: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'Error al cargar ventas', 'success' => false]);
    }
    exit;
}

// ================================================================
// VENTAS - POST
// ================================================================
if ($endpoint === 'ventas' && $method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    try {
        $conexion->begin_transaction();
        
        $producto_id = (int)$data['producto_id'];
        
        $stmt = $conexion->prepare("SELECT precio FROM productos WHERE id = ? LIMIT 1");
        $stmt->bind_param("i", $producto_id);
        $stmt->execute();
        $producto = $stmt->get_result()->fetch_assoc();
        
        if (!$producto) throw new Exception('Producto no encontrado');
        
        $total = $producto['precio'] * $data['cantidad'];
        
        $usuario_id = (int)($data['usuario_id'] ?? 1);
        $cantidad = (int)$data['cantidad'];
        $precio_unitario = (float)$producto['precio'];
        $cliente = $data['cliente'] ?? 'Mostrador';
        
        $stmt = $conexion->prepare("INSERT INTO ventas (producto_id, usuario_id, cantidad, precio_unitario, total, cliente) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("iiidds", 
            $producto_id,
            $usuario_id,
            $cantidad,
            $precio_unitario,
            $total,
            $cliente
        );
        $stmt->execute();
        
        $stmt = $conexion->prepare("UPDATE productos SET stock = stock - ? WHERE id = ?");
        $stmt->bind_param("ii", $cantidad, $producto_id);
        $stmt->execute();
        
        $conexion->commit();
        
        SimpleCache::delete('dashboard_summary');
        SimpleCache::delete('productos_list');
        
        echo json_encode(['success' => true, 'message' => 'Venta registrada', 'total' => $total]);
    } catch (Exception $e) {
        $conexion->rollback();
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage(), 'success' => false]);
    }
    exit;
}

// ================================================================
// USUARIOS - GET
// ================================================================
if ($endpoint === 'usuarios' && $method === 'GET') {
    try {
        $datos = [];
        $result = $conexion->query("SELECT id, nombre, email, rol, estado FROM usuarios ORDER BY nombre ASC LIMIT 100");
        while($row = $result->fetch_assoc()) $datos[] = $row;
        echo json_encode(['success' => true, 'data' => $datos]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Error', 'success' => false]);
    }
    exit;
}

// ================================================================
// USUARIOS - POST
// ================================================================
if ($endpoint === 'usuarios' && $method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    try {
        $email = $data['email'];
        
        $stmt = $conexion->prepare("SELECT id FROM usuarios WHERE email = ? LIMIT 1");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        if ($stmt->get_result()->num_rows > 0) {
            echo json_encode(['success' => false, 'error' => 'Email ya registrado']);
            exit;
        }
        
        $nombre = $data['nombre'];
        $password_hash = md5($data['password']);
        $rol = $data['rol'] ?? 'Recepcionista';
        
        $stmt = $conexion->prepare("INSERT INTO usuarios (nombre, email, password, rol, estado) VALUES (?, ?, ?, ?, 'Activo')");
        $stmt->bind_param("ssss", $nombre, $email, $password_hash, $rol);
        $stmt->execute();
        echo json_encode(['success' => true, 'message' => 'Usuario creado']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Error al crear usuario', 'success' => false]);
    }
    exit;
}

// ================================================================
// USUARIOS - PUT
// ================================================================
if ($endpoint === 'usuarios' && $method === 'PUT' && isset($request[1])) {
    $usuario_id = (int)$request[1];
    $data = json_decode(file_get_contents('php://input'), true);
    
    try {
        if (isset($data['password']) && !empty($data['password'])) {
            $nombre = $data['nombre'];
            $email = $data['email'];
            $password_hash = md5($data['password']);
            $rol = $data['rol'];
            $estado = $data['estado'];
            
            $stmt = $conexion->prepare("UPDATE usuarios SET nombre = ?, email = ?, password = ?, rol = ?, estado = ? WHERE id = ?");
            $stmt->bind_param("sssssi", $nombre, $email, $password_hash, $rol, $estado, $usuario_id);
        } else {
            $nombre = $data['nombre'];
            $email = $data['email'];
            $rol = $data['rol'];
            $estado = $data['estado'];
            
            $stmt = $conexion->prepare("UPDATE usuarios SET nombre = ?, email = ?, rol = ?, estado = ? WHERE id = ?");
            $stmt->bind_param("ssssi", $nombre, $email, $rol, $estado, $usuario_id);
        }
        
        $stmt->execute();
        echo json_encode(['success' => true, 'message' => 'Usuario actualizado']);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Error al actualizar usuario', 'success' => false]);
    }
    exit;
}

// ================================================================
// USUARIOS - DELETE
// ================================================================
if ($endpoint === 'usuarios' && $method === 'DELETE' && isset($request[1])) {
    $usuario_id = (int)$request[1];
    
    try {
        $stmt = $conexion->prepare("DELETE FROM usuarios WHERE id = ?");
        $stmt->bind_param("i", $usuario_id);
        $stmt->execute();
        
        if ($stmt->affected_rows > 0) {
            echo json_encode(['success' => true, 'message' => 'Usuario eliminado']);
        } else {
            echo json_encode(['success' => false, 'error' => 'Usuario no encontrado']);
        }
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Error al eliminar usuario', 'success' => false]);
    }
    exit;
}

// ================================================================
// ALQUILERES - GET
// ================================================================
if ($endpoint === 'alquileres' && $method === 'GET') {
    try {
        $datos = [];
        $result = $conexion->query("SELECT r.id, r.cliente_nombre as cliente, h.numero, r.fecha_entrada, r.fecha_salida, r.estado, r.monto FROM reservas r JOIN habitaciones h ON r.habitacion_id = h.id ORDER BY r.fecha_entrada DESC LIMIT 100");
        while($row = $result->fetch_assoc()) $datos[] = $row;
        echo json_encode(['success' => true, 'data' => $datos]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Error', 'success' => false]);
    }
    exit;
}

// ================================================================
// REPORTES - GET
// ================================================================
if ($endpoint === 'reportes' && $method === 'GET') {
    $type = $_GET['type'] ?? 'general';
    
    try {
        $datos = [];
        
        if ($type === 'ventas_filtradas') {
            $inicio = $conexion->real_escape_string($_GET['fecha_inicio']);
            $fin = $conexion->real_escape_string($_GET['fecha_fin']);
            $result = $conexion->query("SELECT v.id, p.nombre as producto, v.cantidad, v.precio_unitario, v.total, v.cliente, v.fecha_venta FROM ventas v JOIN productos p ON v.producto_id = p.id WHERE DATE(v.fecha_venta) BETWEEN '$inicio' AND '$fin' ORDER BY v.fecha_venta DESC LIMIT 500");
        } elseif ($type === 'reservas_filtradas') {
            $inicio = $conexion->real_escape_string($_GET['fecha_inicio']);
            $fin = $conexion->real_escape_string($_GET['fecha_fin']);
            $result = $conexion->query("SELECT r.id, r.cliente_nombre as cliente, h.numero as habitacion, r.fecha_entrada, r.fecha_salida, r.estado, r.monto FROM reservas r JOIN habitaciones h ON r.habitacion_id = h.id WHERE DATE(r.fecha_entrada) BETWEEN '$inicio' AND '$fin' ORDER BY r.fecha_entrada DESC LIMIT 500");
        } else {
            $result = $conexion->query("SELECT 'Total Habitaciones' as titulo, COUNT(*) as valor FROM habitaciones UNION ALL SELECT 'Reservas Activas', COUNT(*) FROM reservas WHERE estado = 'Confirmada' UNION ALL SELECT 'Productos en Stock', COUNT(*) FROM productos WHERE stock > 0 UNION ALL SELECT 'Usuarios Activos', COUNT(*) FROM usuarios WHERE estado = 'Activo'");
        }
        
        while($row = $result->fetch_assoc()) $datos[] = $row;
        echo json_encode(['success' => true, 'data' => $datos]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Error', 'success' => false]);
    }
    exit;
}

header('X-Response-Time: ' . (microtime(true) - $_SERVER['REQUEST_TIME_FLOAT']) * 1000 . 'ms');

// ================================================================
// ENDPOINT NO ENCONTRADO
// ================================================================
http_response_code(404);
echo json_encode(['error' => 'Endpoint no encontrado', 'success' => false]);
?>