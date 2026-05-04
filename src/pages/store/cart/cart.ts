import type { Product, CartItem } from "../../../types/product";
import { mostrarUsuario } from "../../../utils/user";
import { checkAuthUser } from "../../../utils/auth";


// Funciones de gestion del carrito

export function obtenerCarrito(): CartItem[] {
    try {
    // Leemos el carrito guardado en localStorage para mantenerlo entre paginas.
    const data = localStorage.getItem("cart");
    return data ? JSON.parse(data) : [];
    } catch (error) {
    // Si localStorage tiene datos invalidos, devolvemos un carrito vacio para no romper la vista.
    console.error("Error al parsear el carrito:", error);
    return [];
    }
}

export function guardarCarrito(carrito: CartItem[]): void {
    // Siempre guardamos el carrito completo como JSON, porque localStorage solo almacena strings.
    localStorage.setItem("cart", JSON.stringify(carrito));
}

// Calculos del carrito

export function calcularTotal(carrito: CartItem[]): number {
  // El total sale de sumar precio por cantidad de cada item.
  return carrito.reduce((total, item) => total + item.precio * item.quantity, 0);
}

export function obtenerCantidadTotal(carrito: CartItem[]): number {
    // Cuenta unidades totales, no productos distintos.
    return carrito.reduce((total, item) => total + item.quantity, 0);
}

// Renderizado del carrito

export function renderizarCarrito(items: CartItem[]): void {
    const listaItems = document.querySelector("#carrito-items");

    if (!listaItems) {
        // Si no existe el contenedor, no podemos pintar el carrito.
        console.error("No se encontró carrito-items");
        return;
}

    const subtotalEl = document.getElementById("carrito-subtotal");
    const totalElemento = document.querySelector("#carrito-total");

    

    listaItems.innerHTML = "";

    if (items.length === 0) {
    // Estado vacio: mostramos un mensaje y dejamos los totales en cero.
    listaItems.innerHTML = `
        <p>El carrito está vacío.</p>
        <a href="/src/pages/store/home/home.html" 
        class="btn-volver-catalogo">Volver al catálogo</a>`;
    
    if (subtotalEl) subtotalEl.textContent = "$0.00";
    if (totalElemento) totalElemento.textContent = "$0.00";
    return;
    }

    items.forEach((item) => {
    // Por cada producto creamos una fila con subtotal y controles de cantidad.
    const subtotal = item.precio * item.quantity;
    const div = document.createElement("div");
    div.classList.add("carrito-item");
    div.innerHTML = `
        <img src="../../../../assets/${item.imagen}" alt="${item.nombre}" />
        <div class="carrito-item-info">
        <span class="nombre">${item.nombre}</span>
        <span class="subtotal">Subtotal: $${subtotal.toFixed(2)}</span>
        </div>
        <span class="cantidad-control">
        <button class="decrementar-item" data-id="${item.id}">−</button>
        <span>${item.quantity}</span>
        <button class="incrementar-item" data-id="${item.id}">+</button>
        </span>
        <button class="eliminar-item" data-id="${item.id}">Eliminar</button>
    `;
    listaItems.appendChild(div);
});

    // En esta version subtotal y total son iguales porque no se considera el gasto de envio ni otros costos
    const total = calcularTotal(items);
    if (subtotalEl) subtotalEl.textContent = `$${total.toFixed(2)}`;
    if (totalElemento) totalElemento.textContent = `$${total.toFixed(2)}`;
}

// Acciones de carrito

export function eliminarDelCarrito(id: number): CartItem[] {
    const carrito = obtenerCarrito();
    // Filtramos el item a eliminar y persistimos el resultado.
    const carritoActualizado = carrito.filter((item) => item.id !== id);
    guardarCarrito(carritoActualizado);
    return carritoActualizado;
}

export function actualizarCantidad(id: number, cambio: number): CartItem[] {
    const carrito = obtenerCarrito();
    const item = carrito.find((itemCarrito) => itemCarrito.id === id);

    if (!item) return carrito;

    // cambio puede ser +1 o -1 segun el boton presionado.
    item.quantity += cambio;

    // Si la cantidad llega a cero, el producto se quita del carrito.
    const carritoActualizado = carrito.filter((itemCarrito) => itemCarrito.quantity > 0);
    guardarCarrito(carritoActualizado);
    return carritoActualizado;
}

export function agregarAlCarrito(producto: Product): CartItem[] {
    const carrito = obtenerCarrito();
    const itemExistente = carrito.find((item) => item.id === producto.id);

    // Si ya existe, sumamos una unidad; si no, creamos un nuevo item para el carrito.
    if (itemExistente) {
    itemExistente.quantity += 1;
    } else {
    const nuevoItem: CartItem = {
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        quantity: 1,
        imagen: producto.imagen,
    };
    carrito.push(nuevoItem);
    }

    guardarCarrito(carrito);
    return carrito;
}

export function actualizarContadorCarrito(): void {
    const contador = document.querySelector("#contador-carrito");
    if (!contador) return;

    const carrito = obtenerCarrito();
    // El contador del header refleja la cantidad total de unidades en el carrito.
    const totalItems = carrito.reduce((acc, item) => acc + item.quantity, 0);

    contador.textContent = totalItems.toString();
}

// Init principal

function initCartPage(): void {
    // Protegemos la pagina para que solo pueda entrar un usuario cliente.
    checkAuthUser(
    "/src/pages/auth/login/login.html",
    "/src/pages/admin/home/home.html",
    "client"
    );

    mostrarUsuario();

    const listaItems = document.querySelector("#carrito-items");

    if (!listaItems) {
    console.error("No se encontro carrito-items");
    return;
    }

    // Finalizar compra - solo muestra aviso
    document.getElementById("btn-finalizar")?.addEventListener("click", () => {
    alert("El checkout no está disponible en esta versión.");
});

// Vaciar carrito
    document.getElementById("btn-vaciar")?.addEventListener("click", () => {
    // Al vaciar, borramos la persistencia y renderizamos el estado vacio.
    guardarCarrito([]);
    renderizarCarrito([]);
    actualizarContadorCarrito();
});

    

    const carrito = obtenerCarrito();
    // Pintamos el estado inicial con lo que haya guardado en localStorage.
    renderizarCarrito(carrito);

    // Delegamos los clicks en el contenedor, porque los items se crean dinamicamente.
    listaItems.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const id = Number(target.dataset.id);

    if (Number.isNaN(id)) return;

    if (target.matches(".eliminar-item")) {
        const carritoActualizado = eliminarDelCarrito(id);
        renderizarCarrito(carritoActualizado);
        actualizarContadorCarrito();
        return;
    }

    if (target.matches(".decrementar-item")) {
        const carritoActualizado = actualizarCantidad(id, -1);
        renderizarCarrito(carritoActualizado);
        actualizarContadorCarrito();
        return;
    }

    if (target.matches(".incrementar-item")) {
        const carritoActualizado = actualizarCantidad(id, 1);
        renderizarCarrito(carritoActualizado);
        actualizarContadorCarrito();
    }
    });

    actualizarContadorCarrito();
}

initCartPage();
