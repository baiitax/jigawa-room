import apiClient from './client';
import * as SecureStore from 'expo-secure-store';
import * as Application from 'expo-application';
import { Platform } from 'react-native';

export const authService = {
  
  /**
   * Logs the agent in and binds their device UUID
   */
  login: async (agentId, pin) => {
    try {
      // 1. Extract the unique Hardware UUID
      let deviceUuid;
      if (Platform.OS === 'android') {
        deviceUuid = Application.getAndroidId();
      } else {
        deviceUuid = await Application.getIosIdForVendorAsync();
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
        
        await SecureStore.setItemAsync('userToken', token);
        await SecureStore.setItemAsync('userData', JSON.stringify(user));
        
        return user;
      }
    } catch (error) {
      // Handle the "Security Breach" or "Invalid Credentials" errors from Laravel
      if (error.response) {
        throw new Error(error.response.data.message);
      }
      throw new Error('Network error. Please check your connection.');
    }
  },

  getStoredUser: async () => {
    const rawUser = await SecureStore.getItemAsync('userData');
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
      await SecureStore.deleteItemAsync('userToken');
      await SecureStore.deleteItemAsync('userData');
    }
  }
};