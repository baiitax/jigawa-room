import axios from 'axios';
import Constants from 'expo-constants';
import { storage } from '../utils/storage';

const configuredBaseUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
const appConfigBaseUrl = Constants.expoConfig?.extra?.apiUrl?.trim?.();

function isLocalHost(host) {
  return host === 'localhost' || host === '127.0.0.1' || host === '0.0.0.0';
}

function resolveFallbackBaseUrl() {
  // Expo host URI is usually like: 192.168.1.50:8081
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost ||
    '';

  const host = hostUri.split(':')[0];
  if (host && !isLocalHost(host)) {
    return `http://${host}:8000/api/v1`;
  }

  if (appConfigBaseUrl && !appConfigBaseUrl.includes('api.example.com')) {
    return appConfigBaseUrl;
  }

  // Android emulator loopback. Real devices should use EXPO_PUBLIC_API_URL or hostUri above.
  return 'http://10.0.2.2:8000/api/v1';
}

const BASE_URL = configuredBaseUrl || resolveFallbackBaseUrl();

const isDevelopment = typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV !== 'production';

if (!isDevelopment && !BASE_URL.startsWith('https://')) {
  throw new Error('EXPO_PUBLIC_API_URL must use HTTPS in production builds.');
}

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Intercept requests to attach the secure Sanctum token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await storage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;