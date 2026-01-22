// js/auth.js - AUTENTICACIÓN CORREGIDA

const Auth = {
    user: null,

    // Login optimizado con campos corregidos
    async login(email, password) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s máximo

        try {
            console.log('🔐 Iniciando login...');
            console.log('Email:', email);

            // ✅ CORRECCIÓN: Usar "password" no "contraseña"
            const requestData = {
                email: email,
                password: password  // ← CAMBIO IMPORTANTE
            };

            console.log('📤 Datos enviados:', requestData);

            const response = await fetch(`${CONFIG.API_BASE_URL}login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData),
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            console.log('📥 Respuesta recibida:', response.status);

            const responseText = await response.text();
            console.log('📄 Respuesta texto:', responseText);

            let data;
            try {
                data = JSON.parse(responseText);
            } catch (e) {
                console.error('❌ Error parseando JSON:', e);
                throw new Error('Respuesta inválida del servidor');
            }

            console.log('📦 Datos parseados:', data);

            if (data.success && data.usuario) {
                this.user = data.usuario;

                // Guardar en localStorage
                localStorage.setItem('user', JSON.stringify(this.user));
                localStorage.setItem('loginTime', Date.now());

                console.log('✅ Login exitoso:', this.user);
                return true;
            }

            console.log('❌ Login fallido:', data.error);
            return false;
        } catch (error) {
            clearTimeout(timeoutId);

            if (error.name === 'AbortError') {
                console.error('⏱️ Timeout: El servidor no responde');
                throw new Error('Timeout: El servidor no responde');
            }

            console.error('❌ Error en login:', error);
            throw error;
        }
    },

    logout() {
        console.log('👋 Cerrando sesión...');
        this.user = null;
        localStorage.removeItem('user');
        localStorage.removeItem('loginTime');
    },

    getCurrentUser() {
        if (!this.user) {
            const stored = localStorage.getItem('user');
            if (stored) {
                try {
                    this.user = JSON.parse(stored);

                    // Auto-logout después de 8 horas
                    const loginTime = parseInt(localStorage.getItem('loginTime') || '0');
                    const now = Date.now();
                    if (now - loginTime > 8 * 60 * 60 * 1000) {
                        console.log('⏰ Sesión expirada');
                        this.logout();
                        return null;
                    }
                } catch (e) {
                    console.error('❌ Error recuperando usuario:', e);
                    this.user = null;
                }
            }
        }
        return this.user;
    },

    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }
};

console.log('✅ auth.js cargado correctamente');