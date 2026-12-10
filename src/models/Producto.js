/**
 * models/Producto.js
 * ------------------------------------------------------------------
 * MODELO (M de MVC): define el esquema de datos de un producto.
 * Solo describe los datos y validaciones; NO contiene lógica de
 * negocio ni consultas (eso vive en el DAO).
 * ------------------------------------------------------------------
 */
const mongoose = require('mongoose');

const productoSchema = new mongoose.Schema({
  nombre:        { type: String, required: true, trim: true },
  categoria:     { type: String, required: true, enum: ['frutas', 'verduras', 'lacteos', 'carnes', 'panaderia', 'otros'] },
  precio:        { type: Number, required: true, min: 0 },
  stock:         { type: Number, required: true, min: 0, default: 0 },
  descripcion:   { type: String, required: true, trim: true },
  imagen:        { type: String, default: '' },      // ruta pública del archivo de imagen
  fechaCaducidad:{ type: Date,   required: true },    // clave para un producto PERECEDERO
  activo:        { type: Boolean, default: true },
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('Producto', productoSchema);
