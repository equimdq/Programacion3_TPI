import type { Rol} from "./Rol";

export interface IUser {
  email: string;
  password: string; //Agregamos el campo password
  loggedIn: boolean;
  role: Rol;
}
