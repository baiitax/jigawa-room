/* eslint-env jest */

jest.mock('expo-network', () => ({
  getNetworkStateAsync: jest.fn(),
}));

let mockQueueRows = [];
let mockNextId = 1;

jest.mock('expo-sqlite', () => ({
  __reset() {
    mockQueueRows = [];
    mockNextId = 1;
  },
  openDatabaseAsync: jest.fn(async () => ({
    execAsync: jest.fn(async () => undefined),
    runAsync: jest.fn(async (sql, ...params) => {
      if (sql.startsWith('INSERT INTO pending_queue')) {
        mockQueueRows.push({
          id: mockNextId++,
          type: params[0],
          endpoint: params[1],
          file_field: params[2],
          file_uri: params[3],
          payload_json: params[4],
          created_at: params[5],
        });
        return { changes: 1 };
      }

      if (sql.startsWith('DELETE FROM pending_queue')) {
        const targetId = params[0];
        mockQueueRows = mockQueueRows.filter((row) => row.id !== targetId);
        return { changes: 1 };
      }

      return { changes: 0 };
    }),
    getFirstAsync: jest.fn(async () => ({ total: mockQueueRows.length })),
    getAllAsync: jest.fn(async () => [...mockQueueRows].sort((a, b) => a.id - b.id)),
  })),
}));

jest.mock('../../api/client', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
  },
}));

describe('offline queue integration flow', () => {
  let Network;
  let apiClient;
  let offlineQueue;

  beforeEach(async () => {
    jest.resetModules();

    const SQLite = require('expo-sqlite');
    SQLite.__reset();

    Network = require('expo-network');
    apiClient = require('../../api/client').default;
    apiClient.post.mockReset();

    offlineQueue = require('../offlineQueue');
  });

  test('queues requests while offline and reports pending counts', async () => {
    Network.getNetworkStateAsync.mockResolvedValue({
      isConnected: false,
      isInternetReachable: false,
    });

    await offlineQueue.queueRequest({
      type: 'submission',
      endpoint: '/submissions',
      fileField: 'ec8a_image',
      fileUri: 'file:///storage/emulated/0/Download/ec8a.jpg',
      payload: { polling_unit_name: 'PU 001', party_a_votes: 120 },
    });

    const result = await offlineQueue.syncPendingQueue();

    expect(result.synced).toBe(0);
    expect(result.pending).toBe(1);
    expect(apiClient.post).not.toHaveBeenCalled();
  });

  test('syncs queued payloads when connectivity is restored', async () => {
    Network.getNetworkStateAsync.mockResolvedValue({
      isConnected: true,
      isInternetReachable: true,
    });

    await offlineQueue.queueRequest({
      type: 'submission',
      endpoint: '/submissions',
      fileField: 'ec8a_image',
      fileUri: 'file:///storage/emulated/0/Download/ec8a.jpg',
      payload: { polling_unit_name: 'PU 002', party_a_votes: 100 },
    });

    apiClient.post.mockResolvedValue({ data: { status: 'success' } });

    const result = await offlineQueue.syncPendingQueue();

    expect(result.synced).toBe(1);
    expect(result.pending).toBe(0);
    expect(apiClient.post).toHaveBeenCalledTimes(1);
    expect(apiClient.post).toHaveBeenCalledWith(
      '/submissions',
      expect.any(FormData),
      expect.objectContaining({
        headers: expect.objectContaining({
          'Content-Type': 'multipart/form-data',
        }),
      })
    );
  });

  test('stops processing on first sync failure and preserves remaining queue order', async () => {
    Network.getNetworkStateAsync.mockResolvedValue({
      isConnected: true,
      isInternetReachable: true,
    });

    await offlineQueue.queueRequest({
      type: 'submission',
      endpoint: '/submissions',
      fileField: 'ec8a_image',
      fileUri: 'file:///tmp/one.jpg',
      payload: { polling_unit_name: 'PU 003' },
    });

    await offlineQueue.queueRequest({
      type: 'submission',
      endpoint: '/submissions',
      fileField: 'ec8a_image',
      fileUri: 'file:///tmp/two.jpg',
      payload: { polling_unit_name: 'PU 004' },
    });

    apiClient.post
      .mockResolvedValueOnce({ data: { status: 'success' } })
      .mockRejectedValueOnce(new Error('network failure'));

    const result = await offlineQueue.syncPendingQueue();

    expect(result.synced).toBe(1);
    expect(result.pending).toBe(1);
    expect(apiClient.post).toHaveBeenCalledTimes(2);
  });
});