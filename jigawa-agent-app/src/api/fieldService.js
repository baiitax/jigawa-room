import { authService } from './authService';
import {
  hasReachableNetwork,
  queueRequest,
  sendMultipartPayload,
} from '../utils/offlineQueue';

function parseNumber(value, label) {
  const parsedValue = Number.parseInt(value, 10);

  if (Number.isNaN(parsedValue)) {
    throw new Error(`${label} must be a valid number.`);
  }

  return parsedValue;
}

async function getAssignedWardId() {
  const user = await authService.getStoredUser();

  if (!user?.ward_id) {
    throw new Error('Authenticated ward assignment is missing on this device.');
  }

  return user.ward_id;
}

async function deliverOrQueue({ endpoint, fileField, fileUri, payload, type }) {
  const isReachable = await hasReachableNetwork();

  if (!isReachable) {
    await queueRequest({ endpoint, fileField, fileUri, payload, type });
    return { queued: true };
  }

  try {
    const response = await sendMultipartPayload({ endpoint, fileField, fileUri, payload });
    return { queued: false, response };
  } catch (error) {
    if (error.response?.status && error.response.status < 500) {
      throw new Error(error.response?.data?.message || 'The server rejected the request.');
    }

    await queueRequest({ endpoint, fileField, fileUri, payload, type });
    return { queued: true };
  }
}

export async function submitElectionSubmission({ electionData, gpsLocation, imageUri }) {
  const wardId = await getAssignedWardId();

  return deliverOrQueue({
    endpoint: '/submissions',
    fileField: 'ec8a_image',
    fileUri: imageUri,
    type: 'submission',
    payload: {
      ward_id: wardId,
      polling_unit_name: electionData.polling_unit_name.trim(),
      registered_voters: parseNumber(electionData.registered_voters, 'Registered voters'),
      accredited_voters: parseNumber(electionData.accredited_voters, 'Accredited voters'),
      party_a_votes: parseNumber(electionData.party_a_votes, 'Party A votes'),
      party_b_votes: parseNumber(electionData.party_b_votes, 'Party B votes'),
      latitude: gpsLocation.latitude,
      longitude: gpsLocation.longitude,
    },
  });
}

export async function submitIncidentReport({ incidentData, gpsLocation, evidenceUri }) {
  const wardId = await getAssignedWardId();

  return deliverOrQueue({
    endpoint: '/incidents',
    fileField: 'evidence_image',
    fileUri: evidenceUri,
    type: 'incident',
    payload: {
      ward_id: wardId,
      type: incidentData.type,
      description: incidentData.description.trim(),
      latitude: gpsLocation.latitude,
      longitude: gpsLocation.longitude,
    },
  });
}