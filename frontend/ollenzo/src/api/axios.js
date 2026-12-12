import axios from "axios";

const api = axios.create({
  // In production, VITE_API_URL will be set to your Vercel backend URL + /api
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
});

export default api;