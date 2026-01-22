// js/config.js - CONFIGURACIÓN CORRECTA PARA HOSPEDAPRO

const CONFIG = {
    // URL base de la API - FUNCIONA CON EL API.PHP
    // URL base de la API - USAR RUTA RELATIVA PARA EVITAR ERRORES EN SUBDIRECTORIOS
    API_BASE_URL: 'api.php?endpoint=',

    // Menú según roles
    MENU_ITEMS: {
        'Admin': [
            { name: 'Inicio', icon: 'fas fa-home', page: 'dashboard' },
            {
                name: 'Gestión Reservas',
                icon: 'fas fa-calendar-alt',
                submenu: [
                    { name: 'Nueva Reserva', icon: 'fas fa-plus', page: 'reservas' },
                    { name: 'Movimientos Diarios', icon: 'fas fa-history', page: 'alquileres' }
                ]
            },
            {
                name: 'Ventas y Tienda',
                icon: 'fas fa-shopping-basket',
                submenu: [
                    { name: 'Registro de Ventas', icon: 'fas fa-cart-plus', page: 'ventas' },
                    { name: 'Inventario', icon: 'fas fa-boxes', page: 'productos' }
                ]
            },
            {
                name: 'Administración',
                icon: 'fas fa-clipboard-list',
                submenu: [
                    { name: 'Habitaciones', icon: 'fas fa-bed', page: 'habitaciones' },
                    { name: 'Usuarios', icon: 'fas fa-users-cog', page: 'usuarios' }
                ]
            },
            { name: 'Reportes', icon: 'fas fa-chart-line', page: 'reportes' }
        ],
        'Recepcionista': [
            { name: 'Inicio', icon: 'fas fa-home', page: 'dashboard' },
            {
                name: 'Gestión Reservas',
                icon: 'fas fa-calendar-alt',
                submenu: [
                    { name: 'Nueva Reserva', icon: 'fas fa-plus', page: 'reservas' },
                    { name: 'Movimientos', icon: 'fas fa-history', page: 'alquileres' }
                ]
            },
            {
                name: 'Ventas y Tienda',
                icon: 'fas fa-shopping-basket',
                submenu: [
                    { name: 'Ventas', icon: 'fas fa-cart-plus', page: 'ventas' },
                    { name: 'Productos', icon: 'fas fa-boxes', page: 'productos' }
                ]
            },
            {
                name: 'Ver',
                icon: 'fas fa-clipboard-list',
                submenu: [
                    { name: 'Habitaciones', icon: 'fas fa-bed', page: 'habitaciones' }
                ]
            }
        ],
        'Limpieza': [
            { name: 'Inicio', icon: 'fas fa-home', page: 'dashboard' },
            {
                name: 'Tareas',
                icon: 'fas fa-clipboard-list',
                submenu: [
                    { name: 'Habitaciones', icon: 'fas fa-bed', page: 'habitaciones' }
                ]
            }
        ]
    }
};
