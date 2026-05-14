import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { authService } from '../api/authService';
import { getPendingQueueCount, syncPendingQueue } from '../utils/offlineQueue';

export default function DashboardScreen({ navigation }) {
  const [pendingCount, setPendingCount] = useState(0);
  const [syncMessage, setSyncMessage] = useState('Ready to transmit field activity.');

  useEffect(() => {
    const refreshQueueState = async () => {
      const result = await syncPendingQueue();
      const latestCount = await getPendingQueueCount();

      setPendingCount(latestCount);
      setSyncMessage(
        result.synced > 0
          ? `${result.synced} queued item(s) synchronized.`
          : latestCount > 0
            ? `${latestCount} item(s) waiting for network recovery.`
            : 'Ready to transmit field activity.'
      );
    };

    refreshQueueState();
    const unsubscribe = navigation.addListener('focus', refreshQueueState);

    return unsubscribe;
  }, [navigation]);
  
  const handleLogout = async () => {
    // Unbind session and kick user back to login
    await authService.logout();
    navigation.replace('Login');
  };

  return (
    <View style={styles.container}>
      
      {/* Top Status Header */}
      <View style={styles.headerBox}>
        <Text style={styles.title}>AGENT HUB</Text>
        <View style={styles.statusBadge}>
          <Text style={styles.statusText}>🟢 Secure Connection Active</Text>
        </View>
        <Text style={styles.syncText}>{syncMessage}</Text>
        {pendingCount > 0 ? <Text style={styles.pendingText}>{pendingCount} item(s) queued for sync</Text> : null}
      </View>

      {/* Main Action Area */}
      <View style={styles.actionContainer}>
        
        {/* The Core Function: Capture Form */}
        <TouchableOpacity 
          style={styles.primaryButton} 
          onPress={() => navigation.navigate('Capture')}
        >
          <Text style={styles.primaryButtonText}>📷 CAPTURE EC8A</Text>
          <Text style={styles.primaryButtonSubText}>Upload Polling Unit Results</Text>
        </TouchableOpacity>

        {/* The SOS/Emergency Protocol */}
        <TouchableOpacity 
          style={styles.sosButton} 
          onPress={() => navigation.navigate('Incident')}
        >
          <Text style={styles.sosButtonText}>🚨 REPORT INCIDENT</Text>
          <Text style={styles.sosButtonSubText}>Violence, Delays, or Intimidation</Text>
        </TouchableOpacity>

      </View>
      
      {/* Footer / Danger Zone */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>LOGOUT</Text>
      </TouchableOpacity>

    </View>
  );
}

// Highly visible, accessible styling for outdoor field use
const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#F4F6F8',
    padding: 20,
    justifyContent: 'space-between' // Spreads header, actions, and footer out
  },
  headerBox: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  title: { 
    fontSize: 28, 
    fontWeight: '900', 
    color: '#004B23', // Jigawa Green
    letterSpacing: 1,
  },
  statusBadge: {
    backgroundColor: '#D1FAE5', // Light green background
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#34D399'
  },
  statusText: { 
    fontSize: 12, 
    color: '#065F46', 
    fontWeight: '700' 
  },
  syncText: {
    marginTop: 12,
    fontSize: 13,
    color: '#374151',
    fontWeight: '600',
    textAlign: 'center',
  },
  pendingText: {
    marginTop: 6,
    fontSize: 12,
    color: '#92400E',
    fontWeight: '700',
  },
  actionContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#004B23',
    paddingVertical: 30,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 6,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  primaryButtonSubText: {
    color: '#D4AF37', // Gold accent
    fontSize: 14,
    marginTop: 5,
    fontWeight: '600'
  },
  sosButton: {
    backgroundColor: '#DC2626', // High-alert Red
    paddingVertical: 25,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 6,
  },
  sosButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  sosButtonSubText: {
    color: '#FECACA',
    fontSize: 13,
    marginTop: 5,
    fontWeight: '500'
  },
  logoutButton: { 
    backgroundColor: '#E5E7EB', 
    padding: 15, 
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  logoutButtonText: { 
    color: '#4B5563', 
    fontWeight: 'bold',
    letterSpacing: 0.5,
  }
});