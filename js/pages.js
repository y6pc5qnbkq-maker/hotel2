// js/pages.js - Gestión de páginas

const Pages = {
    currentPage: 'dashboard',

    async loadPage() {
        const page = window.location.hash.replace('#', '') || 'dashboard';
        this.currentPage = page;

        console.log('📄 Cargando página:', page);

        const pageContent = document.getElementById('pageContent');
        if (!pageContent) {
            console.error('❌ No se encontró #pageContent');
            return;
        }

        pageContent.innerHTML = '';

        try {
            switch (page) {
                case 'dashboard':
                    await this.loadDashboard();
                    break;
                case 'reservas':
                    await this.loadReservas();
                    break;
                case 'ventas':
                    await this.loadVentas();
                    break;
                case 'productos':
                    await this.loadProductos();
                    break;
                case 'habitaciones':
                    await this.loadHabitaciones();
                    break;
                case 'usuarios':
                    await this.loadUsuarios();
                    break;
                case 'alquileres':
                    await this.loadAlquileres();
                    break;
                case 'reportes':
                    await this.loadReportes();
                    break;
                default:
                    await this.loadDashboard();
            }
            console.log('✅ Página cargada:', page);
        } catch (error) {
            console.error('❌ Error al cargar página:', error);
            pageContent.innerHTML = `
                <div class="alert alert-danger show">
                    <i class="fas fa-exclamation-circle"></i>
                    <span>Error al cargar la página: ${error.message}</span>
                </div>
            `;
        }
    },

    navigateTo(page) {
        console.log('🔀 Navegando a:', page);
        window.location.hash = page;
    },

    async loadDashboard() {
        // --- SKELETON UI (Carga Inmediata) ---
        let skeletonHtml = `
            <div class="grid">
                ${[1, 2, 3, 4].map(() => `
                <div class="stat-box" style="pointer-events: none;">
                    <h3 class="skeleton-text" style="width: 50%;"></h3>
                    <div class="skeleton-text" style="width: 30%; height: 2rem; margin-top: 1rem;"></div>
                </div>`).join('')}
            </div>
            <div style="margin: 3rem 0 1.5rem 0;">
                <h3 class="quick-section-title">Operaciones Rápidas</h3>
                <p class="quick-section-subtitle">Gestiona ingresos y salidas en segundos.</p>
            </div>
            <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(450px, 1fr)); gap: 2rem;">
                <div class="quick-card"><div class="skeleton-text" style="width:100%; height:200px;"></div></div>
                <div class="quick-card"><div class="skeleton-text" style="width:100%; height:200px;"></div></div>
            </div>
            <style>
                .skeleton-text { background: #e5e7eb; border-radius: 4px; animation: pulse 1.5s infinite; }
                @keyframes pulse { 0% { opacity: 0.6; } 50% { opacity: 1; } 100% { opacity: 0.6; } }
            </style>
        `;
        document.getElementById('pageContent').innerHTML = skeletonHtml;

        try {
            // Fetch directo y veloz
            const response = await fetch(`${CONFIG.API_BASE_URL}dashboard-summary`);
            if (!response.ok) throw new Error('Error en el servidor');

            const result = await response.json();
            if (!result.success) throw new Error(result.error || 'Error al cargar');

            const data = result.data;
            const stats = data.stats;
            const availableCount = stats.Disponible;
            const occupiedCount = stats.Ocupada;
            const maintenanceCount = stats.Mantenimiento;
            const totalVentas = data.total_ventas_hoy;

            // Listas para dropdown y checkout
            const availableList = data.disponibles_list || [];
            const occupiedList = data.ocupadas_list || [];

            let html = `
                <style>
                    .stat-box { cursor: pointer; transition: transform 0.2s; }
                    .stat-box:hover { transform: translateY(-3px); }
                </style>
                <div class="grid">
                    <div class="stat-box" onclick="Pages.loadHabitaciones('Disponible')">
                        <h3>Disponibles</h3>
                        <div class="value">${availableCount}</div>
                        <div style="font-size:0.7em; margin-top:5px; opacity:0.8;">Ver detalles <i class="fas fa-arrow-right"></i></div>
                    </div>
                    <div class="stat-box warning" onclick="Pages.loadHabitaciones('Ocupada')">
                        <h3>Ocupadas</h3>
                        <div class="value">${occupiedCount}</div>
                        <div style="font-size:0.7em; margin-top:5px; opacity:0.8;">Ver detalles <i class="fas fa-arrow-right"></i></div>
                    </div>
                    <div class="stat-box danger" onclick="Pages.loadHabitaciones('Mantenimiento')">
                        <h3>Mantenimiento</h3>
                        <div class="value">${maintenanceCount}</div>
                        <div style="font-size:0.7em; margin-top:5px; opacity:0.8;">Ver detalles <i class="fas fa-arrow-right"></i></div>
                    </div>
                    <div class="stat-box success" onclick="Pages.loadVentas()">
                        <h3>Total Ventas Hoy</h3>
                        <div class="value">${Utils.formatCurrency(totalVentas)}</div>
                        <div style="font-size:0.7em; margin-top:5px; opacity:0.8;">Ver reporte <i class="fas fa-arrow-right"></i></div>
                    </div>
                </div>

                <div style="margin: 3rem 0 1.5rem 0;">
                    <h3 class="quick-section-title">Operaciones Rápidas</h3>
                    <p class="quick-section-subtitle">Gestiona ingresos y salidas en segundos.</p>
                </div>

                <div class="grid" style="grid-template-columns: repeat(auto-fit, minmax(450px, 1fr)); gap: 2rem;">
                    <!-- Check-in Express Card -->
                    <div class="quick-card">
                        <div class="quick-header">
                            <div class="icon-box-sm icon-yellow">
                                <i class="fas fa-user-plus"></i>
                            </div>
                            <div class="card-heading">Check-in Express</div>
                        </div>
                        
                        <form id="quickCheckinForm">
                            <div class="grid" style="grid-template-columns: 1fr 1fr; gap: 1.25rem; margin-bottom: 1.25rem;">
                                <div>
                                    <label class="quick-label">Habitación Disponible</label>
                                    <select id="quick_habitacion_id" required class="quick-select">
                                        <option value="">Seleccionar...</option>
                                        ${availableList.map(h => `<option value="${h.id}" data-price="${h.precio}">${h.numero} - ${h.tipo}</option>`).join('')}
                                    </select>
                                </div>
                                <div>
                                    <label class="quick-label">Nombre del Huésped</label>
                                    <input type="text" id="quick_cliente" placeholder="Ej: John Doe" required class="quick-input">
                                </div>
                            </div>
                            
                            <div style="margin-bottom: 1.5rem;">
                                <label class="quick-label">Precio Personalizado ($)</label>
                                <div style="position: relative;">
                                    <i class="fas fa-wallet" style="position: absolute; left: 1rem; top: 1rem; color: #9ca3af;"></i>
                                    <input type="text" id="quick_precio" placeholder="0.00" inputmode="decimal" required class="quick-input auto-format" style="padding-left: 2.75rem;">
                                </div>
                            </div>

                            <button type="submit" class="btn-confirm">
                                <i class="fas fa-check-circle"></i> CONFIRMAR INGRESO
                            </button>
                        </form>
                    </div>

                    <!-- Salidas Pendientes Card -->
                    <div class="quick-card">
                        <div class="quick-header">
                            <div class="icon-box-sm icon-red">
                                <i class="fas fa-sign-out-alt"></i>
                            </div>
                            <div class="card-heading">Salidas Pendientes</div>
                        </div>

                        <div class="checkout-list">
                            ${occupiedList.length === 0 ? '<p class="text-center text-gray" style="padding: 2rem;">No hay habitaciones ocupadas.</p>' : ''}
                            ${occupiedList.map(h => {
                const clienteNombre = h.cliente_nombre || 'Huésped';
                const tipoHab = h.tipo;

                return `
                                <div class="checkout-row">
                                    <div style="display:flex; align-items:center;">
                                        <div class="room-badge">${h.numero}</div>
                                        <div class="room-info">
                                            <div class="room-type">${tipoHab}</div>
                                            <div class="room-status occupied">OCUPADA</div>
                                        </div>
                                    </div>
                                    <div class="text-right" style="margin-right: 1.5rem;">
                                         <div style="font-size:0.85rem; font-weight:700; color:#374151;">${clienteNombre.split(' ')[0]}</div>
                                    </div>
                                    <button class="btn-checkout-sm btn-checkout" data-id="${h.id}" data-room="${h.numero}">
                                        CHECK-OUT
                                    </button>
                                </div>
                                `;
            }).join('')}
                        </div>
                    </div>
                </div>
            `;

            document.getElementById('pageContent').innerHTML = html;
            Utils.applyAutoFormat(document.getElementById('pageContent'));

            // --- Lógica del Dashboard ---

            const roomSelect = document.getElementById('quick_habitacion_id');
            const priceInput = document.getElementById('quick_precio');
            if (roomSelect) {
                roomSelect.addEventListener('change', (e) => {
                    const selectedOption = e.target.options[e.target.selectedIndex];
                    const price = selectedOption.getAttribute('data-price');
                    if (price) priceInput.value = price;
                });
            }

            // Check-in Express
            const quickForm = document.getElementById('quickCheckinForm');
            if (quickForm) {
                quickForm.addEventListener('submit', async (e) => {
                    e.preventDefault();

                    const user = Auth.getCurrentUser();
                    const now = new Date();
                    const tomorrow = new Date(now);
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    const formatDt = (d) => d.toISOString().slice(0, 19).replace('T', ' ');

                    const checkinData = {
                        habitacion_id: parseInt(document.getElementById('quick_habitacion_id').value),
                        cliente_nombre: document.getElementById('quick_cliente').value,
                        monto: parseFloat(document.getElementById('quick_precio').value),
                        fecha_entrada: formatDt(now),
                        fecha_salida: formatDt(tomorrow),
                        tipo_estadia: 'Noche',
                        cliente_email: 'express@guest.com', // Placeholder
                        usuario_id: user.id
                    };

                    try {
                        const response = await fetch(`${CONFIG.API_BASE_URL}reservas`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(checkinData)
                        });
                        const res = await response.json();
                        if (res.success) {
                            UI.showAlert('Ingreso confirmado correctamente', 'success');
                            this.loadDashboard();
                        } else {
                            UI.showAlert('Error: ' + (res.error || 'Desconocido'), 'danger');
                        }
                    } catch (err) {
                        UI.showAlert('Error de conexión', 'danger');
                    }
                });
            }

            // Handle Check-out
            document.querySelectorAll('.btn-checkout').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const roomId = e.target.getAttribute('data-id');
                    const roomNum = e.target.getAttribute('data-room');

                    const modal = document.getElementById('modalContainer');
                    modal.innerHTML = `
                        <div class="bg-white rounded-3xl w-full max-w-sm shadow-2xl transform transition-all animate-in overflow-hidden">
                            <div class="p-8 border-b border-gray-100 text-center">
                                <div class="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <i class="fas fa-sign-out-alt text-2xl"></i>
                                </div>
                                <h3 class="text-xl font-black text-gray-900">Salida de Huésped</h3>
                                <p class="text-gray-500 text-sm mt-1">Habitación ${roomNum}</p>
                            </div>
                            
                            <div class="p-8 space-y-4">
                                <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest text-center mb-2">Selecciona el estado posterior:</p>
                                
                                <button onclick="Pages.confirmCheckout(${roomId}, 'Disponible')" class="w-full py-4 bg-emerald-500 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20 active:scale-95">
                                    <i class="fas fa-check-circle"></i> LISTA PARA USAR
                                </button>
                                
                                <button onclick="Pages.confirmCheckout(${roomId}, 'Mantenimiento')" class="w-full py-4 bg-rose-500 text-white rounded-2xl font-bold flex items-center justify-center gap-3 hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20 active:scale-95">
                                    <i class="fas fa-broom"></i> ENVIAR A LIMPIEZA
                                </button>
                                
                                <button onclick="Pages.closeModal()" class="w-full py-3 text-gray-400 font-bold text-xs uppercase tracking-widest hover:text-gray-900 transition-colors">
                                    CANCELAR
                                </button>
                            </div>
                        </div>
                    `;
                    modal.classList.remove('hidden');
                });
            });

        } catch (error) {
            console.error('Error loading dashboard:', error);
            document.getElementById('pageContent').innerHTML = `
                <div class="alert alert-danger show" style="flex-direction: column; align-items: center; text-align: center; gap: 1.5rem; padding: 3rem;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 3rem; opacity: 0.5;"></i>
                    <div>
                        <h3 style="font-size: 1.25rem; font-weight: 800; margin-bottom: 0.5rem;">El servidor está tardando demasiado</h3>
                        <p style="opacity: 0.8; margin-bottom: 1.5rem;">No pudimos cargar los datos después de varios intentos. Esto suele suceder por una conexión lenta o saturación del servidor.</p>
                        <button onclick="Pages.loadDashboard()" class="btn btn-primary" style="margin: 0 auto; background: #dc2626;">
                            <i class="fas fa-sync"></i> REINTENTAR AHORA
                        </button>
                    </div>
                    <small style="opacity: 0.5;">Error: ${error.message}</small>
                </div>
            `;
        }
    },

    async confirmCheckout(roomId, nuevoEstado) {
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}habitaciones/${roomId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ estado: nuevoEstado })
            });
            const res = await response.json();
            if (res.success) {
                UI.showAlert(`Salida registrada. Estado: ${nuevoEstado}`, 'success');
                this.closeModal();
                this.loadDashboard();
            } else {
                UI.showAlert('Error al registrar salida', 'danger');
            }
        } catch (err) {
            UI.showAlert('Error de conexión', 'danger');
        }
    },

    async loadReservas() {
        const user = Auth.getCurrentUser();
        let html = `
            <div class="card">
                <div class="card-title"><i class="fas fa-plus-circle"></i> Nueva Reserva</div>
                <form id="reservaForm">
                    <div class="form-group-inline">
                        <div>
                            <label>Cliente</label>
                            <input type="text" id="cliente" placeholder="Nombre del cliente" required>
                        </div>
                        <div>
                            <label>Email</label>
                            <input type="email" id="email_cliente" placeholder="email@example.com">
                        </div>
                    </div>
                    <div class="form-group-inline">
                        <div>
                            <label>Teléfono</label>
                            <input type="tel" id="telefono_cliente" placeholder="+593...">
                        </div>
                        <div>
                            <label>Habitación</label>
                            <select id="habitacion_id" required>
                                <option value="">Seleccionar habitación...</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group-inline">
                        <div>
                            <label>Check-in</label>
                            <input type="datetime-local" id="fecha_entrada" required>
                        </div>
                        <div>
                            <label>Check-out</label>
                            <input type="datetime-local" id="fecha_salida" required>
                        </div>
                    </div>
                    <div class="form-group-inline">
                        <div>
                            <label>Tipo de Estadía</label>
                            <select id="tipo_estadia">
                                <option value="Noche">Noche</option>
                                <option value="Momento">Momento</option>
                                <option value="Extendida">Extendida</option>
                            </select>
                        </div>
                        <div>
                            <label>Monto</label>
                            <input type="text" id="monto" placeholder="0.00" inputmode="decimal" required class="auto-format">
                        </div>
                    </div>
                    <div class="btn-group">
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-save"></i> Guardar Reserva
                        </button>
                    </div>
                </form>
            </div>

            <div class="card">
                <div class="card-title"><i class="fas fa-list"></i> Lista de Reservas</div>
                <div class="table-container" id="reservasTable">
                    <div class="text-center mt-20"><div class="loading"></div></div>
                </div>
            </div>
        `;

        document.getElementById('pageContent').innerHTML = html;
        Utils.applyAutoFormat(document.getElementById('pageContent'));

        // Cargar habitaciones
        try {
            const habResponse = await fetch(`${CONFIG.API_BASE_URL}habitaciones`);
            const habData = await habResponse.json();
            const habitaciones = habData.data || [];

            let habitacionSelect = document.getElementById('habitacion_id');
            habitaciones.filter(h => h.estado === 'Disponible').forEach(hab => {
                const option = document.createElement('option');
                option.value = hab.id;
                option.textContent = `${hab.numero} - ${hab.tipo} (${Utils.formatCurrency(hab.precio)})`;
                habitacionSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading habitaciones:', error);
        }

        // Cargar tabla de reservas
        this.loadReservasTable();

        // Form submit
        document.getElementById('reservaForm').addEventListener('submit', async (e) => {
            e.preventDefault();

            const reservaData = {
                habitacion_id: parseInt(document.getElementById('habitacion_id').value),
                cliente_nombre: document.getElementById('cliente').value,
                cliente_email: document.getElementById('email_cliente').value,
                cliente_telefono: document.getElementById('telefono_cliente').value,
                fecha_entrada: document.getElementById('fecha_entrada').value,
                fecha_salida: document.getElementById('fecha_salida').value,
                tipo_estadia: document.getElementById('tipo_estadia').value,
                monto: parseFloat(document.getElementById('monto').value),
                usuario_id: user.id
            };

            try {
                const response = await fetch(`${CONFIG.API_BASE_URL}reservas`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(reservaData)
                });

                const result = await response.json();
                if (result.success) {
                    UI.showAlert('Reserva creada correctamente', 'success');
                    document.getElementById('reservaForm').reset();
                    this.loadReservasTable();
                } else {
                    UI.showAlert('Error al crear la reserva', 'danger');
                }
            } catch (error) {
                console.error('Error:', error);
                UI.showAlert('Error al crear la reserva', 'danger');
            }
        });
    },

    async loadReservasTable() {
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}reservas`);
            const data = await response.json();
            const reservas = data.data || [];

            let html = `
                <table>
                    <thead>
                        <tr>
                            <th>Cliente</th>
                            <th>Habitación</th>
                            <th>Check-in</th>
                            <th>Check-out</th>
                            <th>Monto</th>
                            <th>Estado</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            reservas.forEach(res => {
                html += `
                    <tr>
                        <td>${res.cliente_nombre}</td>
                        <td>${res.habitacion}</td>
                        <td>${Utils.formatDate(res.fecha_entrada)}</td>
                        <td>${Utils.formatDate(res.fecha_salida)}</td>
                        <td>${Utils.formatCurrency(res.monto)}</td>
                        <td><span class="status-badge status-${res.estado.toLowerCase()}">${res.estado}</span></td>
                    </tr>
                `;
            });

            html += `</tbody></table>`;
            document.getElementById('reservasTable').innerHTML = html;
        } catch (error) {
            console.error('Error:', error);
        }
    },

    async loadVentas() {
        const user = Auth.getCurrentUser();

        let html = `
            <div style="margin-bottom: 20px;">
                <button onclick="Pages.loadDashboard()" class="btn btn-secondary">
                    <i class="fas fa-arrow-left"></i> Volver al Dashboard
                </button>
            </div>

            <!-- Formulario y Tabla de Ventas -->
            <div class="card">
                <div class="card-title"><i class="fas fa-shopping-cart"></i> Nueva Venta</div>
                <form id="ventaForm" class="form-grid">
                    <div class="form-group-inline">
                        <div>
                            <label>Producto</label>
                            <select id="producto_id" required>
                                <option value="">Seleccionar producto...</option>
                            </select>
                        </div>
                        <div>
                            <label>Cantidad</label>
                            <input type="text" id="cantidad" placeholder="1" inputmode="numeric" required class="auto-format-qty">
                        </div>
                    </div>
                    <div class="form-group-inline">
                        <div>
                            <label>Cliente</label>
                            <input type="text" id="cliente_venta" placeholder="Nombre o referencia" value="Mostrador">
                        </div>
                    </div>
                    <div class="btn-group">
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-save"></i> Registrar Venta
                        </button>
                    </div>
                </form>
            </div>

            <div class="card">
                <div class="card-title"><i class="fas fa-list"></i> Ventas del Día</div>
                <div class="table-container" id="ventasTable">
                    <div class="text-center mt-20"><div class="loading"></div></div>
                </div>
            </div>
        `;

        document.getElementById('pageContent').innerHTML = html;
        Utils.applyAutoFormat(document.getElementById('pageContent'));

        // Cargar productos
        try {
            const prodResponse = await fetch(`${CONFIG.API_BASE_URL}productos`);
            const prodData = await prodResponse.json();
            const productos = prodData.data || [];

            let prodSelect = document.getElementById('producto_id');
            productos.forEach(prod => {
                const option = document.createElement('option');
                option.value = prod.id;
                option.textContent = `${prod.nombre} - ${Utils.formatCurrency(prod.precio)}`;
                prodSelect.appendChild(option);
            });
        } catch (error) {
            console.error('Error:', error);
        }

        this.loadVentasTable();

        document.getElementById('ventaForm').addEventListener('submit', async (e) => {
            e.preventDefault();

            const ventaData = {
                producto_id: parseInt(document.getElementById('producto_id').value),
                cantidad: parseInt(document.getElementById('cantidad').value),
                cliente: document.getElementById('cliente_venta').value,
                usuario_id: user.id
            };

            try {
                const response = await fetch(`${CONFIG.API_BASE_URL}ventas`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(ventaData)
                });

                const text = await response.text();
                let result;
                try {
                    result = JSON.parse(text);
                } catch (e) {
                    console.error('Servidor no devolvió JSON:', text);
                    throw new Error('Respuesta inválida del servidor');
                }

                if (result.success) {
                    UI.showAlert(`Venta registrada: ${Utils.formatCurrency(result.total)}`, 'success');
                    document.getElementById('ventaForm').reset();
                    this.loadVentasTable();
                } else {
                    UI.showAlert(result.error || 'Error al registrar venta', 'danger');
                }
            } catch (error) {
                console.error('Error:', error);
                UI.showAlert('Error: ' + error.message, 'danger');
            }
        });
    },

    async loadVentasTable() {
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}ventas`);
            const data = await response.json();
            const ventas = data.data || [];

            let html = `
                <table>
                    <thead>
                        <tr>
                            <th>Producto</th>
                            <th>Cantidad</th>
                            <th>Precio</th>
                            <th>Total</th>
                            <th>Cliente</th>
                            <th>Fecha</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            let totalDia = 0;

            ventas.forEach(venta => {
                const precioUnitario = venta.total / venta.cantidad;
                totalDia += parseFloat(venta.total || 0);
                html += `
                    <tr>
                        <td>${venta.producto}</td>
                        <td>${venta.cantidad}</td>
                        <td>${Utils.formatCurrency(precioUnitario)}</td>
                        <td>${Utils.formatCurrency(venta.total)}</td>
                        <td>${venta.cliente}</td>
                        <td>${Utils.formatDate(venta.fecha_venta)}</td>
                    </tr>
                `;
            });

            html += `
            </tbody>
            <tfoot>
                <tr style="background-color: #f8fafc; font-weight: bold;">
                    <td colspan="3" style="text-align: right; padding-right: 20px;">TOTAL:</td>
                    <td style="color: #0f172a;">${Utils.formatCurrency(totalDia)}</td>
                    <td colspan="2"></td>
                </tr>
            </tfoot>
            </table>`;
            document.getElementById('ventasTable').innerHTML = html;
        } catch (error) {
            console.error('Error:', error);
        }
    },

    async loadProductos() {
        let html = `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h2 class="text-2xl font-black text-gray-900">Inventario y Tienda</h2>
                    <p class="text-gray-500 text-sm">Control de stock y ventas adicionales.</p>
                </div>
                <div class="flex items-center gap-3">
                    <button onclick="Pages.navigateTo('ventas')" class="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                        <i class="fas fa-shopping-bag"></i>
                        <span>Nueva Venta</span>
                    </button>
                    <button onclick="Pages.openProductoModal(false)" class="flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-all shadow-lg shadow-gray-900/10">
                        <i class="fas fa-plus"></i>
                        <span>Nuevo Producto</span>
                    </button>
                </div>
            </div>

            <div class="card">
                <div class="card-title text-gray-400 font-bold uppercase tracking-wider text-[10px] mb-4">
                    <i class="fas fa-boxes mr-2"></i> Listado de Inventario
                </div>
                <div class="table-container" id="productosTable">
                    <div class="text-center mt-20"><div class="loading"></div></div>
                </div>
            </div>
        `;

        document.getElementById('pageContent').innerHTML = html;

        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}productos`);
            const data = await response.json();
            const productos = data.data || [];

            let tableHtml = `
                <table>
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Categoría</th>
                            <th>Precio</th>
                            <th>Stock</th>
                            <th>Stock Mínimo</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            productos.forEach(prod => {
                const stock = parseInt(prod.stock);
                const min = parseInt(prod.stock_minimo);
                const isLow = stock <= min;
                const estado = isLow ? 'Reabastecer' : 'OK';

                tableHtml += `
                    <tr>
                        <td class="font-bold text-gray-800">${prod.nombre}</td>
                        <td><span class="px-2 py-1 bg-gray-100 rounded-lg text-[10px] font-bold text-gray-600 uppercase tracking-tighter">${prod.categoria}</span></td>
                        <td class="font-bold">${Utils.formatCurrency(prod.precio)}</td>
                        <td class="${isLow ? 'text-red-500 font-black' : 'text-gray-600 font-medium'}">${stock}</td>
                        <td class="text-gray-400 text-xs">${min}</td>
                        <td>
                            <span class="status-badge ${isLow ? 'status-mantenimiento' : 'status-disponible'}">
                                ${estado}
                            </span>
                        </td>
                        <td class="flex items-center gap-2">
                            <button onclick='Pages.openProductoModal(true, ${JSON.stringify(prod)})' class="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-50 text-gray-400 hover:text-amber-500 hover:bg-amber-50 transition-all">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button onclick="Pages.deleteProducto(${prod.id}, '${prod.nombre}')" class="w-8 h-8 flex items-center justify-center rounded-lg bg-gray-50 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `;
            });

            tableHtml += `</tbody></table>`;
            document.getElementById('productosTable').innerHTML = tableHtml;
        } catch (error) {
            console.error('Error:', error);
            document.getElementById('productosTable').innerHTML = '<div class="alert alert-danger">Error al cargar productos</div>';
        }
    },

    openProductoModal(isEdit = false, prod = null) {
        const modal = document.getElementById('modalContainer');
        modal.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-md shadow-2xl transform transition-all animate-in relative overflow-hidden">
                <div class="p-8 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h3 class="text-xl font-black text-gray-900">${isEdit ? 'Editar Producto' : 'Nuevo Producto'}</h3>
                        <p class="text-[10px] uppercase tracking-[0.2em] font-bold text-gray-400 mt-1">${isEdit ? 'Actualizar Inventario' : 'Ingresar al Inventario'}</p>
                    </div>
                    <button onclick="Pages.closeModal()" class="w-10 h-10 flex items-center justify-center rounded-2xl bg-gray-50 text-gray-400 hover:text-gray-900 transition-colors">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <form id="productForm" class="p-8 space-y-6">
                    <div>
                        <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Nombre del Producto</label>
                        <input type="text" name="nombre" value="${isEdit ? prod.nombre : ''}" placeholder="Ej: Coca Cola 500ml" required
                            class="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium">
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Categoría</label>
                            <select name="categoria" class="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium appearance-none cursor-pointer">
                                <option value="Bebidas" ${isEdit && prod.categoria === 'Bebidas' ? 'selected' : ''}>Bebidas</option>
                                <option value="Snacks" ${isEdit && prod.categoria === 'Snacks' ? 'selected' : ''}>Snacks</option>
                                <option value="Higiene" ${isEdit && prod.categoria === 'Higiene' ? 'selected' : ''}>Higiene</option>
                                <option value="Varios" ${isEdit && prod.categoria === 'Varios' ? 'selected' : ''}>Varios</option>
                                <option value="Otros" ${isEdit && prod.categoria === 'Otros' ? 'selected' : ''}>Otros</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Precio ($)</label>
                            <input type="text" name="precio" value="${isEdit ? prod.precio : ''}" placeholder="0" inputmode="decimal" required
                                class="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium text-center auto-format">
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Stock Actual</label>
                            <input type="text" name="stock" value="${isEdit ? prod.stock : '0'}" inputmode="numeric" required
                                class="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium text-center auto-format-qty">
                        </div>
                        <div>
                            <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Stock Mínimo</label>
                            <input type="text" name="stock_minimo" value="${isEdit ? prod.stock_minimo : '5'}" inputmode="numeric" required
                                class="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all font-medium text-center auto-format-qty">
                        </div>
                    </div>

                    <button type="submit" class="w-full py-5 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black shadow-xl shadow-gray-900/20 active:scale-95 transition-all flex items-center justify-center gap-3">
                        <i class="fas fa-check-circle"></i>
                        <span>${isEdit ? 'GUARDAR CAMBIOS' : 'REGISTRAR PRODUCTO'}</span>
                    </button>
                </form>
            </div>
        `;
        modal.classList.remove('hidden');
        Utils.applyAutoFormat(modal);

        // Form handler
        const form = document.getElementById('productForm');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const productData = Object.fromEntries(formData.entries());

            // UI feedback
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalBtn = submitBtn.innerHTML;
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> PROCESANDO...';

            try {
                const url = isEdit ? `${CONFIG.API_BASE_URL}productos/${prod.id}` : `${CONFIG.API_BASE_URL}productos`;
                const method = isEdit ? 'PUT' : 'POST';

                const response = await fetch(url, {
                    method: method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(productData)
                });

                const result = await response.json();
                if (result.success) {
                    UI.showAlert(isEdit ? 'Producto actualizado' : 'Producto registrado correctamente', 'success');
                    Pages.closeModal();
                    Pages.loadProductos();
                } else {
                    throw new Error(result.error || 'Error al procesar');
                }
            } catch (err) {
                UI.showAlert(err.message, 'danger');
                submitBtn.disabled = false;
                submitBtn.innerHTML = originalBtn;
            }
        });
    },

    async deleteProducto(id, nombre) {
        if (confirm(`¿Estás seguro de que deseas eliminar "${nombre}"? Esta acción no se puede deshacer.`)) {
            try {
                const response = await fetch(`${CONFIG.API_BASE_URL}productos/${id}`, {
                    method: 'DELETE'
                });
                const result = await response.json();
                if (result.success) {
                    UI.showAlert('Producto eliminado correctamente', 'success');
                    this.loadProductos();
                } else {
                    UI.showAlert(result.error || 'Error al eliminar', 'danger');
                }
            } catch (err) {
                UI.showAlert('Error de conexión', 'danger');
            }
        }
    },

    closeModal() {
        const modal = document.getElementById('modalContainer');
        modal.classList.add('hidden');
        modal.innerHTML = '';
    },

    async loadHabitaciones(filterState = null) {
        let html = `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h2 class="text-2xl font-black text-gray-900">Gestión de Habitaciones</h2>
                    <p class="text-gray-500 text-sm">Administra el inventario de dormitorios y suites.</p>
                </div>
                <div class="flex items-center gap-3">
                    <button onclick="Pages.loadDashboard()" class="flex items-center gap-2 px-6 py-2.5 bg-white border border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm">
                        <i class="fas fa-arrow-left"></i>
                        <span>Dashboard</span>
                    </button>
                    <button onclick="Pages.openNuevoHabitacionModal()" class="flex items-center gap-2 px-6 py-2.5 bg-gray-900 text-white rounded-xl font-bold hover:bg-black transition-all shadow-lg shadow-gray-900/10">
                        <i class="fas fa-plus"></i>
                        <span>Nueva Habitación</span>
                    </button>
                </div>
            </div>

            <div class="card">
                <div class="card-title text-gray-400 font-bold uppercase tracking-wider text-[10px] mb-4">
                    <i class="fas fa-filter mr-2"></i> Filtrar por Estado
                </div>
                
                <div style="margin-bottom: 2rem; display:flex; gap:10px; flex-wrap: wrap;">
                    <button class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${!filterState ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}" onclick="Pages.loadHabitaciones()">Todas</button>
                    <button class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${filterState === 'Disponible' ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}" onclick="Pages.loadHabitaciones('Disponible')">Disponibles</button>
                    <button class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${filterState === 'Ocupada' ? 'bg-amber-500 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}" onclick="Pages.loadHabitaciones('Ocupada')">Ocupadas</button>
                    <button class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${filterState === 'Mantenimiento' ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}" onclick="Pages.loadHabitaciones('Mantenimiento')">Mantenimiento</button>
                </div>

                <div class="table-container" id="habitacionesTable">
                    <div class="text-center mt-20"><div class="loading"></div></div>
                </div>
            </div>
        `;

        document.getElementById('pageContent').innerHTML = html;

        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}habitaciones`);
            const data = await response.json();
            let habitaciones = data.data || [];

            if (filterState) {
                habitaciones = habitaciones.filter(h => h.estado === filterState);
            }

            let tableHtml = `
                <table>
                    <thead>
                        <tr>
                            <th>Habitación</th>
                            <th>Tipo</th>
                            <th>Capacidad</th>
                            <th>Precio</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            if (habitaciones.length === 0) {
                tableHtml += `<tr><td colspan="5" class="text-center">No hay habitaciones ${filterState ? filterState.toLowerCase() + 's' : ''}</td></tr>`;
            } else {
                habitaciones.forEach(hab => {
                    tableHtml += `
                        <tr>
                            <td><strong class="text-gray-900">${hab.numero}</strong></td>
                            <td>${hab.tipo}</td>
                            <td><span class="px-2 py-1 bg-gray-50 rounded-lg text-xs text-gray-600 font-medium">${hab.capacidad} pers.</span></td>
                            <td class="font-bold text-gray-900">${Utils.formatCurrency(hab.precio)}</td>
                            <td><span class="status-badge status-${hab.estado.toLowerCase()}">${hab.estado}</span></td>
                            <td>
                                <div class="flex gap-2">
                                    <button onclick='Pages.openEditHabitacionModal(${JSON.stringify(hab)})' class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                                        <i class="fas fa-edit"></i>
                                    </button>
                                    <button onclick="Pages.deleteHabitacion(${hab.id}, '${hab.numero}')" class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `;
                });
            }

            tableHtml += `</tbody></table>`;
            document.getElementById('habitacionesTable').innerHTML = tableHtml;
        } catch (error) {
            console.error('Error:', error);
            document.getElementById('habitacionesTable').innerHTML = '<p class="text-danger">Error al cargar datos.</p>';
        }
    },

    openNuevoHabitacionModal() {
        this.openHabitacionModal();
    },

    openEditHabitacionModal(hab) {
        this.openHabitacionModal(hab);
    },

    openHabitacionModal(hab = null) {
        const modal = document.getElementById('modalContainer');
        const isEdit = !!hab;

        modal.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-md shadow-2xl transform transition-all animate-in overflow-hidden">
                <div class="p-8 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h3 class="text-xl font-black text-gray-900">${isEdit ? 'Editar Habitación' : 'Nueva Habitación'}</h3>
                        <p class="text-[10px] uppercase tracking-widest font-bold text-gray-400 mt-1">${isEdit ? 'ID: ' + hab.id : 'Ingresar al sistema'}</p>
                    </div>
                    <button onclick="Pages.closeModal()" class="w-10 h-10 flex items-center justify-center rounded-2xl bg-gray-50 text-gray-400 hover:text-gray-900 transition-colors">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <form id="habitacionFormModal" class="p-8 space-y-6">
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Número</label>
                            <input type="text" name="numero" value="${isEdit ? hab.numero : ''}" required class="quick-input" placeholder="Ej: 101">
                        </div>
                        <div>
                            <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Tipo</label>
                            <input type="text" name="tipo" value="${isEdit ? hab.tipo : ''}" required class="quick-input" placeholder="Ej: Suite">
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Precio ($)</label>
                            <input type="text" name="precio" inputmode="decimal" value="${isEdit ? hab.precio : ''}" required class="quick-input auto-format">
                        </div>
                        <div>
                            <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Capacidad</label>
                            <input type="text" name="capacidad" inputmode="numeric" value="${isEdit ? hab.capacidad : '2'}" required class="quick-input auto-format-qty">
                        </div>
                    </div>

                    <div>
                        <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3">Estado</label>
                        <select name="estado" class="quick-select">
                            <option value="Disponible" ${isEdit && hab.estado === 'Disponible' ? 'selected' : ''}>Disponible</option>
                            <option value="Ocupada" ${isEdit && hab.estado === 'Ocupada' ? 'selected' : ''}>Ocupada</option>
                            <option value="Mantenimiento" ${isEdit && hab.estado === 'Mantenimiento' ? 'selected' : ''}>Mantenimiento</option>
                        </select>
                    </div>

                    <button type="submit" class="btn-confirm">
                        <i class="fas fa-save"></i> ${isEdit ? 'GUARDAR CAMBIOS' : 'CREAR HABITACIÓN'}
                    </button>
                </form>
            </div>
        `;
        modal.classList.remove('hidden');
        Utils.applyAutoFormat(modal);

        const form = document.getElementById('habitacionFormModal');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());

            const url = isEdit ? `${CONFIG.API_BASE_URL}habitaciones/${hab.id}` : `${CONFIG.API_BASE_URL}habitaciones`;
            const method = isEdit ? 'PUT' : 'POST';

            try {
                const response = await fetch(url, {
                    method: method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                const result = await response.json();

                if (result.success) {
                    UI.showAlert(result.message, 'success');
                    this.closeModal();
                    this.loadHabitaciones();
                } else {
                    UI.showAlert(result.error || 'Error en la operación', 'danger');
                }
            } catch (err) {
                UI.showAlert('Error de conexión con el servidor', 'danger');
            }
        });
    },

    async deleteHabitacion(id, numero) {
        if (confirm(`¿Eliminar definitivamente la habitación ${numero}?`)) {
            try {
                const response = await fetch(`${CONFIG.API_BASE_URL}habitaciones/${id}`, {
                    method: 'DELETE'
                });
                const result = await response.json();
                if (result.success) {
                    UI.showAlert('Habitación eliminada', 'success');
                    this.loadHabitaciones();
                } else {
                    UI.showAlert('Error al eliminar', 'danger');
                }
            } catch (err) {
                UI.showAlert('Error de conexión', 'danger');
            }
        }
    },

    async loadUsuarios() {
        let html = `
            <div class="card">
                <div class="card-title"><i class="fas fa-user-plus"></i> Nuevo Usuario</div>
                <form id="usuarioForm">
                    <div class="form-group-inline">
                        <div>
                            <label>Nombre</label>
                            <input type="text" id="nombre_usuario" placeholder="Nombre completo" required>
                        </div>
                        <div>
                            <label>Email</label>
                            <input type="email" id="email_usuario" placeholder="usuario@hospedapro.com" required>
                        </div>
                    </div>
                    <div class="form-group-inline">
                        <div>
                            <label>Contraseña</label>
                            <input type="password" id="pass_usuario" placeholder="••••••••" required>
                        </div>
                        <div>
                            <label>Rol</label>
                            <select id="rol_usuario" required>
                                <option value="Recepcionista">Recepcionista</option>
                                <option value="Admin">Administrador</option>
                                <option value="Limpieza">Limpieza</option>
                            </select>
                        </div>
                    </div>
                    <div class="btn-group">
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-save"></i> Crear Usuario
                        </button>
                    </div>
                </form>
            </div>

            <div class="card">
                <div class="card-title"><i class="fas fa-users"></i> Administración de Usuarios</div>
                <div class="table-container" id="usuariosTable">
                    <div class="text-center mt-20"><div class="loading"></div></div>
                </div>
            </div>
        `;

        document.getElementById('pageContent').innerHTML = html;

        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}usuarios`);
            const data = await response.json();
            const usuarios = data.data || [];

            let tableHtml = `
                <table>
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Email</th>
                            <th>Rol</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            usuarios.forEach(user => {
                tableHtml += `
                    <tr>
                        <td class="font-semibold">${user.nombre}</td>
                        <td>${user.email}</td>
                        <td><span class="px-2 py-1 bg-gray-100 rounded text-xs">${user.rol}</span></td>
                        <td><span class="status-badge status-${user.estado === 'Activo' ? 'disponible' : 'mantenimiento'}">${user.estado}</span></td>
                        <td>
                            <div class="flex gap-2">
                                <button onclick='Pages.openEditUsuarioModal(${JSON.stringify(user)})' class="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button onclick="Pages.deleteUsuario(${user.id}, '${user.nombre}')" class="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `;
            });

            if (usuarios.length === 0) {
                tableHtml += '<tr><td colspan="5" class="text-center p-4 text-gray-400">No hay usuarios registrados</td></tr>';
            }

            tableHtml += `</tbody></table>`;
            document.getElementById('usuariosTable').innerHTML = tableHtml;

            // Handler para crear usuario
            const form = document.getElementById('usuarioForm');
            if (form) {
                form.addEventListener('submit', async (e) => {
                    e.preventDefault();

                    const userData = {
                        nombre: document.getElementById('nombre_usuario').value,
                        email: document.getElementById('email_usuario').value,
                        password: document.getElementById('pass_usuario').value,
                        rol: document.getElementById('rol_usuario').value
                    };

                    try {
                        const response = await fetch(`${CONFIG.API_BASE_URL}usuarios`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(userData)
                        });

                        const result = await response.json();

                        if (result.success) {
                            UI.showAlert('Usuario creado correctamente', 'success');
                            form.reset();
                            this.loadUsuarios();
                        } else {
                            UI.showAlert(result.error || 'Error al crear usuario', 'danger');
                        }
                    } catch (error) {
                        console.error('Error:', error);
                        UI.showAlert('Error de servidor o conexión', 'danger');
                    }
                });
            }
        } catch (error) {
            console.error('Error:', error);
            UI.showAlert('Error al cargar la lista de usuarios', 'danger');
        }
    },

    openEditUsuarioModal(user) {
        const modal = document.getElementById('modalContainer');
        modal.innerHTML = `
            <div class="bg-white rounded-3xl w-full max-w-md shadow-2xl transform transition-all animate-in overflow-hidden">
                <div class="p-8 border-b border-gray-100 flex justify-between items-center">
                    <div>
                        <h3 class="text-xl font-black text-gray-900">Editar Usuario</h3>
                        <p class="text-[10px] uppercase tracking-widest font-bold text-gray-400 mt-1">ID: ${user.id}</p>
                    </div>
                    <button onclick="Pages.closeModal()" class="w-10 h-10 flex items-center justify-center rounded-2xl bg-gray-50 text-gray-400 hover:text-gray-900">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                
                <form id="editUsuarioForm" class="p-8 space-y-5">
                    <input type="hidden" name="id" value="${user.id}">
                    <div>
                        <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Nombre Completo</label>
                        <input type="text" name="nombre" value="${user.nombre}" required class="quick-input">
                    </div>
                    <div>
                        <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Email</label>
                        <input type="email" name="email" value="${user.email}" required class="quick-input">
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Rol</label>
                            <select name="rol" class="quick-select">
                                <option value="Recepcionista" ${user.rol === 'Recepcionista' ? 'selected' : ''}>Recepcionista</option>
                                <option value="Admin" ${user.rol === 'Admin' || user.rol === 'Administrador' ? 'selected' : ''}>Administrador</option>
                                <option value="Limpieza" ${user.rol === 'Limpieza' ? 'selected' : ''}>Limpieza</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Estado</label>
                            <select name="estado" class="quick-select">
                                <option value="Activo" ${user.estado === 'Activo' ? 'selected' : ''}>Activo</option>
                                <option value="Inactivo" ${user.estado === 'Inactivo' ? 'selected' : ''}>Inactivo</option>
                            </select>
                        </div>
                    </div>
                    <div class="p-4 bg-amber-50 rounded-2xl border border-amber-100">
                        <label class="block text-[10px] font-black text-amber-600 uppercase tracking-widest mb-2">Cambiar Contraseña (Opcional)</label>
                        <input type="password" name="password" placeholder="Dejar en blanco para no cambiar" class="quick-input !mb-0 !bg-white">
                    </div>

                    <button type="submit" class="btn-confirm">
                        <i class="fas fa-save"></i> GUARDAR CAMBIOS
                    </button>
                </form>
            </div>
        `;
        modal.classList.remove('hidden');

        const form = document.getElementById('editUsuarioForm');
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(form);
            const updateData = Object.fromEntries(formData.entries());

            try {
                const response = await fetch(`${CONFIG.API_BASE_URL}usuarios/${user.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updateData)
                });
                const result = await response.json();

                if (result.success) {
                    UI.showAlert('Usuario actualizado con éxito', 'success');
                    this.closeModal();
                    this.loadUsuarios();
                } else {
                    UI.showAlert(result.error || 'Error al actualizar', 'danger');
                }
            } catch (err) {
                UI.showAlert('Error de conexión', 'danger');
            }
        });
    },

    async deleteUsuario(id, nombre) {
        if (confirm(`¿Estás seguro de que deseas eliminar al usuario "${nombre}"? Esta acción no se puede deshacer.`)) {
            try {
                const response = await fetch(`${CONFIG.API_BASE_URL}usuarios/${id}`, {
                    method: 'DELETE'
                });
                const result = await response.json();

                if (result.success) {
                    UI.showAlert('Usuario eliminado correctamente', 'success');
                    this.loadUsuarios();
                } else {
                    UI.showAlert(result.error || 'Error al eliminar', 'danger');
                }
            } catch (err) {
                UI.showAlert('Error de conexión', 'danger');
            }
        }
    },

    async loadAlquileres() {
        let html = `
            <div class="card">
                <div class="card-title"><i class="fas fa-history"></i> Movimientos Diarios</div>
                <div class="table-container" id="alquileresTable">
                    <div class="text-center mt-20"><div class="loading"></div></div>
                </div>
            </div>
        `;

        document.getElementById('pageContent').innerHTML = html;

        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}alquileres`);
            const data = await response.json();
            const alquileres = data.data || [];

            let tableHtml = `
                <table>
                    <thead>
                        <tr>
                            <th>Cliente</th>
                            <th>Habitación</th>
                            <th>Check-in</th>
                            <th>Check-out</th>
                            <th>Estado</th>
                            <th>Monto</th>
                        </tr>
                    </thead>
                    <tbody>
            `;

            alquileres.forEach(alquiler => {
                tableHtml += `
                    <tr>
                        <td>${alquiler.cliente}</td>
                        <td>${alquiler.numero}</td>
                        <td>${Utils.formatDate(alquiler.fecha_entrada)}</td>
                        <td>${Utils.formatDate(alquiler.fecha_salida)}</td>
                        <td><span class="status-badge status-${alquiler.estado.toLowerCase()}">${alquiler.estado}</span></td>
                        <td>${Utils.formatCurrency(alquiler.monto)}</td>
                    </tr>
                `;
            });

            tableHtml += `</tbody></table>`;
            document.getElementById('alquileresTable').innerHTML = tableHtml;
        } catch (error) {
            console.error('Error:', error);
        }
    },

    async loadReportes() {
        // Fechas por defecto: inicio de mes hasta hoy
        const hoy = new Date();
        const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

        // Formato para input date: YYYY-MM-DD
        const formatDateInput = (date) => date.toISOString().split('T')[0];

        let html = `
            <div class="card">
                <div class="card-title"><i class="fas fa-filter"></i> Filtros de Reporte</div>
                <div class="form-group-inline" style="align-items: flex-end;">
                    <div>
                        <label>Fecha Inicio</label>
                        <input type="date" id="fecha_inicio" value="${formatDateInput(inicioMes)}">
                    </div>
                    <div>
                        <label>Fecha Fin</label>
                        <input type="date" id="fecha_fin" value="${formatDateInput(hoy)}">
                    </div>
                    <div>
                        <button class="btn btn-primary" id="btnFiltrar">
                            <i class="fas fa-search"></i> Generar Reporte
                        </button>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-title"><i class="fas fa-chart-bar"></i> Resumen General</div>
                 <div id="resumenContent" class="grid">
                    <!-- Se llena dinámicamente -->
                </div>
            </div>

            <div class="card">
                <div class="card-title"><i class="fas fa-shopping-cart"></i> Reporte de Ventas</div>
                <div class="table-container" id="ventasReporte">
                    <div class="text-center mt-20"><p>Selecciona fechas y filtra para ver datos.</p></div>
                </div>
            </div>

            <div class="card">
                <div class="card-title"><i class="fas fa-calendar-check"></i> Reporte de Reservas</div>
                <div class="table-container" id="reservasReporte">
                    <div class="text-center mt-20"><p>Selecciona fechas y filtra para ver datos.</p></div>
                </div>
            </div>
        `;

        document.getElementById('pageContent').innerHTML = html;

        // Cargar resumen inicial
        this.loadResumenGeneral();

        // Cargar datos iniciales con fechas por defecto
        this.filtrarReportes();

        // Event listener para botón filtrar con chequeo de seguridad
        const btnFiltrar = document.getElementById('btnFiltrar');
        if (btnFiltrar) {
            btnFiltrar.onclick = () => this.filtrarReportes();
        } else {
            console.warn('Botón de filtrar no encontrado');
        }
    },

    async loadResumenGeneral() {
        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}reportes?type=general`);
            const data = await response.json();
            const reportes = data.data || [];

            const container = document.getElementById('resumenContent');
            if (!container) return; // Chequeo de seguridad

            let reporteHtml = ``;
            reportes.forEach(reporte => {
                reporteHtml += `
                    <div class="stat-box">
                        <h3>${reporte.titulo}</h3>
                        <div class="value">${reporte.valor}</div>
                    </div>
                `;
            });
            container.innerHTML = reporteHtml;
        } catch (error) {
            console.error('Error cargando resumen:', error);
        }
    },

    async filtrarReportes() {
        const inicioEl = document.getElementById('fecha_inicio');
        const finEl = document.getElementById('fecha_fin');

        if (!inicioEl || !finEl) return;

        const inicio = inicioEl.value;
        const fin = finEl.value;

        // Mostrar loading localmente en las tablas, no borrar toda la página
        const loadingHtml = '<div class="text-center mt-20"><div class="loading"></div><p>Filtrando...</p></div>';

        const ventasContainer = document.getElementById('ventasReporte');
        const reservasContainer = document.getElementById('reservasReporte');

        if (ventasContainer) ventasContainer.innerHTML = loadingHtml;
        if (reservasContainer) reservasContainer.innerHTML = loadingHtml;

        try {
            // CORRECCIÓN: Usar ?type=... no &type=... si es el primer parametro, pero como ya habia ?endpoint=... en config...
            // Config.API_BASE_URL es 'api.php?endpoint='
            // Entonces fetch será 'api.php?endpoint=reportes&type=...'

            // 1. Cargar Ventas Filtradas
            const ventasResp = await fetch(`${CONFIG.API_BASE_URL}reportes&type=ventas_filtradas&fecha_inicio=${inicio}&fecha_fin=${fin}`);
            const ventasData = await ventasResp.json();
            this.renderVentasReporte(ventasData.data || []);

            // 2. Cargar Reservas Filtradas
            const reservasResp = await fetch(`${CONFIG.API_BASE_URL}reportes&type=reservas_filtradas&fecha_inicio=${inicio}&fecha_fin=${fin}`);
            const reservasData = await reservasResp.json();
            this.renderReservasReporte(reservasData.data || []);

        } catch (error) {
            console.error('Error al filtrar:', error);
            // Si falla, restaurar mensaje o vacío
            if (ventasContainer) ventasContainer.innerHTML = '<p class="text-danger">Error al cargar datos.</p>';
            if (reservasContainer) reservasContainer.innerHTML = '<p class="text-danger">Error al cargar datos.</p>';
            UI.showAlert('Error al generar reportes', 'danger');
        }
    },

    renderVentasReporte(ventas) {
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Producto</th>
                        <th>Cliente</th>
                        <th>Cant.</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
        `;

        let totalPeriodo = 0;

        ventas.forEach(v => {
            totalPeriodo += parseFloat(v.total);
            html += `
                <tr>
                    <td>${Utils.formatDate(v.fecha_venta)}</td>
                    <td>${v.producto}</td>
                    <td>${v.cliente}</td>
                    <td>${v.cantidad}</td>
                    <td>${Utils.formatCurrency(v.total)}</td>
                </tr>
            `;
        });

        if (ventas.length === 0) {
            html += `<tr><td colspan="5" class="text-center">No hay ventas en este periodo</td></tr>`;
        }

        html += `
                </tbody>
                <tfoot>
                    <tr>
                        <th colspan="4" class="text-right">Total Ventas:</th>
                        <th>${Utils.formatCurrency(totalPeriodo)}</th>
                    </tr>
                </tfoot>
            </table>
        `;
        document.getElementById('ventasReporte').innerHTML = html;
    },

    renderReservasReporte(reservas) {
        let html = `
            <table>
                <thead>
                    <tr>
                        <th>Entrada</th>
                        <th>Salida</th>
                        <th>Cliente</th>
                        <th>Habitación</th>
                        <th>Estado</th>
                        <th>Monto</th>
                    </tr>
                </thead>
                <tbody>
        `;

        let totalPeriodo = 0;

        reservas.forEach(r => {
            totalPeriodo += parseFloat(r.monto);
            html += `
                <tr>
                    <td>${Utils.formatDate(r.fecha_entrada)}</td>
                    <td>${Utils.formatDate(r.fecha_salida)}</td>
                    <td>${r.cliente}</td>
                    <td>${r.habitacion}</td>
                    <td><span class="status-badge status-${r.estado.toLowerCase()}">${r.estado}</span></td>
                    <td>${Utils.formatCurrency(r.monto)}</td>
                </tr>
            `;
        });

        if (reservas.length === 0) {
            html += `<tr><td colspan="6" class="text-center">No hay reservas en este periodo</td></tr>`;
        }

        html += `
                </tbody>
                <tfoot>
                    <tr>
                        <th colspan="5" class="text-right">Total Reservas:</th>
                        <th>${Utils.formatCurrency(totalPeriodo)}</th>
                    </tr>
                </tfoot>
            </table>
        `;
        document.getElementById('reservasReporte').innerHTML = html;
    }
};

// Manejar cambios de hash
window.addEventListener('hashchange', function () {
    if (Auth.getCurrentUser()) {
        Pages.loadPage();
    }
});

console.log('✅ pages.js cargado correctamente');