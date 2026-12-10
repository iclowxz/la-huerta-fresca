/**
 * js/api.js
 * ------------------------------------------------------------------
 * Módulo compartido del cliente:
 *  - guarda/recupera el token JWT (localStorage)
 *  - centraliza las llamadas fetch a la API (intercambio JSON)
 *  - helpers de sesión y del carrito
 * Ningún HTML se genera aquí: solo comunicación con el backend.
 * ------------------------------------------------------------------
 */

const API = {
  base: '/api',

  // Wrapper de fetch: agrega headers JSON y token si existe sesión.
  async pedir(ruta, opciones = {}) {
    const headers = { 'Content-Type': 'application/json' };
    const token = localStorage.getItem('token');
    if (token) headers.Authorization = 'Bearer ' + token;
    const resp = await fetch(this.base + ruta, { ...opciones, headers });
    const cuerpo = await resp.json().catch(() => ({}));
    return { ok: resp.ok, ...cuerpo };
  },

  // ---- Session helpers ----
  sesion() { return JSON.parse(localStorage.getItem('usuario') || 'null'); },
  esAdmin() { const u = this.sesion(); return u && u.rol === 'admin'; },
  guardarSesion(data) {
    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));
  },
  cerrarSesion() { localStorage.removeItem('token'); localStorage.removeItem('usuario'); },
};

// ---- Carrito en localStorage: [{producto, nombre, precio, cantidad, imagen, stock}] ----
const Carrito = {
  leer() { return JSON.parse(localStorage.getItem('carrito') || '[]'); },
  guardar(items) {
    localStorage.setItem('carrito', JSON.stringify(items));
    Carrito.pintarBadge();
  },
  contar() { return this.leer().reduce((s, i) => s + i.cantidad, 0); },

  agregar(producto, cantidad = 1) {
    const items = this.leer();
    const existe = items.find(i => i.producto === producto._id);
    if (existe) existe.cantidad += cantidad;
    else items.push({
      producto: producto._id, nombre: producto.nombre,
      precio: producto.precio, cantidad,
      imagen: producto.imagen, stock: producto.stock,
    });
    this.guardar(items);
  },

  cambiarCantidad(id, delta) {
    let items = this.leer();
    const item = items.find(i => i.producto === id);
    if (!item) return;
    item.cantidad += delta;
    if (item.cantidad < 1) items = items.filter(i => i.producto !== id);
    else if (item.stock && item.cantidad > item.stock) item.cantidad = item.stock;
    this.guardar(items);
  },

  quitar(id) { this.guardar(this.leer().filter(i => i.producto !== id)); },
  vaciar() { this.guardar([]); },

  pintarBadge() {
    const badge = document.getElementById('badge-carrito');
    if (badge) badge.textContent = Carrito.contar();
  },
};

// ---- Formato compartido ----
function formatearDinero(valor) {
  return '$ ' + Number(valor).toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function formatearFecha(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('es-CO', { year: 'numeric', month: 'short', day: 'numeric' });
}

// ---- Ajustes comunes de la barra de navegación ----
function prepararNav() {
  Carrito.pintarBadge();
  const enlace = document.getElementById('enlace-login');
  const sesion = API.sesion();
  if (enlace && sesion) {
    enlace.textContent = 'Hola, ' + sesion.nombre.split(' ')[0];
    enlace.href = API.esAdmin() ? '/admin' : '/mis-pedidos';
    // Vistas públicas: si hay sesión, agregar botón "Salir" junto al menú
    // (las páginas del panel admin ya traen el suyo en el HTML).
    if (!document.body.classList.contains('modo-admin') &&
        !document.getElementById('btn-salir-cliente')) {
      const nav = enlace.closest('nav');
      if (nav) {
        const btn = document.createElement('button');
        btn.id = 'btn-salir-cliente';
        btn.type = 'button';
        btn.className = 'btn-secundario btn-chico';
        btn.textContent = 'Salir';
        btn.addEventListener('click', () => { API.cerrarSesion(); location.href = '/'; });
        nav.appendChild(btn);
      }
    }
  }
  const btnSalir = document.getElementById('btn-salir');
  if (btnSalir) {
    btnSalir.addEventListener('click', () => { API.cerrarSesion(); location.href = '/'; });
    if (!API.esAdmin()) location.href = '/login'; // guard: solo admins
  }
}
