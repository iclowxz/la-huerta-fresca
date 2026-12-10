/**
 * models/Pedido.js
 * ------------------------------------------------------------------
 * MODELO: un pedido agrupa varios productos con sus cantidades
 * y el total calculado al confirmar la compra.
 * ------------------------------------------------------------------
 */
const mongoose = require('mongoose');

// Sub-documento: cada línea de producto dentro del pedido.
const lineaPedidoSchema = new mongoose.Schema({
  producto: { type: mongoose.Schema.Types.ObjectId, ref: 'Producto', required: true },
  nombre:  { type: String, required: true }, // copia del nombre (histórico)
  precio:  { type: Number, required: true }, // precio unitario al momento de comprar
  cantidad:{ type: Number, required: true, min: 1 },
  subtotal:{ type: Number, required: true, min: 0 },
}, { _id: false, versionKey: false });

const pedidoSchema = new mongoose.Schema({
  usuario:  { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
  items:    { type: [lineaPedidoSchema], required: true },
  total:    { type: Number, required: true, min: 0 },
  estado:   { type: String, enum: ['pendiente', 'confirmado', 'enviado', 'entregado', 'cancelado'], default: 'pendiente' },
  fechaEntrega: { type: Date, required: true },      // los perecederos se entregan rápido
}, { timestamps: true, versionKey: false });

module.exports = mongoose.model('Pedido', pedidoSchema);
