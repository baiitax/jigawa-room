import apiClient from './client';
import * as Application from 'expo-application';
import { Platform } from 'react-native';
import { storage } from '../utils/storage';

export const authService = {
  
  /**
   * Logs the agent in and binds their device UUID
   */
  login: async (agentId, pin) => {
    try {
      // 1. Extract the unique Hardware UUID
      let deviceUuid;
      if (Platform.OS === 'android') {
        deviceUuid = Application.getAndroidId() || `android-${agentId}`;
      } else if (Platform.OS === 'ios') {
        deviceUuid = await Application.getIosIdForVendorAsync();
      } else {
        // Web/desktop fallback keeps backend validation satisfied.
        deviceUuid = `web-${agentId}`;
      }

      // 2. Send payload to Laravel
      const response = await apiClient.post('/auth/login', {
        agent_id: agentId,
        pin: pin,
        device_uuid: deviceUuid,
      });

      // 3. Save the token securely in encrypted storage
      if (response.data.status === 'success') {
        const token = response.data.data.token;
        const user = response.data.data.user;
        
        await storage.setItem('userToken', token);
        await storage.setItem('userData', JSON.stringify(user));
        
        return user;
      }
    } catch (error) {
      // Handle the "Security Breach" or "Invalid Credentials" errors from Laravel
      if (error.response) {
        throw new Error(error.response.data.message);
      }

      if (error.code === 'ECONNABORTED') {
        throw new Error('Request timed out. Verify API URL/network and try again.');
      }

      if (error.request) {
        throw new Error('Cannot reach API server. Check EXPO_PUBLIC_API_URL or ensure backend is running on your LAN IP.');
      }

      throw new Error(error.message || 'Network error. Please check your connection.');
    }
  },

  getStoredUser: async () => {
    const rawUser = await storage.getItem('userData');
    return rawUser ? JSON.parse(rawUser) : null;
  },

  /**
   * Logs the agent out and removes local data
   */
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      console.log('API logout failed, clearing local storage anyway.');
    } finally {
      await storage.removeItem('userToken');
      await storage.removeItem('userData');
    }
  }
};