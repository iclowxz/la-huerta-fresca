/**
 * dao/UsuarioDAO.js
 * ------------------------------------------------------------------
 * DAO: acceso exclusivo a la colección "usuarios".
 * ------------------------------------------------------------------
 */
const Usuario = require('../models/Usuario');

class UsuarioDAO {
  // READ: buscar por email (usado en login/registro).
  // .select('+password') porque el modelo la oculta por defecto.
  async obtenerPorEmail(email) {
    return Usuario.findOne({ email }).select('+password').lean();
  }

  // READ: buscar por id (para validar el JWT).
  async obtenerPorId(id) {
    return Usuario.findById(id).lean();
  }

  // READ: contar clientes registrados (dashboard).
  async contarClientes() {
    return Usuario.countDocuments({ rol: 'cliente' });
  }

  // CREATE: registrar usuario (el password ya viene hasheado).
  async crear(datos) {
    const nuevo = new Usuario(datos);
    return nuevo.save();
  }

  // DELETE: limpiar la colección (seed).
  async eliminarTodos() {
    return Usuario.deleteMany({});
  }
}

module.exports = new UsuarioDAO();
