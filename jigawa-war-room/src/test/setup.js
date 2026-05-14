import '@testing-library/jest-dom/vitest';

import { afterAll, afterEach, beforeAll } from 'vitest';

import { resetMockApiState, server } from './mswServer';

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  server.resetHandlers();
  resetMockApiState();
  window.sessionStorage.clear();
  window.history.pushState({}, '', '/');
});

afterAll(() => {
  server.close();
});