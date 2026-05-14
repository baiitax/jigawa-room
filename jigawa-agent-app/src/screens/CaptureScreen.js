import React, { useState, useRef, useEffect } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, 
  Image, Alert, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform 
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { submitElectionSubmission } from '../api/fieldService';

export default function CaptureScreen({ navigation }) {
  // Hardware Permissions
  const [permission, requestPermission] = useCameraPermissions();
  const [locationPermission, setLocationPermission] = useState(null);
  
  // Capture State
  const cameraRef = useRef(null);
  const [imageUri, setImageUri] = useState(null);
  const [gpsLocation, setGpsLocation] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    polling_unit_name: '',
    registered_voters: '',
    accredited_voters: '',
    party_a_votes: '',
    party_b_votes: '',
  });

  // Request Location permissions on mount
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
    })();
  }, []);

  if (!permission || locationPermission === null) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#004B23" /></View>;
  }

  if (!permission.granted || !locationPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Camera and Location permissions are strictly required for validation.</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permissions</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Handle snapping the photo and grabbing GPS
  const takePicture = async () => {
    if (cameraRef.current) {
      setIsCapturing(true);
      try {
        // 1. Take Photo
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
        setImageUri(photo.uri);

        // 2. Lock GPS Coordinates exactly when the photo is taken
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        setGpsLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude
        });

      } catch {
        Alert.alert('Capture Error', 'Failed to capture EC8A evidence.');
      } finally {
        setIsCapturing(false);
      }
    }
  };

  const handleRetake = () => {
    setImageUri(null);
    setGpsLocation(null);
  };

  const submitEC8A = async () => {
    // Basic Validation
    if (!imageUri || !gpsLocation) {
      Alert.alert('Missing Evidence', 'Capture the EC8A image before sending the result.');
      return;
    }

    if (!formData.polling_unit_name || !formData.registered_voters || !formData.accredited_voters || !formData.party_a_votes || !formData.party_b_votes) {
      Alert.alert('Incomplete Form', 'Please fill in all mandatory fields.');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitElectionSubmission({
        electionData: formData,
        gpsLocation,
        imageUri,
      });

      Alert.alert(
        result.queued ? 'Submission Queued' : 'Success',
        result.queued
          ? 'The EC8A result was saved locally and will sync automatically when the network stabilizes.'
          : 'EC8A transmitted to the War Room for verification.'
      );
      navigation.goBack();
    } catch (error) {
      Alert.alert('Transmission Error', error.message || 'Failed to submit.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // UI STATE 1: CAMERA VIEWFINDER (Evidence not yet captured)
  if (!imageUri) {
    return (
      <View style={styles.container}>
        <CameraView style={styles.camera} ref={cameraRef} facing="back">
          <View style={styles.cameraOverlay}>
            <View style={styles.guidelineBox} />
            <Text style={styles.cameraInstruction}>Align the EC8A form inside the frame</Text>
            
            <TouchableOpacity 
              style={styles.captureButton} 
              onPress={takePicture}
              disabled={isCapturing}
            >
              {isCapturing ? <ActivityIndicator color="#FFF" /> : <View style={styles.captureInner} />}
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }

  // UI STATE 2: DATA ENTRY FORM (Evidence captured)
  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : null}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Evidence Preview */}
        <View style={styles.previewContainer}>
          <Image source={{ uri: imageUri }} style={styles.previewImage} />
          <View style={styles.gpsTag}>
            <Text style={styles.gpsText}>🔒 GPS LOCKED: {gpsLocation.latitude.toFixed(4)}, {gpsLocation.longitude.toFixed(4)}</Text>
          </View>
          <TouchableOpacity style={styles.retakeButton} onPress={handleRetake}>
            <Text style={styles.retakeText}>RETAKE PHOTO</Text>
          </TouchableOpacity>
        </View>

        {/* Data Transcription Form */}
        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>TRANSCRIBE RESULTS</Text>

          <Text style={styles.label}>Polling Unit Name / Code</Text>
          <TextInput 
            style={styles.input} 
            placeholder="e.g. PU 004 Kazaure Primary"
            value={formData.polling_unit_name}
            onChangeText={(text) => setFormData({...formData, polling_unit_name: text})}
          />

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Reg. Voters</Text>
              <TextInput style={styles.input} keyboardType="numeric" 
                value={formData.registered_voters}
                onChangeText={(text) => setFormData({...formData, registered_voters: text})} />
            </View>
            <View style={styles.halfInput}>
              <Text style={styles.label}>Accredited</Text>
              <TextInput style={styles.input} keyboardType="numeric" 
                value={formData.accredited_voters}
                onChangeText={(text) => setFormData({...formData, accredited_voters: text})} />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.halfInput}>
              <Text style={styles.label}>PARTY A (Votes)</Text>
              <TextInput style={styles.input} keyboardType="numeric" 
                value={formData.party_a_votes}
                onChangeText={(text) => setFormData({...formData, party_a_votes: text})} />
            </View>
            <View style={styles.halfInput}>
              <Text style={styles.label}>PARTY B (Votes)</Text>
              <TextInput style={styles.input} keyboardType="numeric" 
                value={formData.party_b_votes}
                onChangeText={(text) => setFormData({...formData, party_b_votes: text})} />
            </View>
          </View>

          <TouchableOpacity style={styles.submitButton} onPress={submitEC8A} disabled={isSubmitting}>
            {isSubmitting ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>SECURE TRANSMIT TO WAR ROOM</Text>}
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F8' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  errorText: { fontSize: 16, color: '#8B0000', textAlign: 'center', marginBottom: 20 },
  
  // Camera Styles
  camera: { flex: 1 },
  cameraOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 40 },
  guidelineBox: { width: '85%', height: '60%', borderWidth: 2, borderColor: '#D4AF37', borderStyle: 'dashed', position: 'absolute', top: '15%' },
  cameraInstruction: { color: '#FFF', fontSize: 16, fontWeight: 'bold', marginBottom: 30, backgroundColor: 'rgba(0,0,0,0.6)', padding: 10, borderRadius: 8 },
  captureButton: { width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  captureInner: { width: 65, height: 65, borderRadius: 35, backgroundColor: '#FFF' },

  // Form Styles
  scrollContent: { paddingBottom: 40 },
  previewContainer: { backgroundColor: '#000' },
  previewImage: { width: '100%', height: 250, resizeMode: 'contain' },
  gpsTag: { backgroundColor: '#004B23', padding: 8, alignItems: 'center' },
  gpsText: { color: '#D4AF37', fontWeight: 'bold', fontSize: 12 },
  retakeButton: { position: 'absolute', top: 10, right: 10, backgroundColor: 'rgba(0,0,0,0.7)', padding: 10, borderRadius: 5 },
  retakeText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },

  formContainer: { padding: 20, backgroundColor: '#FFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, marginTop: -15 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#004B23', marginBottom: 20, borderBottomWidth: 1, borderColor: '#EEE', paddingBottom: 10 },
  label: { fontSize: 12, fontWeight: '700', color: '#555', marginBottom: 5 },
  input: { backgroundColor: '#F9FAFB', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8, padding: 15, fontSize: 16, marginBottom: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  halfInput: { width: '48%' },
  
  submitButton: { backgroundColor: '#004B23', padding: 18, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  button: { backgroundColor: '#004B23', padding: 15, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },
});