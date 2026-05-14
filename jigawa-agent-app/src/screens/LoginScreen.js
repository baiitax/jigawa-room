import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  ActivityIndicator, 
  Alert,
} from 'react-native';

// Import our secure authentication service
import { authService } from '../api/authService';
import apiClient from '../api/client';

export default function LoginScreen({ navigation }) {
  const [agentId, setAgentId] = useState('');
  const [pin, setPin] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async () => {
    // 1. Basic Validation
    if (!agentId || !pin) {
      setErrorMessage('');
      Alert.alert('Validation Error', 'Please enter both your Agent ID and PIN.');
      return;
    }
    if (pin.length < 6) {
      setErrorMessage('');
      Alert.alert('Validation Error', 'Your PIN must be 6 digits.');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);

    try {
      // 2. Call the Auth Service (this handles the Device UUID locking automatically)
      // We format the Agent ID to be uppercase automatically before sending
      const user = await authService.login(agentId.toUpperCase(), pin);
      
      // 3. Success! Navigate to the main dashboard
      Alert.alert('Authentication Success', `Welcome, ${user.name}`);
      navigation.replace('Dashboard');
      
    } catch (error) {
      // 4. Handle Errors (e.g., Wrong PIN, or Device UUID mismatch)
      setErrorMessage(error.message);
      Alert.alert('Authentication Failed', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.formContainer}>
        
        {/* Header Section */}
        <View style={styles.header}>
          <Text style={styles.title}>JIGAWA STATE</Text>
          <Text style={styles.subtitle}>ELECTION COMMAND SYSTEM</Text>
          <View style={styles.divider} />
          <Text style={styles.instruction}>Ward Agent Secure Login</Text>
        </View>

        {/* Input Section */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>AGENT ID</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. JIG-KAZ-014"
            placeholderTextColor="#999"
            value={agentId}
            onChangeText={setAgentId}
            autoCapitalize="characters"
            autoCorrect={false}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>6-DIGIT PIN</Text>
          <TextInput
            style={styles.input}
            placeholder="******"
            placeholderTextColor="#999"
            value={pin}
            onChangeText={setPin}
            secureTextEntry
            keyboardType="number-pad"
            maxLength={6}
          />
        </View>

        {/* Security Warning */}
        <View style={styles.securityNote}>
          <Text style={styles.securityText}>
            🔒 This device will be permanently locked to your Agent ID upon your first successful login.
          </Text>
        </View>

        <Text style={styles.endpointText}>API: {apiClient.defaults.baseURL}</Text>

        {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

        {/* Login Button */}
        <TouchableOpacity 
          style={styles.button} 
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>AUTHENTICATE</Text>
          )}
        </TouchableOpacity>

      </View>
    </KeyboardAvoidingView>
  );
}

// Styling for a professional, commanding look
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F8',
    justifyContent: 'center',
  },
  formContainer: {
    marginHorizontal: 25,
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#004B23', // Nigerian/Jigawa Green theme
    letterSpacing: 1.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#333333',
    fontWeight: '600',
    marginTop: 4,
  },
  divider: {
    height: 3,
    width: 50,
    backgroundColor: '#D4AF37', // Gold accent
    marginVertical: 15,
  },
  instruction: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#555',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  input: {
    height: 50,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 15,
    fontSize: 16,
    color: '#111',
    fontWeight: '600',
  },
  securityNote: {
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 8,
    marginBottom: 25,
  },
  securityText: {
    fontSize: 12,
    color: '#92400E',
    textAlign: 'center',
    fontWeight: '500',
  },
  endpointText: {
    fontSize: 11,
    color: '#6B7280',
    marginBottom: 10,
    textAlign: 'center',
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    marginBottom: 12,
    textAlign: 'center',
    fontWeight: '600',
  },
  button: {
    height: 55,
    backgroundColor: '#004B23',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});