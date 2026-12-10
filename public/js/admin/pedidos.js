/**
 * js/admin/pedidos.js — gestión de pedidos y cambio de estado.
 */
document.addEventListener('DOMContentLoaded', async () => {
  prepararNav();

  const body = document.getElementById('tabla-pedidos');
  const r = await API.pedir('/admin/pedidos');
  if (!r.ok) { location.href = '/login'; return; }

  const ESTADOS = ['pendiente', 'confirmado', 'enviado', 'entregado', 'cancelado'];

  (r.data || []).forEach(p => {
    const tr = document.createElement('tr');

    const tdFecha = document.createElement('td');
    tdFecha.textContent = formatearFecha(p.createdAt);

    const tdCliente = document.createElement('td');
    tdCliente.textContent = p.usuario ? p.usuario.nombre : '—';

    const tdItems = document.createElement('td');
    tdItems.textContent = p.items.reduce((s, i) => s + i.cantidad, 0) + ' uds';

    const tdTotal = document.createElement('td');
    tdTotal.textContent = formatearDinero(p.total);

    const tdEstado = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = 'estado-pill ' + p.estado;
    pill.textContent = p.estado;
    tdEstado.appendChild(pill);

    const tdCambio = document.createElement('td');
    const select = document.createElement('select');
    select.className = 'estado-select';
    ESTADOS.forEach(est => {
      const opcion = document.createElement('option');
      opcion.value = est;
      opcion.textContent = est;
      if (est === p.estado) opcion.selected = true;
      select.appendChild(opcion);
    });
    select.addEventListener('change', async () => {
      const r2 = await API.pedir('/admin/pedidos/' + p._id + '/estado', {
        method: 'PUT',
        body: JSON.stringify({ estado: select.value }),
      });
      if (r2.ok) { pill.className = 'estado-pill ' + select.value; pill.textContent = select.value; }
    });
    tdCambio.appendChild(select);

    tr.append(tdFecha, tdCliente, tdItems, tdTotal, tdEstado, tdCambio);
    body.appendChild(tr);
  });
});
