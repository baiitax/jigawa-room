import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import * as SecureStore from 'expo-secure-store';
import CaptureScreen from './src/screens/CaptureScreen';
import IncidentScreen from './src/screens/IncidentScreen';

// Import our screens
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';

// Create the Stack Navigator
const Stack = createNativeStackNavigator();

export default function App() {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [initialRoute, setInitialRoute] = useState('Login');

  useEffect(() => {
    // Check if the user is already logged in when the app starts
    const checkUserAuthentication = async () => {
      try {
        const token = await SecureStore.getItemAsync('userToken');
        if (token) {
          // If a token exists, skip the Login screen
          setInitialRoute('Dashboard');
        }
      } catch (error) {
        console.error('Error checking secure storage:', error);
      } finally {
        // Tell the app to stop showing the loading spinner and render the router
        setIsCheckingAuth(false);
      }
    };

    checkUserAuthentication();
  }, []);

  // Display a loading spinner while checking the SecureStore
  if (isCheckingAuth) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#004B23" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName={initialRoute}
        screenOptions={{
          headerStyle: {
            backgroundColor: '#004B23', // Jigawa Green Header
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
            letterSpacing: 1,
          },
        }}
      >
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ headerShown: false }} // Hide header on Login screen
        />
        <Stack.Screen 
          name="Dashboard" 
          component={DashboardScreen} 
          options={{ 
            title: 'AGENT PORTAL',
            headerBackVisible: false, // Prevent swiping back to the Login screen
          }} 
        />
        <Stack.Screen 
            name="Capture" 
            component={CaptureScreen} 
            options={{ title: 'SUBMIT EC8A RESULT' }} 
            />
        <Stack.Screen 
          name="Incident"
          component={IncidentScreen}
          options={{ title: 'REPORT INCIDENT' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F6F8',
  },
});