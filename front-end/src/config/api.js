export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5050/api";

export const API_ROOT_URL = API_BASE_URL.replace(/\/api$/, "");
