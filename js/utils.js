// js/utils.js - Utilidades y funciones de formateo

const Utils = {
    // ✅ FORMATEAR A MONEDA USD CON SÍMBOLO $ - FUNCIONA CORRECTAMENTE
    formatCurrency(amount) {
        if (typeof amount !== 'number') {
            amount = parseFloat(amount) || 0;
        }
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amount);
    },

    // Parsear cantidad desde string a número
    parseAmount(value) {
        if (typeof value === 'number') return value;
        return parseFloat(value.replace(/[^\d.-]/g, '')) || 0;
    },

    // Calcular total precio * cantidad
    calculateTotal(price, quantity) {
        const p = parseFloat(price) || 0;
        const q = parseFloat(quantity) || 0;
        return p * q;
    },

    // Formatear fecha
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-EC', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    // Validar email
    isValidEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // ✅ FORMATEO AUTOMÁTICO DE INPUTS (3 -> 3,00)
    setupAutoFormat(input) {
        if (!input) return;

        input.addEventListener('blur', (e) => {
            let val = e.target.value.replace(',', '.').trim();
            if (val === '') return;

            let num = parseFloat(val);
            if (isNaN(num)) return;

            // Formatear a 2 decimales y usar coma
            e.target.value = num.toLocaleString('es-ES', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        });

        // Al ganar foco, cambiar coma a punto para que sea editable fácilmente
        input.addEventListener('focus', (e) => {
            // Eliminar separadores de miles (puntos) y cambiar coma decimal por punto
            let val = e.target.value.replace(/\./g, '').replace(',', '.');
            if (val !== '' && !isNaN(parseFloat(val))) {
                e.target.value = val;
            }
            // Seleccionar todo el texto para facilitar edición rápida
            setTimeout(() => e.target.select(), 10);
        });
    },

    // ✅ FORMATEO DE CANTIDADES (3 -> 3)
    setupAutoFormatQty(input) {
        if (!input) return;
        input.addEventListener('blur', (e) => {
            let val = parseInt(e.target.value.replace(/\D/g, '')) || 0;
            e.target.value = val;
        });
        input.addEventListener('focus', (e) => {
            setTimeout(() => e.target.select(), 10);
        });
    },

    // Aplicar a todos los campos marcados en un contenedor
    applyAutoFormat(container = document) {
        const currencyInputs = container.querySelectorAll('.auto-format');
        currencyInputs.forEach(input => this.setupAutoFormat(input));

        const qtyInputs = container.querySelectorAll('.auto-format-qty');
        qtyInputs.forEach(input => this.setupAutoFormatQty(input));
    }
};