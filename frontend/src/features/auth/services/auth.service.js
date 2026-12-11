import api from "../lib/axios";

export const authService = {
  // Register: لا يرجع Token
  register: async (data) => {
    const response = await api.post("/auth/register", data);
    return response.data;
  },

  // Verify: يرجع Token + User
  verifyEmail: async (data) => {
    const response = await api.post("/auth/verify-email", data);
    return response.data;
  },

  // Resend verification code
  resendVerification: async (email) => {
    const response = await api.post("/auth/resend-verification", {
      email,
    });

    return response.data;
  },

  // Login: يرجع Token + User
  login: async (data) => {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  // Current authenticated user
  me: async () => {
    const response = await api.get("/auth/me");
    return response.data;
  },

  // Logout
  logout: async () => {
    const response = await api.post("/auth/logout");
    return response.data;
  },
};