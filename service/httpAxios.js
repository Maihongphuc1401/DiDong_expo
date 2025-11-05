import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// const baseURL = "http://10.0.2.2:8000/api";
const baseURL = "http://172.20.10.9:8000/api";

const httpAxios = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// ⚡ Middleware request
httpAxios.interceptors.request.use(
  async (config) => {
    // Chỉ thêm token cho private API (user, order, etc.)
    if (config.url.startsWith("/user") || config.url.startsWith("/order")) {
      const token = await AsyncStorage.getItem("token");
      if (token) config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`📡 [${config.method?.toUpperCase()}] ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// ⚡ Middleware response
httpAxios.interceptors.response.use(
  (response) => {
    console.log("✅ Response:", response.data);
    return response;
  },
  (error) => {
    console.error("🔥 Lỗi response:", error.response?.data || error.message);
    if (error.response?.status === 401) AsyncStorage.removeItem("token");
    return Promise.reject(error);
  }
);

export default httpAxios;
