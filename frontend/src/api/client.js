import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const handleResponseError = (error) => {
  const status = error.response?.status;
  const url = error.config?.url || "";
  const isLoginAttempt = url.includes("/auth/login") || url.includes("/auth/register");

  // An expired or invalid session should clear local auth state and let
  // ProtectedRoute send the user back to the login screen.
  if (status === 401 && !isLoginAttempt) {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("auth:unauthorized"));
  }

  return Promise.reject(error);
};

api.interceptors.response.use((response) => response, handleResponseError);

export default api;
