import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const configuredBaseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
const fallbackBaseUrl = 'http://10.0.2.2:8000/api/v1';
const BASE_URL = configuredBaseUrl || fallbackBaseUrl;

const isDevelopment = typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV !== 'production';

if (!isDevelopment && !BASE_URL.startsWith('https://')) {
  throw new Error('EXPO_PUBLIC_API_URL must use HTTPS in production builds.');
}

const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Intercept requests to attach the secure Sanctum token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;