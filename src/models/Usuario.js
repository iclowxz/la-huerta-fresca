/**
 * models/Usuario.js
 * ------------------------------------------------------------------
 * MODELO: esquema de usuarios (clientes y administradores).
 * El hash de la contraseña se hace en el controlador (bcryptjs)
 * y aquí solo se guarda el resultado. La contraseña NUNCA se
 * devuelve en las consultas (select: false).
 * ------------------------------------------------------------------
 */
const mongoose = require('mongoose');

const usuarioSchema = new mongoose.Schema({
  nombre:   { type: String, required: true, trim: true },
  email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false }, // hash bcrypt
  rol:      { type: String, enum: ['cliente', 'admin'], default: 'cliente' },
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('Usuario', usuarioSchema);
