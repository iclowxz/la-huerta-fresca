/**
 * routes/productos.routes.js
 * ------------------------------------------------------------------
 * RUTAS (enrutamiento): solo asocian verbos HTTP con métodos del
 * controlador. Cero lógica aquí.
 * ------------------------------------------------------------------
 */
const { Router } = require('express');
const control = require('../controllers/productoController');

const router = Router();

// --- Rutas públicas (catálogo del cliente) ---
router.get('/', control.listar);          // GET /api/productos
router.get('/:id', control.detalle);      // GET /api/productos/:id

module.exports = router;
