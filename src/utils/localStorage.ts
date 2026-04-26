import type { IUser } from "../types/IUser";

// ==========================
// SESIÓN (usuario logueado)
// ==========================
export const saveUser = (user: IUser) => {
  localStorage.setItem("userData", JSON.stringify(user));
};

export const getUser = (): IUser | null => {
  const data = localStorage.getItem("userData");
  return data ? JSON.parse(data) : null;
};

export const removeUser = () => {
  localStorage.removeItem("userData");
};

// ==========================
// USUARIOS (base de datos)
// ==========================
export const getUsers = (): IUser[] => {
  const data = localStorage.getItem("users");
  return data ? JSON.parse(data) : [];
};

export const saveUsers = (users: IUser[]) => {
  localStorage.setItem("users", JSON.stringify(users));
};