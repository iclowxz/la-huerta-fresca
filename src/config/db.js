/**
 * config/db.js
 * ------------------------------------------------------------------
 * ÚNICA capa que establece la conexión con MongoDB (Mongoose).
 * Ningún controlador abre conexiones directamente: todos los DAOs
 * reciben la conexión ya establecida desde aquí (patrón DAO puro).
 * ------------------------------------------------------------------
 */
require('dotenv').config();
const mongoose = require('mongoose');

// Opciones recomendadas para producción (evitan warning de deprecación).
const opciones = { autoIndex: false };

async function conectarDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/huerta_fresca';
  try {
    await mongoose.connect(uri, opciones);
    console.log('[db] Conectado a MongoDB ✓');
  } catch (error) {
    console.error('[db] Error de conexión:', error.message);
    process.exit(1); // Sin base de datos la app no puede levantar.
  }
}

module.exports = conectarDB;
