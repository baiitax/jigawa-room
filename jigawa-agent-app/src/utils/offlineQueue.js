import * as Network from 'expo-network';
import * as SQLite from 'expo-sqlite';

import apiClient from '../api/client';

let databasePromise;

async function getDatabase() {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('jigawa-agent.db');
  }

  const db = await databasePromise;

  await db.execAsync(
    'CREATE TABLE IF NOT EXISTS pending_queue (id INTEGER PRIMARY KEY AUTOINCREMENT, type TEXT NOT NULL, endpoint TEXT NOT NULL, file_field TEXT NOT NULL, file_uri TEXT, payload_json TEXT NOT NULL, created_at TEXT NOT NULL);'
  );

  return db;
}

function buildMultipartPayload(payload, fileField, fileUri) {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, String(value));
    }
  });

  if (fileUri) {
    formData.append(fileField, {
      uri: fileUri,
      name: `${fileField}-${Date.now()}.jpg`,
      type: 'image/jpeg',
    });
  }

  return formData;
}

export async function hasReachableNetwork() {
  const networkState = await Network.getNetworkStateAsync();
  return Boolean(networkState.isConnected && networkState.isInternetReachable !== false);
}

export async function sendMultipartPayload({ endpoint, payload, fileField, fileUri }) {
  const formData = buildMultipartPayload(payload, fileField, fileUri);

  return apiClient.post(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
}

export async function queueRequest({ type, endpoint, fileField, fileUri, payload }) {
  const db = await getDatabase();

  await db.runAsync(
    'INSERT INTO pending_queue (type, endpoint, file_field, file_uri, payload_json, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    type,
    endpoint,
    fileField,
    fileUri ?? null,
    JSON.stringify(payload),
    new Date().toISOString()
  );
}

export async function getPendingQueueCount() {
  const db = await getDatabase();
  const result = await db.getFirstAsync('SELECT COUNT(*) AS total FROM pending_queue');
  return result?.total ?? 0;
}

export async function syncPendingQueue() {
  const isReachable = await hasReachableNetwork();

  if (!isReachable) {
    return { synced: 0, pending: await getPendingQueueCount() };
  }

  const db = await getDatabase();
  const items = await db.getAllAsync('SELECT * FROM pending_queue ORDER BY id ASC');
  let synced = 0;

  for (const item of items) {
    try {
      await sendMultipartPayload({
        endpoint: item.endpoint,
        payload: JSON.parse(item.payload_json),
        fileField: item.file_field,
        fileUri: item.file_uri,
      });

      await db.runAsync('DELETE FROM pending_queue WHERE id = ?', item.id);
      synced += 1;
    } catch {
      break;
    }
  }

  return { synced, pending: await getPendingQueueCount() };
}