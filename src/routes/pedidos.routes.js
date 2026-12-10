/**
 * routes/pedidos.routes.js
 * ------------------------------------------------------------------
 * Rutas de pedidos del cliente (requieren token).
 * ------------------------------------------------------------------
 */
const { Router } = require('express');
const control = require('../controllers/pedidoController');
const { autenticar } = require('../middleware/auth');

const router = Router();

router.post('/', autenticar, control.crear);        // POST /api/pedidos
router.get('/mios', autenticar, control.mios);      // GET  /api/pedidos/mios

module.exports = router;
