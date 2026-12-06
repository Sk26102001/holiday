import { api } from "./api";

export const auth = {
  getToken: () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("admin_token");
  },

  getUser: () => {
    if (typeof window === "undefined") return null;
    const user = localStorage.getItem("admin_user");
    return user ? JSON.parse(user) : null;
  },

  setAuth: (token, user) => {
    if (typeof window === "undefined") return;
    localStorage.setItem("admin_token", token);
    localStorage.setItem("admin_user", JSON.stringify(user));
  },

  clearAuth: () => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
  },

  isAuthenticated: () => {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("admin_token");
  },

  login: async (email, password) => {
    const res = await api.adminLogin(email, password);
    if (res.success && res.token) {
      auth.setAuth(res.token, res.admin);
    }
    return res;
  },

  logout: () => {
    auth.clearAuth();
    if (typeof window !== "undefined") {
      window.location.href = "/admin/login";
    }
  },

  verifyToken: async () => {
    const token = auth.getToken();
    if (!token) return false;
    try {
      const res = await api.getMe();
      if (res.success && res.admin) {
        auth.setAuth(token, res.admin);
        return true;
      }
      auth.clearAuth();
      return false;
    } catch {
      auth.clearAuth();
      return false;
    }
  },
};
