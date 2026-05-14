import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const API_BASE = 'http://127.0.0.1:8000/api/v1';

export const mockApiState = {
  submissions: [],
  incidents: [],
};

export function resetMockApiState() {
  mockApiState.submissions = [
    {
      id: 101,
      polling_unit_name: 'PU 004 Kazaure Primary',
      registered_voters: 500,
      accredited_voters: 380,
      party_a_votes: 120,
      party_b_votes: 240,
      ec8a_image_path: '/storage/submissions/ec8a-101.jpg',
      latitude: 12.0,
      longitude: 9.0,
      status: 'pending',
      user: { id: 1, name: 'Musa Ibrahim' },
      ward: { id: 11, name: 'Kazaure Central' },
    },
  ];

  mockApiState.incidents = [
    {
      id: 901,
      type: 'violence',
      description: 'Attempted ballot box snatching reported near polling unit.',
      latitude: 12.1,
      longitude: 9.2,
      status: 'open',
      ward: { id: 11, name: 'Kazaure Central' },
      user: { id: 1, name: 'Musa Ibrahim' },
    },
  ];
}

resetMockApiState();

export const server = setupServer(
  http.post(`${API_BASE}/web-auth/login`, async () => {
    return HttpResponse.json({
      status: 'success',
      data: {
        token: 'supervisor-token',
        user: {
          id: 88,
          name: 'War Room Supervisor',
          email: 'supervisor@jigawaelections.com',
          role: 'supervisor',
        },
      },
    });
  }),
  http.post(`${API_BASE}/auth/logout`, async () => HttpResponse.json({ status: 'success' })),
  http.get(`${API_BASE}/submissions/pending`, async () => {
    return HttpResponse.json({ status: 'success', data: mockApiState.submissions.filter((submission) => submission.status === 'pending') });
  }),
  http.put(`${API_BASE}/submissions/:id/verify`, async ({ params, request }) => {
    const payload = await request.json();
    const targetId = Number(params.id);

    mockApiState.submissions = mockApiState.submissions.map((submission) => (
      submission.id === targetId ? { ...submission, status: payload.status } : submission
    ));

    return HttpResponse.json({ status: 'success' });
  }),
  http.get(`${API_BASE}/incidents/active`, async () => {
    return HttpResponse.json({
      status: 'success',
      data: mockApiState.incidents.filter((incident) => ['open', 'dispatched'].includes(incident.status)),
    });
  }),
  http.put(`${API_BASE}/incidents/:id/dispatch`, async ({ params }) => {
    const targetId = Number(params.id);

    mockApiState.incidents = mockApiState.incidents.map((incident) => (
      incident.id === targetId ? { ...incident, status: 'dispatched' } : incident
    ));

    const updatedIncident = mockApiState.incidents.find((incident) => incident.id === targetId);

    return HttpResponse.json({ status: 'success', data: updatedIncident });
  })
);