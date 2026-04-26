import { getUsers, saveUsers } from "../../../utils/localStorage";
import type { IUser } from "../../../types/IUser";
import { navigate } from "../../../utils/navigate";

const formulario = document.getElementById("form") as HTMLFormElement;
const inputEmail = document.getElementById("email") as HTMLInputElement;
const inputPassword = document.getElementById("password") as HTMLInputElement;

// Se carga el evento submit del formulario
formulario.addEventListener("submit", (e: SubmitEvent) => {
    // Se previene que se recargue la página al enviar el formulario
    e.preventDefault();

    // Se obtienen los valores de los campos email y password
    const email = inputEmail.value.trim().toLowerCase();
    const password = inputPassword.value;

  // Se obtiene la lista de usuarios registrados desde el localStorage
    const usuarios: IUser[] = getUsers();

  // Verificar si el usuario ya existe
    const usuarioExistente = usuarios.find((u) => u.email === email);
    if (usuarioExistente) {
        alert("El usuario ya existe");
        return;
    }

  // Se crea un nuevo objeto de usuario con los datos ingresados
    const nuevoUsuario: IUser = {
        email,
        password,
        loggedIn: false,
        role: "client",
    };

    console.log("Formulario enviado");

    usuarios.push(nuevoUsuario);
    saveUsers(usuarios);

    alert("Registro exitoso. Ahora puedes iniciar sesión.");
    navigate("/src/pages/auth/login/login.html");
});
