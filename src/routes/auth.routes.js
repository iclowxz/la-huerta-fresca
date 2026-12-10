/**
 * routes/auth.routes.js
 * ------------------------------------------------------------------
 * Rutas de autenticación: registro y login.
 * ------------------------------------------------------------------
 */
const { Router } = require('express');
const control = require('../controllers/usuarioController');

const router = Router();

router.post('/registro', control.registro);  // POST /api/auth/registro
router.post('/login', control.login);        // POST /api/auth/login

module.exports = router;
