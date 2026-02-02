<<<<<<< HEAD
# plantas-life-front
Proyecto semestral FrontEnd
=======
# Backend React + MySQL (Node.js)

Backend didáctico para alumnos de React:
- Node.js + Express
- MySQL + Sequelize (genera tablas automáticamente con `sync()`)
- Registro / Login con JWT
- CRUD de Usuarios (solo admin)
- CRUD de Productos (admin crea/edita/elimina; público lista y ve)
- Documentación Swagger

## Requisitos
- Node 18+
- MySQL 8+ (o MariaDB compatible)
- (Opcional) MySQL Workbench

## 1) Instalación
```bash
npm install
```

## 2) Configuración
Copia `.env.example` a `.env` y ajusta credenciales:
```bash
cp .env.example .env
```

Crea la base de datos en MySQL (solo una vez):
```sql
CREATE DATABASE react_backend_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

> Las tablas se crean automáticamente al levantar el servidor (Sequelize sync).

## 3) Ejecutar
```bash
npm run dev
```

Servidor: `http://localhost:4000`  
Swagger: `http://localhost:4000/api-docs`

## Roles y Admin inicial (Seed)
Si en el `.env` dejas `SEED_ADMIN=true`, al iniciar se creará (si no existe) un admin:
- email: `admin@demo.cl`
- password: `Admin123!`

## Autenticación (JWT)
- En Swagger o desde React, envía: `Authorization: Bearer <token>`

## Endpoints (resumen)
- Auth
  - POST `/api/auth/register`
  - POST `/api/auth/login`
  - GET  `/api/auth/me` (token requerido)

- Usuarios (admin)
  - GET    `/api/users`
  - GET    `/api/users/:id`
  - POST   `/api/users`
  - PUT    `/api/users/:id`
  - DELETE `/api/users/:id`

- Productos
  - GET    `/api/products` (público)
  - GET    `/api/products/:id` (público)
  - POST   `/api/products` (admin)
  - PUT    `/api/products/:id` (admin)
  - DELETE `/api/products/:id` (admin)

## Tip para React
- Guarda el token en localStorage y úsalo en fetch/axios:
```js
fetch("http://localhost:4000/api/products", {
  headers: { Authorization: `Bearer ${token}` }
})
```
>>>>>>> 584a812 (subiendo front)
