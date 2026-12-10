/**
 * dao/ProductoDAO.js
 * ------------------------------------------------------------------
 * DAO (Data Access Object): TODO el acceso a la colección
 * "productos" vive aquí. Los controladores llaman a estos métodos
 * y nunca escriben consultas Mongoose por sí mismos.
 * ------------------------------------------------------------------
 */
const Producto = require('../models/Producto');

class ProductoDAO {
  // READ: listar con filtros (categoría, búsqueda por nombre, estado).
  async listar(filtros = {}) {
    const query = {};
    if (filtros.categoria) query.categoria = filtros.categoria;
    if (filtros.activo !== undefined) query.activo = filtros.activo;
    if (filtros.busqueda) query.nombre = { $regex: filtros.busqueda, $options: 'i' };
    return Producto.find(query).sort({ createdAt: -1 }).lean();
  }

  // READ: un solo producto por id (para la vista de detalle).
  async obtenerPorId(id) {
    return Producto.findById(id).lean();
  }

  // READ: productos con stock por debajo del mínimo indicado (alertas).
  async alertasStock(minimo = 10) {
    return Producto.find({ stock: { $lte: minimo }, activo: true }).sort({ stock: 1 }).lean();
  }

  // READ: métricas agregadas para el dashboard administrativo.
  async metricasDashboard() {
    const [total, activos, sinStock, bajoStock, valorInventario, porCategoria] =
      await Promise.all([
        Producto.countDocuments({}),
        Producto.countDocuments({ activo: true }),
        Producto.countDocuments({ stock: 0, activo: true }),
        Producto.countDocuments({ stock: { $gte: 1, $lte: 10 }, activo: true }),
        Producto.aggregate([{ $group: { _id: null, total: { $sum: { $multiply: ['$precio', '$stock'] } } } }]),
        Producto.aggregate([
          { $match: { activo: true } },
          { $group: { _id: '$categoria', cantidad: { $sum: 1 }, stock: { $sum: '$stock' } } },
          { $sort: { cantidad: -1 } },
        ]),
      ]);
    return {
      total, activos, sinStock, bajoStock,
      valorInventario: valorInventario[0] ? valorInventario[0].total : 0,
      porCategoria,
    };
  }

  // CREATE: insertar un producto nuevo.
  async crear(datos) {
    const nuevo = new Producto(datos);
    return nuevo.save();
  }

  // UPDATE: modificar total o parcialmente un producto.
  async actualizar(id, cambios) {
    return Producto.findByIdAndUpdate(id, cambios, { new: true, runValidators: true }).lean();
  }

  // UPDATE: restar stock cuando se confirma un pedido.
  async descontarStock(id, cantidad) {
    return Producto.findByIdAndUpdate(
      id,
      { $inc: { stock: -cantidad } },
      { new: true }
    ).lean();
  }

  // DELETE: borrado físico por id.
  async eliminar(id) {
    return Producto.findByIdAndDelete(id).lean();
  }

  // DELETE: limpiar la colección completa (solo para el seed).
  async eliminarTodos() {
    return Producto.deleteMany({});
  }
}

module.exports = new ProductoDAO(); // Singleton: una sola instancia compartida
