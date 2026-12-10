/**
 * js/admin/dashboard.js — métricas del panel administrativo.
 */
document.addEventListener('DOMContentLoaded', async () => {
  prepararNav();
  const saludo = document.getElementById('saludo-admin');
  const sesion = API.sesion();
  if (sesion) saludo.textContent = 'Sesión: ' + sesion.nombre + ' (admin)';

  const r = await API.pedir('/admin/dashboard');
  if (!r.ok) { location.href = '/login'; return; }
  const d = r.data;

  document.getElementById('m-activos').textContent = d.productos.activos;
  document.getElementById('m-alertas').textContent = d.productos.sinStock + d.productos.bajoStock;
  document.getElementById('m-pedidos').textContent = d.pedidos.total;
  document.getElementById('m-ventas').textContent = formatearDinero(d.pedidos.ventasTotales);
  document.getElementById('m-clientes').textContent = d.clientes;
  document.getElementById('m-inventario').textContent = formatearDinero(d.productos.valorInventario);

  // Tabla por categorías.
  const catBody = document.getElementById('tabla-categorias');
  d.productos.porCategoria.forEach(c => {
    const tr = document.createElement('tr');
    ['_id', 'cantidad', 'stock'].forEach(k => {
      const td = document.createElement('td');
      td.textContent = k === '_id' ? c._id : c[k];
      tr.appendChild(td);
    });
    catBody.appendChild(tr);
  });

  // Últimos pedidos.
  const recBody = document.getElementById('tabla-recientes');
  d.pedidos.recientes.forEach(p => {
    const tr = document.createElement('tr');
    [formatearFecha(p.createdAt),
     p.usuario ? p.usuario.nombre : '—',
     formatearDinero(p.total),
     p.estado].forEach(v => {
      const td = document.createElement('td');
      td.textContent = v;
      tr.appendChild(td);
    });
    recBody.appendChild(tr);
  });
});
