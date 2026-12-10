/**
 * controllers/pedidoController.js
 * ------------------------------------------------------------------
 * CONTROLADOR: orquesta el carrito → pedido. Recorre los items,
 * valida stock contra la base (vía DAO), calcula subtotales y
 * total, descuenta stock y persiste el pedido (también vía DAO).
 * ------------------------------------------------------------------
 */
const pedidoDAO = require('../dao/PedidoDAO');
const productoDAO = require('../dao/ProductoDAO');

// POST /api/pedidos  (autenticado)
exports.crear = async (req, res) => {
  try {
    const { items, fechaEntrega } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ ok: false, mensaje: 'El carrito está vacío' });
    }
    if (!fechaEntrega) {
      return res.status(400).json({ ok: false, mensaje: 'Indica una fecha de entrega' });
    }
    let total = 0;
    const lineas = [];
    // Validar cada línea contra el stock real de la base de datos.
    for (const item of items) {
      const producto = await productoDAO.obtenerPorId(item.producto);
      if (!producto || !producto.activo) {
        return res.status(400).json({ ok: false, mensaje: `Producto ${item.producto} no disponible` });
      }
      if (item.cantidad < 1) {
        return res.status(400).json({ ok: false, mensaje: 'Cantidad inválida' });
      }
      if (producto.stock < item.cantidad) {
        return res.status(409).json({ ok: false, mensaje: `Stock insuficiente de ${producto.nombre} (disponible: ${producto.stock})` });
      }
      const subtotal = producto.precio * item.cantidad;
      total += subtotal;
      lineas.push({
        producto: producto._id, nombre: producto.nombre,
        precio: producto.precio, cantidad: item.cantidad, subtotal,
      });
    }
    // Descontar stock de cada producto comprado.
    for (const linea of lineas) {
      await productoDAO.descontarStock(linea.producto, linea.cantidad);
    }
    const pedido = await pedidoDAO.crear({
      usuario: req.usuario._id, items: lineas, total,
      estado: 'pendiente', fechaEntrega: new Date(fechaEntrega),
    });
    return res.status(201).json({ ok: true, mensaje: 'Pedido confirmado', data: pedido });
  } catch (e) {
    return res.status(500).json({ ok: false, mensaje: 'Error al crear el pedido' });
  }
};

// GET /api/pedidos/mios  (autenticado)
exports.mios = async (req, res) => {
  try {
    const pedidos = await pedidoDAO.listarPorUsuario(req.usuario._id);
    res.json({ ok: true, data: pedidos });
  } catch {
    res.status(500).json({ ok: false, mensaje: 'Error al listar pedidos' });
  }
};

// ---- Panel administrativo ----

// GET /api/admin/pedidos
exports.listarTodos = async (req, res) => {
  try {
    const pedidos = await pedidoDAO.listarTodos();
    res.json({ ok: true, data: pedidos });
  } catch {
    res.status(500).json({ ok: false, mensaje: 'Error al listar pedidos' });
  }
};

// PUT /api/admin/pedidos/:id/estado
exports.cambiarEstado = async (req, res) => {
  try {
    const estados = ['pendiente', 'confirmado', 'enviado', 'entregado', 'cancelado'];
    if (!estados.includes(req.body.estado)) {
      return res.status(400).json({ ok: false, mensaje: 'Estado inválido' });
    }
    const pedido = await pedidoDAO.actualizarEstado(req.params.id, req.body.estado);
    if (!pedido) return res.status(404).json({ ok: false, mensaje: 'Pedido no encontrado' });
    res.json({ ok: true, data: pedido });
  } catch {
    res.status(500).json({ ok: false, mensaje: 'Error al actualizar el pedido' });
  }
};

// GET /api/admin/dashboard
exports.dashboard = async (req, res) => {
  try {
    const [productos, pedidos, clientes] = await Promise.all([
      productoDAO.metricasDashboard(),
      pedidoDAO.metricasDashboard(),
      require('../dao/UsuarioDAO').contarClientes(),
    ]);
    res.json({ ok: true, data: { productos, pedidos, clientes } });
  } catch {
    res.status(500).json({ ok: false, mensaje: 'Error del dashboard' });
  }
};
