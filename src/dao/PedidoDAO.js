/**
 * dao/PedidoDAO.js
 * ------------------------------------------------------------------
 * DAO: acceso exclusivo a la colección "pedidos".
 * ------------------------------------------------------------------
 */
const Pedido = require('../models/Pedido');

class PedidoDAO {
  // READ: pedidos de un usuario (vista "mis pedidos").
  async listarPorUsuario(idUsuario) {
    return Pedido.find({ usuario: idUsuario }).sort({ createdAt: -1 }).lean();
  }

  // READ: todos los pedidos con datos del usuario (panel admin).
  async listarTodos() {
    return Pedido.find({})
      .populate('usuario', 'nombre email')
      .sort({ createdAt: -1 })
      .lean();
  }

  // READ: métricas de ventas para el dashboard.
  async metricasDashboard() {
    const [total, confirmados, ventas, recientes] = await Promise.all([
      Pedido.countDocuments({}),
      Pedido.countDocuments({ estado: { $in: ['confirmado', 'enviado', 'entregado'] } }),
      Pedido.aggregate([
        { $match: { estado: { $in: ['confirmado', 'enviado', 'entregado'] } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
      Pedido.find({}).populate('usuario', 'nombre').sort({ createdAt: -1 }).limit(5).lean(),
    ]);
    return {
      total, confirmados,
      ventasTotales: ventas[0] ? ventas[0].total : 0,
      recientes,
    };
  }

  // CREATE: guardar el pedido confirmado.
  async crear(datos) {
    const nuevo = new Pedido(datos);
    return nuevo.save();
  }

  // UPDATE: cambiar el estado de un pedido (gestión admin).
  async actualizarEstado(id, estado) {
    return Pedido.findByIdAndUpdate(id, { estado }, { new: true }).lean();
  }

  // DELETE: limpiar la colección (seed).
  async eliminarTodos() {
    return Pedido.deleteMany({});
  }
}

module.exports = new PedidoDAO();
