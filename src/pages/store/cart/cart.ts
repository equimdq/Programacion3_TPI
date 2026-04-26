import type { Product, CartItem } from "../../../types/product";
import { mostrarUsuario } from "../../../utils/user";
import { checkAuthUser } from "../../../utils/auth";


// Funciones de gestion del carrito

export function obtenerCarrito(): CartItem[] {
    try {
    const data = localStorage.getItem("cart");
    return data ? JSON.parse(data) : [];
    } catch (error) {
    console.error("Error al parsear el carrito:", error);
    return [];
    }
}

export function guardarCarrito(carrito: CartItem[]): void {
    localStorage.setItem("cart", JSON.stringify(carrito));
}

// Calculos del carrito

export function calcularTotal(carrito: CartItem[]): number {
  return carrito.reduce((total, item) => total + item.precio * item.quantity, 0);
}

export function obtenerCantidadTotal(carrito: CartItem[]): number {
    return carrito.reduce((total, item) => total + item.quantity, 0);
}

// Renderizado del carrito

export function renderizarCarrito(items: CartItem[]): void {
    const listaItems = document.querySelector("#carrito-items") as HTMLElement;
    const subtotalEl = document.getElementById("carrito-subtotal");
    const totalElemento = document.querySelector("#carrito-total") as HTMLElement;

    listaItems.innerHTML = "";

    if (items.length === 0) {
    listaItems.innerHTML = `
        <p>El carrito está vacío.</p>
        <a href="/src/pages/store/home/home.html" 
        class="btn-volver-catalogo">Volver al catálogo</a>`;
    
    if (subtotalEl) subtotalEl.textContent = "$0.00";
    if (totalElemento) totalElemento.textContent = "$0.00";
    return;
    }

    items.forEach((item) => {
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

    const total = calcularTotal(items);
    if (subtotalEl) subtotalEl.textContent = `$${total.toFixed(2)}`;
    if (totalElemento) totalElemento.textContent = `$${total.toFixed(2)}`;
}

// Acciones de carrito

export function eliminarDelCarrito(id: number): CartItem[] {
    const carrito = obtenerCarrito();
    const carritoActualizado = carrito.filter((item) => item.id !== id);
    guardarCarrito(carritoActualizado);
    return carritoActualizado;
}

export function actualizarCantidad(id: number, cambio: number): CartItem[] {
    const carrito = obtenerCarrito();
    const item = carrito.find((itemCarrito) => itemCarrito.id === id);

    if (!item) return carrito;

    item.quantity += cambio;

    const carritoActualizado = carrito.filter((itemCarrito) => itemCarrito.quantity > 0);
    guardarCarrito(carritoActualizado);
    return carritoActualizado;
}

export function agregarAlCarrito(producto: Product): CartItem[] {
    const carrito = obtenerCarrito();
    const itemExistente = carrito.find((item) => item.id === producto.id);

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
    const contador = document.querySelector("#contador-carrito") as HTMLElement;
    if (!contador) return;

    const carrito = obtenerCarrito();
    const totalItems = carrito.reduce((acc, item) => acc + item.quantity, 0);

    contador.textContent = totalItems.toString();
}

// Init principal

function initCartPage(): void {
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
    guardarCarrito([]);
    renderizarCarrito([]);
    actualizarContadorCarrito();
});

    const lista = listaItems as HTMLElement;

    const carrito = obtenerCarrito();
    renderizarCarrito(carrito);

    lista.addEventListener("click", (e) => {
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
