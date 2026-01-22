// js/app.js - Controlador principal de la aplicación

const App = {
    async init() {
        console.log('🚀 Iniciando aplicación HospedaPro...');
        
        const user = Auth.getCurrentUser();
        console.log('Usuario actual:', user);
        
        if (!user) {
            console.error('❌ No hay usuario autenticado');
            return;
        }

        try {
            // Renderizar sidebar
            console.log('📋 Renderizando sidebar...');
            UI.renderSidebar();
            
            // Cargar página inicial
            console.log('📄 Cargando página inicial...');
            await Pages.loadPage();
            
            console.log('✅ Aplicación iniciada correctamente');
        } catch (error) {
            console.error('❌ Error al iniciar aplicación:', error);
        }
    }
};

// NO inicializar automáticamente aquí, ya se hace en index.html
console.log('✅ app.js cargado correctamente');