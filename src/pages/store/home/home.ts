import { checkAuthUser } from "../../../utils/auth";
import { mostrarUsuario } from "../../../utils/user";
import { PRODUCTS, getCategories } from "../../../data/data";
import type { Product, CartItem } from "../../../types/product";

// ── Variables de estado al nivel del módulo ──────────────────
let categoriaSeleccionada: number | null = null;
let textoBusqueda: string = "";

// ── Render de Productos ──────────────────────────────────────
function renderProductos(productos: Product[]): void {
  const contenedor = document.getElementById("productos") as HTMLElement | null;
  if (!contenedor) return;

  if (productos.length === 0) {
    contenedor.innerHTML = "<p>No se encontraron productos.</p>";
    return;
  }
  // Renderizamos los productos disponibles, 
  // asegurando que el precio se muestre con decimales incluso cuando el carrito esta vacio
  contenedor.innerHTML = productos.map((p) => `
    <div class="product-card">
      <img src="../../../../assets/${p.imagen}" alt="${p.nombre}" />
      <h3>${p.nombre}</h3>
      <p>${p.descripcion}</p>
      <p><strong>Precio:</strong> $${p.precio.toFixed(2)}</p>
      <p>${p.disponible ? "Disponible" : "No disponible"}</p>
      <button class="btn-agregar" data-id="${p.id}" data-disponible="${p.disponible}"
        ${!p.disponible ? 'aria-disabled="true"' : ""}>
        Agregar al carrito
      </button>
    </div>
  `).join("");
}

function obtenerCarrito(): CartItem[] {
  try {
    const data = localStorage.getItem("cart");
    return data ? (JSON.parse(data) as CartItem[]) : [];
  } catch (error) {
    console.error("Error al leer el carrito:", error);
    return [];
  }
}

function guardarCarrito(carrito: CartItem[]): void {
  localStorage.setItem("cart", JSON.stringify(carrito));
}

function agregarProductoAlCarrito(idProducto: number): void {
  const producto = PRODUCTS.find((p) => p.id === idProducto && !p.eliminado && p.disponible);
  if (!producto) return;

  const carrito = obtenerCarrito();
  const itemExistente = carrito.find((item) => item.id === producto.id);

  if (itemExistente) {
    itemExistente.quantity += 1;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      quantity: 1,
      imagen: producto.imagen,
    });
  }

  guardarCarrito(carrito);
  actualizarContadorCarritoHome();
}

function initAgregarAlCarrito(): void {
  const contenedor = document.getElementById("productos") as HTMLElement | null;
  if (!contenedor) return;

  contenedor.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const botonAgregar = target.closest(".btn-agregar") as HTMLButtonElement | null;
    if (!botonAgregar) return;

    const disponible = botonAgregar.dataset.disponible === "true";
    if (!disponible) {
      alert("Producto no disponible");
      return;
    }

    const id = Number(botonAgregar.dataset.id);
    if (Number.isNaN(id)) return;

    agregarProductoAlCarrito(id);
  });
}

// ── Filtros ──────────────────────────────────────────────────
function aplicarFiltros(): void {
  let resultado = PRODUCTS.filter((p) => !p.eliminado);

  if (categoriaSeleccionada !== null) {
    resultado = resultado.filter((p) =>
      p.categorias.some((c) => c.id === categoriaSeleccionada)
    );
  }

  if (textoBusqueda.trim() !== "") {
    resultado = resultado.filter((p) =>
      p.nombre.toLowerCase().includes(textoBusqueda.toLowerCase())
    );
  }

  renderProductos(resultado);
}

// ── Render de Categorías ─────────────────────────────────────
function renderCategorias(): void {
  const lista = document.getElementById("categorias") as HTMLElement | null;
  if (!lista) return;

  const categorias = getCategories();
  lista.innerHTML = `<li><a href="#" data-id="0">Todos los productos</a></li>`;

  categorias.forEach((categoria) => {
    const li = document.createElement("li");
    li.innerHTML = `<a href="#" data-id="${categoria.id}">${categoria.nombre}</a>`;
    lista.appendChild(li);
  });

  lista.addEventListener("click", (e) => {
    e.preventDefault();
    const target = e.target as HTMLElement;
    if (target.tagName !== "A") return;

    const id = Number(target.dataset.id);
    categoriaSeleccionada = id === 0 ? null : id;
    aplicarFiltros();
  });
}

// ── Búsqueda ─────────────────────────────────────────────────
function initBusqueda(): void {
  const input = document.getElementById("buscarProducto") as HTMLInputElement;
  const form = input?.closest("form");

  input?.addEventListener("input", () => {
    textoBusqueda = input.value;
    aplicarFiltros();
  });

  form?.addEventListener("submit", (e: Event) => {
    e.preventDefault();
  });
}

// ── Contador del carrito ─────────────────────────────────────
function actualizarContadorCarritoHome(): void {
  const contador = document.querySelector("#contador-carrito") as HTMLElement | null;
  if (!contador) return;

  try {
    const carrito = obtenerCarrito();
    const totalItems = carrito.reduce((acc, item) => acc + item.quantity, 0);
    contador.textContent = totalItems.toString();
  } catch (error) {
    console.error("Error al leer el carrito:", error);
    contador.textContent = "0";
  }
}

// ── Init ─────────────────────────────────────────────────────
const initPage = () => {
  checkAuthUser(
    "/src/pages/auth/login/login.html",
    "/src/pages/admin/home/home.html",
    "client"
  );

  renderCategorias();
  renderProductos(PRODUCTS.filter((p) => !p.eliminado));
  initAgregarAlCarrito();
  initBusqueda();
  mostrarUsuario();
  actualizarContadorCarritoHome();

// Sacamos el botón de logout ya que lo pasó a manejar mostrarUsuario()

/*  const buttonLogout = document.getElementById("logoutButton") as HTMLButtonElement | null;
  buttonLogout?.addEventListener("click", () => {
    logout();
  }); */
};

initPage();
