import { checkAuthUser } from "../../../utils/auth";
import { mostrarUsuario } from "../../../utils/user";
import { PRODUCTS, getCategories } from "../../../data/data";
import type { Product, CartItem } from "../../../types/product";


let categoriaSeleccionada: number | null = null;
let textoBusqueda: string = "";

function actualizarTituloProductos(): void {
  const titulo = document.getElementById("titulo-productos");
  if (!titulo) return;

  if (categoriaSeleccionada === null) {
    titulo.textContent = "Todos los productos";
    return;
  }

  const categoria = getCategories().find((c) => c.id === categoriaSeleccionada);
  titulo.textContent = categoria ? `Categoria: ${categoria.nombre}` : "Productos";
}

/* Render de productos

1) recibe productos
2) genera HTML dinámicamente
3) renderiza las tarjetas
4) muestra disponibilidad
5) agrega botones

*/
function renderProductos(productos: Product[]): void {
  const contenedor = document.getElementById("productos");
  if (!contenedor) return;

  if (productos.length === 0) { 
    contenedor.innerHTML = "<p>No se encontraron productos.</p>"; // mostramos si el array está vacio
    return;
  }
  // Construimos una tarjeta por producto. El data-id nos permite saber despues
  // que producto se quiso agregar sin crear un listener para cada boton.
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
    // El carrito se persiste en localStorage para conservarlo al cambiar de pagina.
    const data = localStorage.getItem("cart");
    return data ? (JSON.parse(data) as CartItem[]) : [];
  } catch (error) {
    // Si el JSON guardado esta corrupto, evitamos romper la pagina y arrancamos vacio.
    console.error("Error al leer el carrito:", error);
    return [];
  }
}

function guardarCarrito(carrito: CartItem[]): void {
  localStorage.setItem("cart", JSON.stringify(carrito));
}

function agregarProductoAlCarrito(idProducto: number): void {

  // Validamos que el producto exista, no este eliminado y pueda comprarse.
  const producto = PRODUCTS.find((p) => p.id === idProducto && !p.eliminado && p.disponible);
  if (!producto) return;

  const carrito = obtenerCarrito();
  const itemExistente = carrito.find((item) => item.id === producto.id);

  // Si el producto ya estaba en el carrito, solo aumentamos su cantidad.
  // Si no estaba, agregamos un nuevo item con la informacion necesaria para el carrito.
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
  const contenedor = document.getElementById("productos");
  if (!contenedor) return;

  // Usamos delegacion de eventos porque las tarjetas se vuelven a renderizar
  // cuando cambian los filtros, y asi el listener sigue funcionando.
  contenedor.addEventListener("click", (e) => {
    const target = e.target as HTMLElement; // Tratar target como HTML nos permite habilitar closest.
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

// Filtros
function aplicarFiltros(): void {
  // Primero quitamos productos eliminados y luego aplicamos los filtros activos.
  let resultado = PRODUCTS.filter((p) => !p.eliminado);
  actualizarTituloProductos();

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

// Render de categorias
function renderCategorias(): void {
  const lista = document.getElementById("categorias");
  if (!lista) return;

  const categorias = getCategories();
  lista.innerHTML = `<li><a href="#" data-id="0">Todos los productos</a></li>`;

  categorias.forEach((categoria) => {
    const li = document.createElement("li");
    li.innerHTML = `<a href="#" data-id="${categoria.id}">${categoria.nombre}</a>`;
    lista.appendChild(li);
  });

  // Al elegir una categoria, actualizamos el estado y volvemos a renderizar
  // la lista de productos con los filtros actuales.
  lista.addEventListener("click", (e) => {
    e.preventDefault();
    const target = e.target as HTMLElement;
    if (target.tagName !== "A") return;

    const id = Number(target.dataset.id);
    categoriaSeleccionada = id === 0 ? null : id;
    aplicarFiltros();
  });
}

// Busqueda
function initBusqueda(): void {
  const input = document.getElementById("buscarProducto") as HTMLInputElement;
  const form = input?.closest("form");

  // Cada cambio en el input actualiza el texto de busqueda y recalcula productos.
  input?.addEventListener("input", () => {
    textoBusqueda = input.value;
    aplicarFiltros();
  });

  // Evitamos que el form recargue la pagina al presionar Enter.
  form?.addEventListener("submit", (e: Event) => {
    e.preventDefault();
  });
}

// Contador del carrito
function actualizarContadorCarritoHome(): void {
  const contador = document.querySelector("#contador-carrito");
  if (!contador) return;

  try {
    const carrito = obtenerCarrito();
    // Sumamos cantidades, no productos distintos: 2 unidades del mismo item cuentan como 2.
    const totalItems = carrito.reduce((acc, item) => acc + item.quantity, 0);
    contador.textContent = totalItems.toString();
  } catch (error) {
    console.error("Error al leer el carrito:", error);
    contador.textContent = "0";
  }
}

// Init
const initPage = () => {
  // Antes de mostrar la tienda, validamos que el usuario sea cliente.
  checkAuthUser(
    "/src/pages/auth/login/login.html",
    "/src/pages/admin/home/home.html",
    "client"
  );

  renderCategorias();
  aplicarFiltros();
  initAgregarAlCarrito();
  initBusqueda();
  mostrarUsuario();
  actualizarContadorCarritoHome();

// Sacamos el boton de logout ya que lo paso a manejar mostrarUsuario()

/*  const buttonLogout = document.getElementById("logoutButton") as HTMLButtonElement | null;
  buttonLogout?.addEventListener("click", () => {
    logout();
  }); */
};

initPage();
