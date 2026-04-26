import { checkAuthUser, logout } from "../../../utils/auth";

const buttonLogout = document.getElementById(
  "logoutButton"
) as HTMLButtonElement;
buttonLogout?.addEventListener("click", () => {
  logout();
});


const initPage = () => {
  console.log("inicio de pagina");
  checkAuthUser(
    "/src/pages/auth/login/login.html", // si no hay usuario, redirige a login
    "/src/pages/client/home/home.html", // si el usuario no tiene el rol necesario, redirige a home de client
    "admin" // rol necesario para acceder a esta página
  );
};
initPage();
