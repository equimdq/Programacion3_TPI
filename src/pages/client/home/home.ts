// Bloque de Importaciones

import { checkAuthUser, logout } from "../../../utils/auth";
import { obtenerCarrito, renderizarCarrito, eliminarDelCarrito, actualizarContadorCarrito } from "../../store/cart/cart";

// Bloque Init principal

const initPage = () => {
  console.log("inicio de pagina");

  // Autenticación y redirección según rol
  checkAuthUser(
    "/src/pages/auth/login/login.html",
    "/src/pages/admin/home/home.html",
    "client"
  );



  //Elementos del DOM
  const btnCarrito = document.querySelector("#btn-carrito"); // Botón para mostrar el carrito
  const carritoContainer = document.querySelector("#carrito-container"); // Contenedor del carrito
  const listaItems = document.querySelector("#carrito-items"); // Contenedor donde se renderizan los items del carrito

  // Verificación de elementos del DOM
  if (!btnCarrito || !carritoContainer || !listaItems) {
    console.error("Error: no se encontraron elementos del DOM");
    return;
  }

  //Casting a los elementos a tipos específicos para evitar errores de tipo
  const btn = btnCarrito as HTMLElement;
  const container = carritoContainer as HTMLElement;
  const lista = listaItems as HTMLElement;

actualizarContadorCarrito();

  //Evento carrito
  btn.addEventListener("click", () => {
    if (container.style.display === "none" || container.style.display === "") { // Si el carrito está oculto, mostrarlo
      container.style.display = "flex"; 

      const carrito = obtenerCarrito();
      renderizarCarrito(carrito);
    } else {
      container.style.display = "none";
    }
  });

  // Evento eliminar
  lista.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;

    // Verificar si el botón clickeado es un botón de eliminar
    if (target.matches(".eliminar-item")) {
      const id = Number(target.dataset.id);
      const carritoActualizado = eliminarDelCarrito(id);
      renderizarCarrito(carritoActualizado);
    }
  });

  // Logout
  const buttonLogout = document.getElementById("logoutButton") as HTMLButtonElement;

  buttonLogout?.addEventListener("click", () => {
    console.log("CLICK logout");
    logout();
  });
};

initPage();