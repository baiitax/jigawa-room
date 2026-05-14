import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import React, { useState } from 'react';

import apiClient from './api/client';
import VerificationQueue from './pages/VerificationQueue';
import IncidentCommand from './pages/IncidentCommand';
import ExecutiveDashboard from './pages/ExecutiveDashboard';
import UserManagement from './pages/UserManagement';
import Login from './pages/Login';
import Layout from './components/Layout';
import { clearAuthSession, loadAuthSession, saveAuthSession } from './utils/authSession';

// Route guard for supervisor + admin (war room ops)
const ProtectedRoute = ({ children, session, onLogout, allowedRoles }) => {
  if (!session?.token || !session?.user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(session.user.role)) {
    return (
      <div className="min-h-screen bg-[#050B14] flex items-center justify-center">
        <div className="text-red-500 font-mono text-center">
          <p className="text-2xl font-black tracking-widest">ACCESS DENIED</p>
          <p className="text-sm text-gray-500 mt-2">Insufficient clearance for this section.</p>
        </div>
      </div>
    );
  }

  return <Layout user={session.user} onLogout={onLogout}>{children}</Layout>;
};

// Derive the default landing path for a given role
function defaultPathForRole(role) {
  if (role === 'executive') return '/war-room/executive';
  if (role === 'admin') return '/war-room/users';
  return '/war-room/queue';
}

export default function App() {
  const [session, setSession] = useState(() => loadAuthSession());

  const handleAuthenticated = (nextSession) => {
    saveAuthSession(nextSession);
    setSession(nextSession);
  };

  const handleLogout = async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Clear the local session even if the backend token has already expired.
    } finally {
      clearAuthSession();
      setSession(null);
    }
  };

  const rootRedirect = session
    ? defaultPathForRole(session.user?.role)
    : '/login';

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to={rootRedirect} replace />} />
        <Route path="/login" element={<Login session={session} onAuthenticated={handleAuthenticated} />} />

        <Route path="/war-room/queue" element={
          <ProtectedRoute session={session} onLogout={handleLogout} allowedRoles={['supervisor', 'admin']}>
            <VerificationQueue />
          </ProtectedRoute>
        } />

        <Route path="/war-room/incidents" element={
          <ProtectedRoute session={session} onLogout={handleLogout} allowedRoles={['supervisor', 'admin']}>
            <IncidentCommand />
          </ProtectedRoute>
        } />

        <Route path="/war-room/users" element={
          <ProtectedRoute session={session} onLogout={handleLogout} allowedRoles={['admin']}>
            <UserManagement />
          </ProtectedRoute>
        } />

        <Route path="/war-room/executive" element={
          <ProtectedRoute session={session} onLogout={handleLogout} allowedRoles={['executive', 'admin']}>
            <ExecutiveDashboard />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}