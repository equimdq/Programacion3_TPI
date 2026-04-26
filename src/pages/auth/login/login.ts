import { getUsers, saveUser } from "../../../utils/localStorage";
import type { IUser } from "../../../types/IUser";
import { navigate } from "../../../utils/navigate";

// Se obtienen los elementos del formulario y los campos de email y password
const formulario = document.getElementById("form") as HTMLFormElement | null;
const inputEmail = document.getElementById("email") as HTMLInputElement;
const inputPassword = document.getElementById("password") as HTMLInputElement;
const errorMessage = document.querySelector(".error-message") as HTMLParagraphElement | null;

const clearError = () => {
  if (errorMessage) {
    errorMessage.textContent = "";
    errorMessage.style.display = "none";
  }
};

const setError = (message: string) => {
  if (errorMessage) {
    errorMessage.textContent = message;
    errorMessage.style.display = "block";
  } else {
    alert(message);
  }
};

inputEmail?.addEventListener("input", clearError);
inputPassword?.addEventListener("input", clearError);

formulario?.addEventListener("submit", (e: SubmitEvent) => {
  e.preventDefault();

  const email = inputEmail.value.trim().toLowerCase();
  const password = inputPassword.value;

  if (!email || !password) {
    setError("Completa todos los campos");
    return;
  }

  const usuarios: IUser[] = getUsers() || [];

  const usuarioEncontrado = usuarios.find(
    (u) => u.email === email && u.password === password
  );

  if (!usuarioEncontrado) {
    setError("Credenciales incorrectas");
    return;
  }

  const usuarioSesion: IUser = {
    ...usuarioEncontrado,
    loggedIn: true,
  };

  console.log("Usuarios:", usuarios);
  console.log("Email ingresado:", email);

  saveUser(usuarioSesion);

  localStorage.getItem("user")

  navigate("../../store/home/home.html");
});
