import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';

import { submitIncidentReport } from '../api/fieldService';

const INCIDENT_TYPES = [
  { label: 'Violence', value: 'violence' },
  { label: 'Material Delay', value: 'material_delay' },
  { label: 'Intimidation', value: 'intimidation' },
  { label: 'Other', value: 'other' },
];

export default function IncidentScreen({ navigation }) {
  const [cameraPermission] = useCameraPermissions();
  const [locationPermission, setLocationPermission] = useState(null);
  const [isCapturingEvidence, setIsCapturingEvidence] = useState(false);
  const [gpsLocation, setGpsLocation] = useState(null);
  const [evidenceUri, setEvidenceUri] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [incidentData, setIncidentData] = useState({
    type: 'violence',
    description: '',
  });

  const cameraRef = useRef(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
    })();
  }, []);

  const captureEvidence = async () => {
    if (!cameraRef.current) {
      return;
    }

    setIsCapturing(true);

    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });

      setEvidenceUri(photo.uri);
      setGpsLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      setIsCapturingEvidence(false);
    } catch {
      Alert.alert('Capture Error', 'Unable to capture incident evidence right now.');
    } finally {
      setIsCapturing(false);
    }
  };

  const submitIncident = async () => {
    if (!locationPermission) {
      Alert.alert('Location Required', 'Location access is required before reporting an incident.');
      return;
    }

    if (!incidentData.description.trim()) {
      Alert.alert('Missing Details', 'Please describe what happened before sending the incident.');
      return;
    }

    setIsSubmitting(true);

    try {
      const location = gpsLocation || await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const coords = gpsLocation || {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      const result = await submitIncidentReport({
        incidentData,
        gpsLocation: coords,
        evidenceUri,
      });

      Alert.alert(
        result.queued ? 'Incident Queued' : 'Incident Sent',
        result.queued
          ? 'The report was saved locally and will sync automatically when the network stabilizes.'
          : 'The War Room has received this incident report.'
      );

      navigation.goBack();
    } catch (error) {
      Alert.alert('Incident Failed', error.message || 'Unable to submit the incident report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!cameraPermission || locationPermission === null) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#B91C1C" /></View>;
  }

  if (isCapturingEvidence) {
    return (
      <View style={styles.container}>
        <CameraView style={styles.camera} ref={cameraRef} facing="back">
          <View style={styles.cameraOverlay}>
            <Text style={styles.cameraInstruction}>Capture any visible evidence for the War Room.</Text>
            <TouchableOpacity style={styles.captureButton} onPress={captureEvidence} disabled={isCapturing}>
              {isCapturing ? <ActivityIndicator color="#FFF" /> : <View style={styles.captureInner} />}
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelCaptureButton} onPress={() => setIsCapturingEvidence(false)}>
              <Text style={styles.cancelCaptureText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.formContainer}>
          <Text style={styles.sectionTitle}>FIELD INCIDENT REPORT</Text>
          <Text style={styles.helperText}>Your GPS coordinates will be captured at send time. Attach a photo if the scene is safe to document.</Text>

          <Text style={styles.label}>Incident Type</Text>
          <View style={styles.typeGrid}>
            {INCIDENT_TYPES.map((incidentType) => (
              <TouchableOpacity
                key={incidentType.value}
                style={incidentData.type === incidentType.value ? styles.typeButtonActive : styles.typeButton}
                onPress={() => setIncidentData((current) => ({ ...current, type: incidentType.value }))}
              >
                <Text style={incidentData.type === incidentType.value ? styles.typeButtonTextActive : styles.typeButtonText}>
                  {incidentType.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Situation Report</Text>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={5}
            placeholder="Describe the disruption, actors involved, and immediate risk level."
            value={incidentData.description}
            onChangeText={(text) => setIncidentData((current) => ({ ...current, description: text }))}
          />

          <TouchableOpacity style={styles.evidenceButton} onPress={() => setIsCapturingEvidence(true)}>
            <Text style={styles.evidenceButtonText}>{evidenceUri ? 'Retake Evidence Photo' : 'Attach Evidence Photo'}</Text>
          </TouchableOpacity>

          {evidenceUri ? <Image source={{ uri: evidenceUri }} style={styles.previewImage} /> : null}

          <TouchableOpacity style={styles.submitButton} onPress={submitIncident} disabled={isSubmitting}>
            {isSubmitting ? <ActivityIndicator color="#FFF" /> : <Text style={styles.submitButtonText}>SEND INCIDENT TO WAR ROOM</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF5F5' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  camera: { flex: 1 },
  cameraOverlay: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 40, backgroundColor: 'rgba(0,0,0,0.25)' },
  cameraInstruction: { color: '#FFF', fontWeight: '700', fontSize: 16, marginBottom: 24, backgroundColor: 'rgba(0,0,0,0.55)', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  captureButton: { width: 84, height: 84, borderRadius: 42, backgroundColor: 'rgba(255,255,255,0.35)', justifyContent: 'center', alignItems: 'center' },
  captureInner: { width: 68, height: 68, borderRadius: 34, backgroundColor: '#FFF' },
  cancelCaptureButton: { marginTop: 20, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.55)' },
  cancelCaptureText: { color: '#FFF', fontWeight: '700' },
  scrollContent: { padding: 20 },
  formContainer: { backgroundColor: '#FFFFFF', padding: 22, borderRadius: 16, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 5 },
  sectionTitle: { fontSize: 22, fontWeight: '900', color: '#991B1B', marginBottom: 6 },
  helperText: { fontSize: 13, lineHeight: 19, color: '#7F1D1D', marginBottom: 18 },
  label: { fontSize: 12, fontWeight: '800', color: '#4B5563', marginBottom: 8, letterSpacing: 0.6 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 },
  typeButton: { borderWidth: 1, borderColor: '#FCA5A5', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#FFF1F2' },
  typeButtonActive: { borderWidth: 1, borderColor: '#B91C1C', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#B91C1C' },
  typeButtonText: { color: '#991B1B', fontWeight: '700' },
  typeButtonTextActive: { color: '#FFFFFF', fontWeight: '700' },
  textArea: { minHeight: 120, backgroundColor: '#FFF7F7', borderColor: '#FECACA', borderWidth: 1, borderRadius: 12, padding: 14, textAlignVertical: 'top', marginBottom: 18 },
  evidenceButton: { backgroundColor: '#FEE2E2', borderRadius: 10, paddingVertical: 14, alignItems: 'center', marginBottom: 16 },
  evidenceButtonText: { color: '#991B1B', fontWeight: '800' },
  previewImage: { width: '100%', height: 220, borderRadius: 14, resizeMode: 'cover', marginBottom: 18 },
  submitButton: { backgroundColor: '#B91C1C', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  submitButtonText: { color: '#FFFFFF', fontWeight: '900', letterSpacing: 0.8 },
});