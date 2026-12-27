import api from "./api";
import { User, Entry, Expense } from "../types";

const userService = {
  register: async (
    name: string,
    email: string,
    password: string
  ): Promise<{ message: string }> => {
    const response = await api.post("/api/auth/register", {
      name,
      email,
      password,
    });
    return response.data;
  },

  login: async (
    email: string,
    password: string
  ): Promise<{
    accessToken: string;
    user: User;
  }> => {
    const response = await api.post("/api/auth/login", {
      email,
      password,
    });
    return response.data;
  },

  getDashboard: async (
    userId: string,
    filters?: { month?: string; title?: string; category?: string }
  ): Promise<{
    user: User;
    entries: Entry[];
    expenses: Expense[];
  }> => {
    const response = await api.get(`/api/users/${userId}/dashboard`, {
      params: filters,
    });
    return response.data;
  },
};

export default userService;
