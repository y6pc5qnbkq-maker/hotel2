// js/ui.js - Interfaz de Usuario

const UI = {
    openSubmenus: {
        'Gestión Reservas': true,
        'Ventas y Tienda': false,
        'Administración': false,
        'Ver': false,
        'Tareas': false
    },

    renderSidebar() {
        // ALERT PARA CONFIRMAR EJECUCIÓN SI ES NECESARIO (Descomentar para debug extremo)
        // alert('Render Sidebar Start'); 

        try {
            const user = Auth.getCurrentUser();
            if (!user) {
                console.error('No hay usuario autenticado');
                return;
            }

            console.log('Usuario actual:', user);

            // Actualizar nombre y rol del usuario
            const userNameEl = document.getElementById('userName');
            const userRoleEl = document.getElementById('userRole');

            if (userNameEl) {
                userNameEl.textContent = user.nombre || user.email || 'Sin Nombre';
            } else {
                console.error('Elemento userName no encontrado');
            }

            if (userRoleEl) {
                userRoleEl.textContent = user.rol || 'Usuario';
            } else {
                console.error('Elemento userRole no encontrado');
            }

            // Obtener menú...
            if (typeof CONFIG === 'undefined' || !CONFIG.MENU_ITEMS) {
                console.error('CONFIG o MENU_ITEMS no definido');
                // alert('Error crítico: Configuración no cargada');
                return;
            }

            let role = user.rol;

            // Normalización de roles
            if (role) {
                const normalized = String(role).toLowerCase().trim();
                if (normalized === 'admin' || normalized === 'administrador') role = 'Admin';
                else if (normalized === 'recepcionista' || normalized === 'recepcion') role = 'Recepcionista';
                else if (normalized === 'limpieza') role = 'Limpieza';
            }

            const menuItems = CONFIG.MENU_ITEMS[role] || CONFIG.MENU_ITEMS['Recepcionista'];

            const sidebarMenu = document.getElementById('sidebarMenu');
            if (!sidebarMenu) {
                console.error('No se encontró #sidebarMenu');
                return;
            }

            sidebarMenu.innerHTML = '';

            menuItems.forEach(item => {
                if (item.submenu) {
                    // Menú con submenú
                    const menuDiv = document.createElement('div');
                    menuDiv.className = 'menu-section';

                    const menuItem = document.createElement('div');
                    menuItem.className = 'menu-item';
                    menuItem.innerHTML = `<i class="${item.icon}"></i> <span>${item.name}</span>`;
                    menuItem.onclick = () => this.toggleSubmenu(menuDiv);

                    const submenu = document.createElement('div');
                    submenu.className = 'submenu ' + (this.openSubmenus[item.name] ? 'open' : '');

                    item.submenu.forEach(subitem => {
                        const submenuItem = document.createElement('div');
                        submenuItem.className = 'submenu-item';
                        submenuItem.innerHTML = `<i class="${subitem.icon}"></i> <span>${subitem.name}</span>`;
                        submenuItem.onclick = () => {
                            Pages.navigateTo(subitem.page);
                            this.closeMobileSidebar();
                        };
                        submenu.appendChild(submenuItem);
                    });

                    menuDiv.appendChild(menuItem);
                    menuDiv.appendChild(submenu);
                    sidebarMenu.appendChild(menuDiv);
                } else {
                    // Menú simple sin submenú
                    const menuItem = document.createElement('div');
                    menuItem.className = 'menu-item';
                    menuItem.innerHTML = `<i class="${item.icon}"></i> <span>${item.name}</span>`;
                    menuItem.onclick = () => {
                        Pages.navigateTo(item.page);
                        this.closeMobileSidebar();
                    };
                    sidebarMenu.appendChild(menuItem);
                }
            });

            console.log('Sidebar renderizado correctamente');
        } catch (e) {
            console.error('Error en renderSidebar:', e);
            alert('Error en renderSidebar: ' + e.message);
        }
    },

    toggleSubmenu(menuDiv) {
        const submenu = menuDiv.querySelector('.submenu');
        if (submenu) {
            submenu.classList.toggle('open');
        }
    },

    closeMobileSidebar() {
        const sidebar = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');

        if (sidebar) {
            sidebar.classList.remove('open');
        }
        if (overlay) {
            overlay.classList.add('hidden');
        }
    },

    showAlert(message, type = 'success') {
        // Crear elemento de alerta
        const alertDiv = document.createElement('div');
        alertDiv.className = `alert alert-${type} show`;
        alertDiv.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;

        const pageContent = document.getElementById('pageContent');
        if (pageContent) {
            pageContent.insertBefore(alertDiv, pageContent.firstChild);

            // Remover después de 4 segundos
            setTimeout(() => {
                alertDiv.remove();
            }, 4000);
        }
    },

    showLoading() {
        const pageContent = document.getElementById('pageContent');
        if (pageContent) {
            pageContent.innerHTML = `
                <div class="text-center mt-20">
                    <div class="loading"></div>
                    <p style="margin-top: 1rem; color: #6b7280;">Cargando...</p>
                </div>
            `;
        }
    }
};