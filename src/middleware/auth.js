/**
 * middleware/auth.js
 * ------------------------------------------------------------------
 * Middlewares de seguridad: verifican el JWT y los roles.
 * - autenticar  → exige un token válido (cliente o admin).
 * - soloAdmin   → exige además rol "admin".
 * ------------------------------------------------------------------
 */
const jwt = require('jsonwebtoken');
const UsuarioDAO = require('../dao/UsuarioDAO');

// Verifica el token Bearer del header Authorization.
async function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ ok: false, mensaje: 'Token no proporcionado' });
  }
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const usuario = await UsuarioDAO.obtenerPorId(payload.id);
    if (!usuario) {
      return res.status(401).json({ ok: false, mensaje: 'Usuario inexistente' });
    }
    req.usuario = usuario;      // queda disponible para los controladores
    next();
  } catch {
    return res.status(401).json({ ok: false, mensaje: 'Token inválido o expirado' });
  }
}

// Se monta DESPUÉS de autenticar; comprueba el rol.
function soloAdmin(req, res, next) {
  if (req.usuario && req.usuario.rol === 'admin') return next();
  return res.status(403).json({ ok: false, mensaje: 'Solo administradores' });
}

module.exports = { autenticar, soloAdmin };
