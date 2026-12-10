/**
 * js/admin/productos.js — CRUD completo del inventario.
 * Alta (POST), edición (PUT), borrado (DELETE) y alertas de stock.
 */
document.addEventListener('DOMContentLoaded', () => {
  prepararNav();

  const form = document.getElementById('form-producto');
  const tablaBody = document.getElementById('tabla-productos');
  const listaAlertas = document.getElementById('lista-alertas');
  const mensajeForm = document.getElementById('mensaje-form');
  const btnCancelar = document.getElementById('btn-cancelar');
  const tituloForm = document.getElementById('titulo-form');
  let idEditando = null; // null = creando; con id = editando

  // ----- Pintar inventario -----
  async function cargar() {
    const r = await API.pedir('/admin/productos');
    tablaBody.innerHTML = '';
    (r.data || []).forEach(p => {
      const tr = document.createElement('tr');

      const tdImg = document.createElement('td');
      const img = document.createElement('img');
      img.className = 'miniatura-admin';
      img.src = p.imagen || '/img/productos/generico.svg';
      img.alt = '';
      tdImg.appendChild(img);

      const tdNombre = document.createElement('td');
      tdNombre.textContent = p.nombre;

      const tdCat = document.createElement('td');
      tdCat.textContent = p.categoria;

      const tdPrecio = document.createElement('td');
      tdPrecio.textContent = formatearDinero(p.precio);

      const tdStock = document.createElement('td');
      tdStock.textContent = p.stock;
      if (p.stock === 0) tdStock.className = 'estado-agotado';
      else if (p.stock <= 10) tdStock.style.color = '#e2711d';

      const tdCad = document.createElement('td');
      tdCad.textContent = formatearFecha(p.fechaCaducidad);

      const tdEstado = document.createElement('td');
      tdEstado.className = p.activo ? 'estado-activo' : 'estado-agotado';
      tdEstado.textContent = p.activo ? 'Activo' : 'Inactivo';

      const tdAcc = document.createElement('td');
      const bEditar = document.createElement('button');
      bEditar.className = 'btn-chico editar';
      bEditar.textContent = 'Editar';
      bEditar.addEventListener('click', () => editar(p));
      const bBorrar = document.createElement('button');
      bBorrar.className = 'btn-chico borrar';
      bBorrar.textContent = 'Borrar';
      bBorrar.addEventListener('click', () => eliminar(p));
      tdAcc.append(bEditar, ' ', bBorrar);

      tr.append(tdImg, tdNombre, tdCat, tdPrecio, tdStock, tdCad, tdEstado, tdAcc);
      tablaBody.appendChild(tr);
    });

    // Alertas de stock mínimo.
    const rAlertas = await API.pedir('/admin/alertas-stock?minimo=10');
    listaAlertas.innerHTML = '';
    if (!rAlertas.data || rAlertas.data.length === 0) {
      const li = document.createElement('li');
      li.className = 'vacio';
      li.textContent = '✓ Sin alertas: ningún producto está por debajo del stock mínimo.';
      listaAlertas.appendChild(li);
    } else {
      rAlertas.data.forEach(p => {
        const li = document.createElement('li');
        li.textContent = p.nombre + ' — quedan ' + p.stock + ' uds. (reposar pronto)';
        listaAlertas.appendChild(li);
      });
    }
  }

  // ----- Cargar producto en el formulario para editar -----
  function editar(p) {
    idEditando = p._id;
    tituloForm.textContent = 'Editando: ' + p.nombre;
    document.getElementById('p-nombre').value = p.nombre;
    document.getElementById('p-categoria').value = p.categoria;
    document.getElementById('p-precio').value = p.precio;
    document.getElementById('p-stock').value = p.stock;
    document.getElementById('p-caducidad').value = p.fechaCaducidad.slice(0, 10);
    document.getElementById('p-imagen').value = p.imagen || '';
    document.getElementById('p-descripcion').value = p.descripcion || '';
    btnCancelar.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  btnCancelar.addEventListener('click', () => {
    idEditando = null;
    tituloForm.textContent = 'Producto nuevo';
    form.reset();
    btnCancelar.hidden = true;
  });

  // ----- Crear o actualizar (mismo formulario) -----
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const cuerpo = {
      nombre: document.getElementById('p-nombre').value.trim(),
      categoria: document.getElementById('p-categoria').value,
      precio: parseFloat(document.getElementById('p-precio').value),
      stock: parseInt(document.getElementById('p-stock').value, 10),
      fechaCaducidad: document.getElementById('p-caducidad').value,
      imagen: document.getElementById('p-imagen').value.trim(),
      descripcion: document.getElementById('p-descripcion').value.trim(),
    };
    const r = idEditando
      ? await API.pedir('/admin/productos/' + idEditando, { method: 'PUT', body: JSON.stringify(cuerpo) })
      : await API.pedir('/admin/productos', { method: 'POST', body: JSON.stringify(cuerpo) });

    mensajeForm.className = r.ok ? 'exito' : 'fallo';
    mensajeForm.textContent = r.ok
      ? (idEditando ? '✓ Producto actualizado' : '✓ Producto creado')
      : (r.mensaje || 'Error al guardar');

    if (r.ok) {
      form.reset();
      btnCancelar.hidden = true;
      idEditando = null;
      tituloForm.textContent = 'Producto nuevo';
      cargar();
    }
  });

  // ----- Eliminar -----
  async function eliminar(p) {
    if (!confirm('¿Eliminar "' + p.nombre + '" del inventario?')) return;
    const r = await API.pedir('/admin/productos/' + p._id, { method: 'DELETE' });
    if (r.ok) cargar();
    else alert(r.mensaje || 'No se pudo eliminar');
  }

  cargar();
});
