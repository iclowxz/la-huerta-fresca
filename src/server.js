/**
 * src/server.js
 * ------------------------------------------------------------------
 * PUNTO DE ENTRADA. Orden del arranque:
 *   1. carga .env        (dotenv)
 *   2. conecta MongoDB   (config/db.js — única conexión)
 *   3. monta middlewares (JSON, CORS, estáticos)
 *   4. monta las rutas   (routes/)
 *   5. escucha el puerto
 * El frontend se sirve desde /public (archivos estáticos) y la API
 * conversa SIEMPRE en JSON bajo /api.
 * ------------------------------------------------------------------
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const conectarDB = require('./config/db');

const authRoutes = require('./routes/auth.routes');
const productosRoutes = require('./routes/productos.routes');
const pedidosRoutes = require('./routes/pedidos.routes');
const adminRoutes = require('./routes/admin.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares globales ---
app.use(cors());                       // permite consumir la API desde otros orígenes
app.use(express.json({ limit: '1mb' })); // toda petición/respuesta viaja en JSON
app.use(express.static('public'));       // frontend estático: HTML semántico + CSS + JS separados

// --- Rutas de la API (intercambio exclusivo en JSON) ---
app.use('/api/auth', authRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/pedidos', pedidosRoutes);
app.use('/api/admin', adminRoutes);

// --- Vistas del frontend ---
const { join } = require('path');
app.get('/', (req, res) => res.sendFile(join(__dirname, '..', 'public', 'views', 'publico', 'catalogo.html')));
app.get('/producto/:id', (req, res) => res.sendFile(join(__dirname, '..', 'public', 'views', 'publico', 'detalle.html')));
app.get('/carrito', (req, res) => res.sendFile(join(__dirname, '..', 'public', 'views', 'publico', 'carrito.html')));
app.get('/login', (req, res) => res.sendFile(join(__dirname, '..', 'public', 'views', 'publico', 'login.html')));
app.get('/registro', (req, res) => res.sendFile(join(__dirname, '..', 'public', 'views', 'publico', 'registro.html')));
app.get('/mis-pedidos', (req, res) => res.sendFile(join(__dirname, '..', 'public', 'views', 'publico', 'pedidos.html')));
app.get('/admin', (req, res) => res.sendFile(join(__dirname, '..', 'public', 'views', 'admin', 'dashboard.html')));
app.get('/admin/productos', (req, res) => res.sendFile(join(__dirname, '..', 'public', 'views', 'admin', 'productos.html')));
app.get('/admin/pedidos', (req, res) => res.sendFile(join(__dirname, '..', 'public', 'views', 'admin', 'pedidos.html')));

// 404 en JSON para rutas de API inexistentes.
app.use((req, res) => res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada' }));

// --- Arranque ---
conectarDB().then(() => {
  app.listen(PORT, () => {
    console.log(`[server] La Huerta Fresca corriendo en http://localhost:${PORT}`);
  });
});

module.exports = app; // útil para pruebas
