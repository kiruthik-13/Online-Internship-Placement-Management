import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Change to your PC's LAN IP when testing on a real phone (e.g. http://192.168.1.5:5001/api)
export const API_BASE_URL = "http://10.0.2.2:5001/api";

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
