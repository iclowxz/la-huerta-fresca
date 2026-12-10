/**
 * routes/admin.routes.js
 * ------------------------------------------------------------------
 * Rutas del panel administrativo: exigen token Y rol admin.
 * ------------------------------------------------------------------
 */
const { Router } = require('express');
const productoControl = require('../controllers/productoController');
const pedidoControl = require('../controllers/pedidoController');
const { autenticar, soloAdmin } = require('../middleware/auth');

const router = Router();

// Todas las rutas de este archivo pasan primero por autenticar + soloAdmin.
router.use(autenticar, soloAdmin);

// Dashboard (métricas)
router.get('/dashboard', pedidoControl.dashboard);              // GET  /api/admin/dashboard

// CRUD de inventario
router.get('/productos', productoControl.listar);               // GET    /api/admin/productos (ver TODO, incluidos inactivos)
router.post('/productos', productoControl.crear);               // POST   /api/admin/productos
router.put('/productos/:id', productoControl.actualizar);       // PUT    /api/admin/productos/:id
router.delete('/productos/:id', productoControl.eliminar);      // DELETE /api/admin/productos/:id

// Alertas de stock
router.get('/alertas-stock', productoControl.listarAlertas);    // GET /api/admin/alertas-stock?minimo=10

// Gestión de pedidos
router.get('/pedidos', pedidoControl.listarTodos);             // GET  /api/admin/pedidos
router.put('/pedidos/:id/estado', pedidoControl.cambiarEstado); // PUT  /api/admin/pedidos/:id/estado

module.exports = router;
