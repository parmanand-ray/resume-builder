// Axios instance — har request me token khud lag jaata hai,
// aur 401 aane pe user ko logout kar diya jaata hai.
import axios from "axios";

const api = axios.create({
  // Khaali ho to same-origin (server hi client serve kar raha hai / vite proxy)
  baseURL: import.meta.env.VITE_BASE_URL || "",
  timeout: 60000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 401 pe ek custom event — App.jsx ise sun ke logout karta hai (circular import se bachne ke liye)
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error?.config?.url || "";
    if (error?.response?.status === 401 && !url.includes("/api/users/login") && !url.includes("/api/users/register")) {
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  },
);

// Error se user ko dikhane layak message nikaalo
export const errorMessage = (error, fallback = "Kuch galat ho gaya, dobara try karo") => {
  if (error?.code === "ECONNABORTED") return "Server response me bahut time lag raha hai";
  if (!error?.response) return "Server se connect nahi ho paaye — internet ya server check karo";
  return error.response.data?.message || fallback;
};

export default api;
