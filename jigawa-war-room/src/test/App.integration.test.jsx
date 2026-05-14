import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import App from '../App';

describe('War Room integration flows', () => {
  test('authenticates a supervisor and renders the verification queue', async () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText(/official email/i), {
      target: { value: 'supervisor@jigawaelections.com' },
    });
    fireEvent.change(screen.getByLabelText(/secure password/i), {
      target: { value: 'super-secret-password' },
    });

    fireEvent.click(screen.getByRole('button', { name: /enter war room/i }));

    expect(await screen.findByText(/verification command/i)).toBeInTheDocument();
    expect(screen.getByText(/queue: 1 pending/i)).toBeInTheDocument();
  });

  test('verifies a pending submission and updates the queue state', async () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText(/official email/i), {
      target: { value: 'supervisor@jigawaelections.com' },
    });
    fireEvent.change(screen.getByLabelText(/secure password/i), {
      target: { value: 'super-secret-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: /enter war room/i }));

    expect(await screen.findByText(/queue: 1 pending/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /approve & publish/i }));

    await waitFor(() => {
      expect(screen.getByText(/no pending ec8a submissions/i)).toBeInTheDocument();
    });
  });

  test('dispatches an active incident from the incident command page', async () => {
    window.sessionStorage.setItem('warRoomSession', JSON.stringify({
      token: 'supervisor-token',
      user: {
        id: 88,
        name: 'War Room Supervisor',
        email: 'supervisor@jigawaelections.com',
        role: 'supervisor',
      },
    }));

    window.history.pushState({}, '', '/war-room/incidents');

    render(<App />);

    expect(await screen.findByText(/incident command/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /authorize rapid deployment/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /dispatch confirmed/i })).toBeInTheDocument();
    });
  });
});