/**
 * js/login.js — inicio de sesión.
 * Envía credenciales en JSON y guarda el token JWT que devuelve la API.
 */
document.addEventListener('DOMContentLoaded', () => {
  prepararNav();

  document.getElementById('form-login').addEventListener('submit', async e => {
    e.preventDefault();
    const mensaje = document.getElementById('mensaje-login');
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const r = await API.pedir('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (r.ok) {
      API.guardarSesion(r.data);
      mensaje.className = 'exito';
      mensaje.textContent = '✓ Bienvenido. Redirigiendo…';
      setTimeout(() => location.href = r.data.usuario.rol === 'admin' ? '/admin' : '/', 700);
    } else {
      mensaje.className = 'fallo';
      mensaje.textContent = r.mensaje || 'Credenciales incorrectas';
    }
  });
});
