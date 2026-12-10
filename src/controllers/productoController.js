/**
 * controllers/productoController.js
 * ------------------------------------------------------------------
 * CONTROLADOR (C de MVC): recibe la petición HTTP, valida los
 * datos, aplica la lógica de negocio y responde SIEMPRE en JSON.
 * No conoce Mongoose: el acceso a datos lo delega al DAO.
 * ------------------------------------------------------------------
 */
const productoDAO = require('../dao/ProductoDAO');

// Respuesta estándar para toda la API.
function ok(res, data, estado = 200) {
  return res.status(estado).json({ ok: true, data });
}
function error(res, mensaje, estado = 400) {
  return res.status(estado).json({ ok: false, mensaje });
}

// GET /api/productos?categoria=frutas&busqueda=manzana
exports.listar = async (req, res) => {
  try {
    // El cliente solo ve productos activos (activo=true por defecto).
    const { categoria, busqueda } = req.query;
    const productos = await productoDAO.listar({ categoria, busqueda, activo: true });
    ok(res, productos);
  } catch (e) {
    error(res, 'Error al listar productos', 500);
  }
};

// GET /api/productos/:id
exports.detalle = async (req, res) => {
  try {
    const producto = await productoDAO.obtenerPorId(req.params.id);
    if (!producto || !producto.activo) return error(res, 'Producto no encontrado', 404);
    ok(res, producto);
  } catch {
    error(res, 'Id inválido', 400);
  }
};

// GET /api/productos/:id → versión pública sin caché
exports.listarAlertas = async (req, res) => {
  try {
    const minimo = parseInt(req.query.minimo, 10) || 10;
    const alertas = await productoDAO.alertasStock(minimo);
    ok(res, alertas);
  } catch {
    error(res, 'Error al consultar alertas', 500);
  }
};

// ---- Panel administrativo (requieren token admin en las rutas) ----

// POST /api/admin/productos
exports.crear = async (req, res) => {
  try {
    const { nombre, categoria, precio, stock, descripcion, imagen, fechaCaducidad } = req.body;
    if (!nombre || !categoria || precio == null || stock == null || !fechaCaducidad) {
      return error(res, 'Faltan campos obligatorios: nombre, categoria, precio, stock, fechaCaducidad');
    }
    const producto = await productoDAO.crear({
      nombre, categoria, precio: Number(precio), stock: Number(stock),
      descripcion: descripcion || '', imagen: imagen || '', fechaCaducidad: new Date(fechaCaducidad),
    });
    ok(res, producto, 201);
  } catch (e) {
    error(res, 'Datos inválidos: ' + e.message, 400);
  }
};

// PUT /api/admin/productos/:id
exports.actualizar = async (req, res) => {
  try {
    const cambios = {};
    ['nombre', 'categoria', 'descripcion', 'imagen', 'activo'].forEach(k => {
      if (req.body[k] !== undefined) cambios[k] = req.body[k];
    });
    if (req.body.precio !== undefined) cambios.precio = Number(req.body.precio);
    if (req.body.stock !== undefined) cambios.stock = Number(req.body.stock);
    if (req.body.fechaCaducidad !== undefined) cambios.fechaCaducidad = new Date(req.body.fechaCaducidad);
    const producto = await productoDAO.actualizar(req.params.id, cambios);
    if (!producto) return error(res, 'Producto no encontrado', 404);
    ok(res, producto);
  } catch (e) {
    error(res, 'Datos inválidos: ' + e.message, 400);
  }
};

// DELETE /api/admin/productos/:id
exports.eliminar = async (req, res) => {
  try {
    const producto = await productoDAO.eliminar(req.params.id);
    if (!producto) return error(res, 'Producto no encontrado', 404);
    ok(res, { mensaje: 'Producto eliminado', producto });
  } catch {
    error(res, 'Id inválido', 400);
  }
};
