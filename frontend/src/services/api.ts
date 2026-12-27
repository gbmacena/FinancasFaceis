import axios from "axios";
import { toast } from "sonner";
import { getItem, removeItem } from "@/utils/storage";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"; // Use env var com fallback

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const isAuthRoute =
    config.url?.includes("/auth/login") ||
    config.url?.includes("/auth/register");

  if (!isAuthRoute && typeof window !== "undefined") {
    const token = getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const isAuthRoute =
        error.config?.url?.includes("/auth/login") ||
        error.config?.url?.includes("/auth/register");

      if (!isAuthRoute) {
        // Com id: duas buscas recusadas juntas mostram um aviso só.
        toast.error("Sua sessão terminou. Entre de novo para ver o extrato.", {
          id: "sessao",
        });
        removeItem("accessToken");
        removeItem("user");

        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  },
);

export default api;
