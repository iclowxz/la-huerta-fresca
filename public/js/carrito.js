/**
 * js/carrito.js — carrito de compras + simulacro de checkout.
 * El carrito vive en localStorage (lado cliente) y al confirmar se
 * envía TODO en JSON al endpoint POST /api/pedidos.
 */
document.addEventListener('DOMContentLoaded', () => {
  prepararNav();

  const filas = document.getElementById('filas-carrito');
  const totalTd = document.getElementById('total-carrito');
  const vacio = document.getElementById('carrito-vacio');
  const tbody = filas.closest('tbody');
  const tabla = document.querySelector('.tabla-carrito');

  function pintar() {
    const items = Carrito.leer();
    tabla.hidden = items.length === 0;
    vacio.hidden = items.length > 0;
    filas.innerHTML = '';

    let total = 0;
    items.forEach(item => {
      const tr = document.createElement('tr');

      const tdProd = document.createElement('td');
      const filaProd = document.createElement('span');
      filaProd.className = 'fila-producto';
      const img = document.createElement('img');
      img.src = item.imagen || '/img/productos/generico.svg';
      img.alt = '';
      const nombre = document.createElement('span');
      nombre.textContent = item.nombre;
      filaProd.append(img, nombre);
      tdProd.appendChild(filaProd);

      const tdPrecio = document.createElement('td');
      tdPrecio.textContent = formatearDinero(item.precio);

      const tdCant = document.createElement('td');
      const controles = document.createElement('span');
      controles.className = 'controles-cant';
      controles.innerHTML =
        '<button type="button" data-accion="menos" data-id="' + item.producto + '" aria-label="Quitar una unidad">−</button>' +
        '<output>' + item.cantidad + '</output>' +
        '<button type="button" data-accion="mas" data-id="' + item.producto + '" aria-label="Agregar una unidad">+</button>';
      tdCant.appendChild(controles);

      const subtotal = item.precio * item.cantidad;
      total += subtotal;
      const tdSub = document.createElement('td');
      tdSub.textContent = formatearDinero(subtotal);

      const tdAcc = document.createElement('td');
      const borrar = document.createElement('button');
      borrar.className = 'btn-chico borrar';
      borrar.type = 'button';
      borrar.textContent = 'Quitar';
      borrar.dataset.id = item.producto;
      tdAcc.appendChild(borrar);

      tr.append(tdProd, tdPrecio, tdCant, tdSub, tdAcc);
      filas.appendChild(tr);
    });
    totalTd.textContent = formatearDinero(total);
  }

  // Delegación de eventos: +/-/quitar.
  filas.addEventListener('click', e => {
    const boton = e.target.closest('button');
    if (!boton) return;
    if (boton.dataset.accion === 'mas') Carrito.cambiarCantidad(boton.dataset.id, +1);
    if (boton.dataset.accion === 'menos') Carrito.cambiarCantidad(boton.dataset.id, -1);
    if (boton.classList.contains('borrar')) Carrito.quitar(boton.dataset.id);
    pintar();
  });

  // ---- Checkout: enviar carrito como JSON ----
  document.getElementById('form-checkout').addEventListener('submit', async e => {
    e.preventDefault();
    const mensaje = document.getElementById('mensaje-checkout');

    if (!API.sesion()) {
      mensaje.className = 'fallo';
      mensaje.textContent = 'Debes iniciar sesión antes de confirmar el pedido.';
      return;
    }
    const items = Carrito.leer().map(i => ({ producto: i.producto, cantidad: i.cantidad }));
    if (items.length === 0) return;

    const fechaEntrega = document.getElementById('fecha-entrega').value;
    const r = await API.pedir('/pedidos', {
      method: 'POST',
      body: JSON.stringify({ items, fechaEntrega }),
    });

    if (r.ok) {
      Carrito.vaciar();
      mensaje.className = 'exito';
      mensaje.textContent = '✓ Pedido confirmado. ¡Gracias por tu compra!';
      setTimeout(() => location.href = '/mis-pedidos', 1200);
    } else {
      mensaje.className = 'fallo';
      mensaje.textContent = r.mensaje || 'No se pudo confirmar el pedido.';
    }
  });

  // Fecha mínima de entrega: mañana.
  const fechaInput = document.getElementById('fecha-entrega');
  const mañana = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  fechaInput.min = mañana;
  fechaInput.value = mañana;

  pintar();
});
