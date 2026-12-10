# La Huerta Fresca 🥬

**Tienda virtual de productos perecederos** — Proyecto Final de Taller II.

Aplicación web completa bajo el modelo **Cliente-Servidor** con arquitectura
**MVC + DAO**, comunicación **exclusiva en JSON** y despliegue en la nube.

## Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | HTML5 semántico · CSS3 · JavaScript (fetch) — archivos separados |
| Backend | Node.js + Express (MVC + DAO, JWT) |
| Base de datos | MongoDB (Mongoose) — clúster M0 de Atlas en producción |
| Despliegue | Render (Web Service gratuito) + MongoDB Atlas |

## Módulos

- **Público (cliente):** catálogo dinámico, filtros por categoría, búsqueda, detalle de
  producto con fecha de caducidad, carrito con control de stock y confirmación de pedido.
- **Administrativo:** dashboard con métricas, CRUD completo de inventario (imagen, precio,
  stock, descripción, caducidad), alertas de stock mínimo y gestión de pedidos/estados.

## Cómo ejecutarlo en local

```bash
cp .env.example .env      # completar MONGODB_URI y JWT_SECRET
npm install
npm run seed              # 21 productos, 3 usuarios y 2 pedidos de prueba
npm start                 # http://localhost:3000
```

**Credenciales de prueba:** admin@demo.com / admin123 · cliente@demo.com / cliente123

## Estructura

```
src/        → server.js, config/, models/, dao/, controllers/, routes/, middleware/, seed.js
public/     → views/publico/ + views/admin/ (HTML), css/, js/, img/
.env.example → variables de entorno (plantilla)
```

## Documentación completa

- Manual del Programador (arquitectura, endpoints, despliegue)
- Manual de Usuario (guía visual con pantallazos)
- Guía de Sustentación (diccionario de métodos y archivos)
