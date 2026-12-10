/**
 * js/detalle.js — vista individual de producto.
 * Lee el id desde la URL (/producto/:id) y consulta la API.
 */
document.addEventListener('DOMContentLoaded', async () => {
  prepararNav();

  const id = location.pathname.split('/').pop();
  const cont = document.getElementById('detalle-producto');
  const r = await API.pedir('/productos/' + id);

  if (!r.ok) {
    cont.innerHTML = '<p class="aviso">Producto no encontrado.</p>';
    return;
  }
  const p = r.data;
  document.title = p.nombre + ' | La Huerta Fresca';

  const img = document.createElement('img');
  img.src = p.imagen || '/img/productos/generico.svg';
  img.alt = 'Imagen de ' + p.nombre;

  const info = document.createElement('div');
  const etiqueta = document.createElement('p');
  etiqueta.className = 'categoria-etiqueta';
  etiqueta.textContent = p.categoria;

  const titulo = document.createElement('h2');
  titulo.textContent = p.nombre;

  const precio = document.createElement('p');
  precio.className = 'precio';
  precio.textContent = formatearDinero(p.precio);

  const desc = document.createElement('p');
  desc.textContent = p.descripcion;

  // <dl> semántica para las especificaciones del producto.
  const dl = document.createElement('dl');
  const datos = [
    ['Stock disponible', p.stock + ' unidades'],
    ['Fecha de caducidad', formatearFecha(p.fechaCaducidad)],
    ['Estado', p.stock > 0 ? 'Disponible' : 'Agotado'],
  ];
  datos.forEach(([rotulo, valor]) => {
    const dt = document.createElement('dt'); dt.textContent = rotulo;
    const dd = document.createElement('dd'); dd.textContent = valor;
    dl.append(dt, dd);
  });

  const cantidad = document.createElement('div');
  cantidad.className = 'campo-cantidad';
  cantidad.innerHTML =
    '<label for="cantidad">Cantidad</label>' +
    '<input type="number" id="cantidad" value="1" min="1" max="' + p.stock + '">';

  const boton = document.createElement('button');
  boton.className = 'btn-principal';
  boton.textContent = 'Agregar al carrito';
  boton.disabled = p.stock === 0;
  boton.addEventListener('click', () => {
    const cant = Math.min(parseInt(document.getElementById('cantidad').value, 10) || 1, p.stock);
    Carrito.agregar(p, cant);
    location.href = '/carrito';
  });

  info.append(etiqueta, titulo, precio, desc, dl, cantidad, boton);
  cont.append(img, info);
});
