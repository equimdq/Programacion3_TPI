import { logout } from "./auth";

export function mostrarUsuario(): void {
    const userInfo = document.querySelector("#user-info");
    const panelAdmin = document.getElementById("panel-admin");

    if (!userInfo) return;

    const userData = localStorage.getItem("userData"); //  cambiado de "user" a "userData" (debug)
    if (!userData) {
    userInfo.textContent = "";
    return;
    }

    const user = JSON.parse(userData);

    userInfo.innerHTML = `
    <span>Bienvenido, <strong>${user.email}</strong></span>
    <button id="logoutButton">Cerrar sesión</button>
    `;

    document.getElementById("logoutButton")?.addEventListener("click", () => {
    logout();
});

    if (panelAdmin && user.role !== "admin") {
    panelAdmin.style.display = "none";
    }
}
