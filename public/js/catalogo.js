/**
 * js/catalogo.js — lógica de la página de catálogo.
 * Carga los productos con fetch (JSON) y los pinta con etiquetas
 * semánticas (<article>, <figure>…). Aquí no hay estilos ni HTML
 * estático de maquetación: el DOM se construye dinámico.
 */
document.addEventListener('DOMContentLoaded', () => {
  prepararNav();

  const grid = document.getElementById('grid-productos');
  const inputBusqueda = document.getElementById('input-busqueda');
  const chips = document.querySelectorAll('.chip');
  const sinResultados = document.getElementById('sin-resultados');

  let categoria = '';
  let busqueda = '';
  let cache = []; // lista en memoria para filtrar sin reconsultar

  // --- Carga inicial desde la API ---
  async function cargar() {
    const r = await API.pedir('/productos');
    cache = r.data || [];
    pintar();
  }

  // --- Render del catálogo ---
  function pintar() {
    const filtrados = cache.filter(p =>
      (!categoria || p.categoria === categoria) &&
      (!busqueda || p.nombre.toLowerCase().includes(busqueda.toLowerCase()))
    );
    grid.innerHTML = '';
    sinResultados.hidden = filtrados.length > 0;

    filtrados.forEach(p => {
      const tarjeta = document.createElement('article');
      tarjeta.className = 'tarjeta-producto';

      const enlace = document.createElement('a');
      enlace.href = '/producto/' + p._id;

      const figura = document.createElement('img');
      figura.src = p.imagen || '/img/productos/generico.svg';
      figura.alt = 'Imagen de ' + p.nombre;
      figura.loading = 'lazy';

      const cuerpo = document.createElement('div');
      cuerpo.className = 'cuerpo-tarjeta';

      const etiqueta = document.createElement('p');
      etiqueta.className = 'categoria-etiqueta';
      etiqueta.textContent = p.categoria;

      const titulo = document.createElement('h3');
      titulo.textContent = p.nombre;

      const precio = document.createElement('p');
      precio.className = 'precio';
      precio.textContent = formatearDinero(p.precio);

      const stock = document.createElement('p');
      if (p.stock > 0) {
        stock.className = 'disponible';
        stock.textContent = 'Stock: ' + p.stock + ' unidades';
      } else {
        stock.className = 'agotado';
        stock.textContent = 'Agotado temporalmente';
      }

      const boton = document.createElement('button');
      boton.className = 'btn-principal btn-chico';
      boton.textContent = 'Agregar al carrito';
      boton.disabled = p.stock === 0;
      boton.addEventListener('click', () => {
        Carrito.agregar(p, 1);
        boton.textContent = '✓ Agregado';
        setTimeout(() => (boton.textContent = 'Agregar al carrito'), 900);
      });

      enlace.append(figura);
      cuerpo.append(etiqueta, titulo, precio, stock, boton);
      tarjeta.append(enlace, cuerpo);
      grid.appendChild(tarjeta);
    });
  }

  // --- Filtros ---
  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('activo'));
    chip.classList.add('activo');
    categoria = chip.dataset.categoria;
    pintar();
  }));

  let temporizador = null;
  inputBusqueda.addEventListener('input', () => {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => { busqueda = inputBusqueda.value.trim(); pintar(); }, 250);
  });

  cargar();
});
