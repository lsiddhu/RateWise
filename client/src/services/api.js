import axios from "axios";
const api = axios.create({ baseURL: "/api", withCredentials: true });
api.interceptors.response.use(
  (r) => r,
  (e) => Promise.reject(e.response?.data?.error || "Something went wrong"),
);
export default api;
