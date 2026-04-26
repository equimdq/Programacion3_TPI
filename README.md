# 🍕 Food Store

## Descripción

Food Store es una aplicación frontend de comercio electrónico de comidas desarrollada como parte del primer parcial de Programación III. Permite a los usuarios explorar un catálogo de productos, buscar y filtrar por categoría, y gestionar un carrito de compras con persistencia en `localStorage`.

El proyecto fue desarrollado utilizando **HTML5**, **CSS3**, **TypeScript** y **Vite** como bundler, sin el uso de frameworks externos.

### Funcionalidades principales

- Autenticación de usuarios con roles (cliente / administrador)
- Catálogo de productos renderizado dinámicamente
- Búsqueda de productos por nombre en tiempo real
- Filtrado de productos por categoría
- Carrito de compras con persistencia en `localStorage`
- Visualización de nombre, precio, cantidad e imagen por producto
- Cálculo automático del subtotal y total
- Controles para incrementar, decrementar y eliminar productos del carrito
- Mensaje de bienvenida con nombre de usuario y botón de cierre de sesión
- Panel de administración visible solo para usuarios con rol `admin`

---

## 🚀 Instrucciones para ejecutarlo

### Requisitos previos

- [Node.js](https://nodejs.org/) instalado
- [pnpm](https://pnpm.io/) instalado globalmente

Si no tenés pnpm instalado, ejecutá:

```bash
npm install -g pnpm
```

### Pasos

1. **Clonar o descomprimir el proyecto**

   Si lo recibiste como `.zip`, descomprimilo en una carpeta local.

2. **Instalar dependencias**

   ```bash
   pnpm install
   ```

3. **Levantar el servidor de desarrollo**

   ```bash
   pnpm dev
   ```

4. **Abrir en el navegador**

   El servidor estará disponible en:

   ```
   http://localhost:5173
   ```

### Usuarios de prueba

Los usuarios se registran desde la pantalla de registro. Asegurate de tener al menos un usuario creado con rol `client` para acceder al catálogo.

---

## 📁 Estructura del proyecto

```
src/
├── data/
│   └── data.ts           ← productos y categorías
├── pages/
│   └── store/
│       ├── home/
│       │   ├── home.html ← catálogo de productos
│       │   ├── home.ts   ← lógica: render, búsqueda, filtros, carrito
│       │   └── home.css
│       └── cart/
│           ├── cart.html ← vista del carrito
│           ├── cart.ts   ← lógica: render, cantidades, total
│           └── cart.css
├── types/
│   ├── product.ts        ← interfaces Product y CartItem
│   └── category.ts       ← interface ICategory
└── utils/
    ├── auth.ts           ← autenticación y protección de rutas
    ├── localStorage.ts   ← gestión de datos en localStorage
    ├── navigate.ts       ← navegación
    └── user.ts           ← mostrar usuario y logout
```

---

## 🛠️ Tecnologías utilizadas

- HTML5
- CSS3
- TypeScript
- Vite
