/**
 * controllers/usuarioController.js
 * ------------------------------------------------------------------
 * CONTROLADOR: registro y login. Aquí vive la lógica de negocio
 * de hashing (bcrypt) y firma de tokens (JWT).
 * ------------------------------------------------------------------
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const usuarioDAO = require('../dao/UsuarioDAO');

// POST /api/auth/registro
exports.registro = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;
    if (!nombre || !email || !password) {
      return res.status(400).json({ ok: false, mensaje: 'Nombre, email y password son obligatorios' });
    }
    if (password.length < 6) {
      return res.status(400).json({ ok: false, mensaje: 'La contraseña debe tener al menos 6 caracteres' });
    }
    const existe = await usuarioDAO.obtenerPorEmail(email.toLowerCase());
    if (existe) {
      return res.status(409).json({ ok: false, mensaje: 'Ese email ya está registrado' });
    }
    // Lógica de negocio: hashear antes de persistir.
    const hash = await bcrypt.hash(password, 10);
    const usuario = await usuarioDAO.crear({ nombre, email: email.toLowerCase(), password: hash, rol: 'cliente' });
    return res.status(201).json({ ok: true, mensaje: 'Usuario registrado', data: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol } });
  } catch (e) {
    return res.status(500).json({ ok: false, mensaje: 'Error al registrar' });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ ok: false, mensaje: 'Email y password son obligatorios' });
    }
    const usuario = await usuarioDAO.obtenerPorEmail(String(email).toLowerCase());
    if (!usuario) {
      return res.status(401).json({ ok: false, mensaje: 'Credenciales incorrectas' });
    }
    const claveOk = await bcrypt.compare(password, usuario.password);
    if (!claveOk) {
      return res.status(401).json({ ok: false, mensaje: 'Credenciales incorrectas' });
    }
    const token = jwt.sign(
      { id: usuario._id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES || '8h' }
    );
    return res.json({ ok: true, data: { token, usuario: { id: usuario._id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol } } });
  } catch {
    return res.status(500).json({ ok: false, mensaje: 'Error al iniciar sesión' });
  }
};
