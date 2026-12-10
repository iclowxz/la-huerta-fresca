/**
 * js/registro.js — creación de cuenta de cliente.
 */
document.addEventListener('DOMContentLoaded', () => {
  prepararNav();

  document.getElementById('form-registro').addEventListener('submit', async e => {
    e.preventDefault();
    const mensaje = document.getElementById('mensaje-registro');
    const nombre = document.getElementById('nombre').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const r = await API.pedir('/auth/registro', {
      method: 'POST',
      body: JSON.stringify({ nombre, email, password }),
    });

    if (r.ok) {
      mensaje.className = 'exito';
      mensaje.textContent = '✓ Cuenta creada. Ahora inicia sesión.';
      setTimeout(() => location.href = '/login', 900);
    } else {
      mensaje.className = 'fallo';
      mensaje.textContent = r.mensaje || 'No se pudo registrar';
    }
  });
});
