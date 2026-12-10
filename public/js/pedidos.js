/**
 * js/pedidos.js — historial "Mis pedidos" del cliente autenticado.
 */
document.addEventListener('DOMContentLoaded', async () => {
  prepararNav();

  const lista = document.getElementById('lista-pedidos');
  const sinSesion = document.getElementById('sin-sesion');

  if (!API.sesion()) {
    sinSesion.hidden = false;
    return;
  }

  const r = await API.pedir('/pedidos/mios');
  if (!r.ok) { sinSesion.hidden = false; return; }

  if (r.data.length === 0) {
    lista.innerHTML = '<p class="aviso">Todavía no tienes pedidos. <a href="/">Ir al catálogo</a></p>';
    return;
  }

  r.data.forEach(p => {
    const articulo = document.createElement('article');
    articulo.className = 'pedido';

    const encabezado = document.createElement('h2');
    encabezado.style.fontSize = '1.05rem';
    encabezado.textContent = 'Pedido del ' + formatearFecha(p.createdAt);

    const estado = document.createElement('p');
    const pill = document.createElement('span');
    pill.className = 'estado-pill ' + p.estado;
    pill.textContent = p.estado.toUpperCase();
    estado.appendChild(pill);

    const listaItems = document.createElement('ul');
    p.items.forEach(i => {
      const li = document.createElement('li');
      li.textContent = i.cantidad + ' × ' + i.nombre + ' — ' + formatearDinero(i.subtotal);
      listaItems.appendChild(li);
    });

    const totalP = document.createElement('p');
    totalP.innerHTML = '<strong>Total: ' + formatearDinero(p.total) + '</strong> · Entrega: ' + formatearFecha(p.fechaEntrega);

    articulo.append(encabezado, estado, listaItems, totalP);
    lista.appendChild(articulo);
  });
});
