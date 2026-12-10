/**
 * src/seed.js — datos semilla de la tienda.
 * Crea/reinicia las colecciones con: 21 productos perecederos,
 * 1 admin, 2 clientes y 2 pedidos de ejemplo.
 * Uso:  npm run seed   (o node src/seed.js)
 */
const dns = require('node:dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const bcrypt = require('bcryptjs');
const conectarDB = require('./config/db');
const mongoose = require('mongoose');
const Producto = require('./models/Producto');
const Usuario = require('./models/Usuario');
const Pedido = require('./models/Pedido');

const dias = n => new Date(Date.now() + n * 86400000);

const productos = [
  // nombre, categoria, precio, stock, imagen, caducidad(días), descripcion
  ['Manzana Roja',        'frutas',   9500, 60, '/img/productos/manzana.svg',  14, 'Manzana roja fresca de cocina, cosecha local, rica en fibra. Vendida por kilogramo.'],
  ['Banano Criollo',      'frutas',   4800, 45, '/img/productos/banano.svg',    5, 'Banano criollo madurado en finca, dulce y con potasio. Vendido por kilogramo.'],
  ['Fresa Fresca',        'frutas',   7200,  8, '/img/productos/fresa.svg',     3, 'Fresas rojas seleccionadas en bandeja de 500 g, cosechadas hoy.'],
  ['Uva Red Globe',       'frutas',  12900,  0, '/img/productos/uva.svg',       7, 'Uva Red Globe sin semilla, racimo de aproximadamente 1 libra.'],
  ['Mango Tommy',         'frutas',   6300, 30, '/img/productos/mango.svg',      9, 'Mango Tommy maduro para jugo o postres, origen Tolima.'],
  ['Pimentón Verde',      'verduras', 5500, 40, '/img/productos/pimenton.svg',  8, 'Pimentón verde grande, ideal para relleno y ensaladas. Unidad.'],
  ['Tomate Chonto',       'verduras', 4200,  9, '/img/productos/tomate.svg',     6, 'Tomate chonto maduro de sabana, por kilogramo.'],
  ['Zanahoria',           'verduras', 3800, 55, '/img/productos/zanahoria.svg', 12, 'Zanahoria fresca de mesa, dulce y crocante, por kilogramo.'],
  ['Brócoli',             'verduras', 5900, 12, '/img/productos/brocoli.svg',    5, 'Cabeza de brócoli verde intenso, cosechada esta semana.'],
  ['Lechuga Batavia',     'verduras', 4900,  7, '/img/productos/lechuga.svg',    4, 'Lechuga batavia hidropónica, hojas firmes y limpias. Unidad.'],
  ['Leche Entera 1 L',    'lacteos',  4300, 80, '/img/productos/leche.svg',     10, 'Leche entera pasteurizada, bolsa de 1 litro, requiere refrigeración.'],
  ['Yogurt Natural 500 g','lacteos',  8900, 25, '/img/productos/yogurt.svg',   12, 'Yogurt natural sin azúcar con cultivos vivos, envase de 500 g.'],
  ['Queso Campesino 500 g','lacteos',14200,  6, '/img/productos/queso.svg',    15, 'Queso campesino semi-madurado en bloque de 500 g, de quesera local.'],
  ['Huevos AA (docena)',  'lacteos', 15600, 35, '/img/productos/huevo.svg',     21, 'Docena de huevos AA de granja, cáscara dura y yema colorida.'],
  ['Carne de Res Molida', 'carnes',  18900,  4, '/img/productos/res.svg',       3, 'Carne de res molida 80/20, empacada al vacío, 500 g, cadena de frío.'],
  ['Pechuga de Pollo',    'carnes',  13400, 18, '/img/productos/pollo.svg',     2, 'Pechuga de pollo sin piel ni hueso, 1 libra, empacada al vacío.'],
  ['Filete de Tilapia',   'carnes',  16900, 10, '/img/productos/pescado.svg',    2, 'Filete fresco de tilapia del acuicultor local, 500 g, congelado.'],
  ['Pan Artesanal',       'panaderia',5600, 22, '/img/productos/pan.svg',       3, 'Pan artesanal de masa madre horneado cada mañana. Unidad de 400 g.'],
  ['Croissant Mantequilla','panaderia',7400, 15, '/img/productos/croissant.svg',2, 'Croissant hojaldrado de mantequilla francesa, unidad.'],
  ['Pan Dulce de Maíz',    'panaderia',6100,  9, '/img/productos/pandulce.svg', 4, 'Pan dulce de maíz casero, perfecto para el desayuno. Unidad.'],
  ['Café en Grano 250 g', 'otros',   11500, 50, '/img/productos/cafe.svg',     90, 'Café en grano tostado medio de origen Huila, bolsa de 250 g.'],
];

async function seed() {
  await conectarDB();
  console.log('[seed] Limpiando colecciones…');
  await Promise.all([
    Producto.deleteMany({}),
    Usuario.deleteMany({}),
    Pedido.deleteMany({}),
  ]);

  console.log('[seed] Insertando productos…');
  const docs = await Producto.insertMany(productos.map(p => ({
    nombre: p[0], categoria: p[1], precio: p[2], stock: p[3],
    imagen: p[4], fechaCaducidad: dias(p[5]), descripcion: p[6], activo: true,
  })));

  console.log('[seed] Creando usuarios de prueba…');
  const [admin, cliente1, cliente2] = await Usuario.insertMany([
    { nombre: 'Administrador Demo', email: 'admin@demo.com',   password: await bcrypt.hash('admin123', 10),   rol: 'admin' },
    { nombre: 'Cliente Demo',       email: 'cliente@demo.com', password: await bcrypt.hash('cliente123', 10), rol: 'cliente' },
    { nombre: 'María Pérez',        email: 'maria@demo.com',   password: await bcrypt.hash('maria123', 10),  rol: 'cliente' },
  ]);

  console.log('[seed] Creando pedidos de ejemplo…');
  const buscar = nombre => docs.find(d => d.nombre === nombre);

  await Pedido.insertMany([
    {
      usuario: cliente1._id,
      items: [
        { producto: buscar('Manzana Roja')._id,     nombre: 'Manzana Roja',     precio: 9500, cantidad: 2, subtotal: 19000 },
        { producto: buscar('Leche Entera 1 L')._id,nombre: 'Leche Entera 1 L', precio: 4300, cantidad: 3, subtotal: 12900 },
      ],
      total: 31900, estado: 'entregado', fechaEntrega: dias(-2),
    },
    {
      usuario: cliente2._id,
      items: [
        { producto: buscar('Pechuga de Pollo')._id, nombre: 'Pechuga de Pollo', precio: 13400, cantidad: 1, subtotal: 13400 },
        { producto: buscar('Pan Artesanal')._id,     nombre: 'Pan Artesanal',    precio: 5600,  cantidad: 2, subtotal: 11200 },
      ],
      total: 24600, estado: 'pendiente', fechaEntrega: dias(1),
    },
  ]);

  console.log('[seed] ✓ Listo.');
  console.log('   Admin:    admin@demo.com / admin123');
  console.log('   Clientes: cliente@demo.com / cliente123 · maria@demo.com / maria123');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
