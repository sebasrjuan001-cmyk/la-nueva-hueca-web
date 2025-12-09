// public/admin/js/auth.js
// Lógica de Login dedicada

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const errorMsg = document.getElementById('error-message');
    const loginBtn = document.getElementById('loginBtn');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault(); // Evitar recarga de página

            // Limpiar errores previos
            errorMsg.style.display = 'none';
            errorMsg.textContent = '';

            // Feedback visual
            const originalBtnText = loginBtn.textContent;
            loginBtn.textContent = 'Cargando...';
            loginBtn.disabled = true;

            // Capturar datos
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            try {
                // Petición al Backend
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username, password })
                });

                const data = await response.json();

                if (response.ok && data.token) {
                    // LOGIN EXITOSO
                    console.log('Login exitoso');

                    // 1. Guardar token en localStorage
                    localStorage.setItem('token', data.token);

                    // 2. Redirigir
                    window.location.href = data.redirectUrl || '/admin/index.html';
                } else {
                    // ERROR EN CREDENCIALES
                    throw new Error(data.message || 'Error desconocido');
                }

            } catch (error) {
                console.error(error);
                errorMsg.textContent = error.message;
                errorMsg.style.display = 'block';
            } finally {
                // Restaurar botón
                loginBtn.textContent = originalBtnText;
                loginBtn.disabled = false;
            }
        });
    }
});
