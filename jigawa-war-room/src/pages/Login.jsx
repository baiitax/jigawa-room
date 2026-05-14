import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import apiClient from '../api/client';

export default function Login({ session, onAuthenticated }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  if (session?.token) {
    const dest = session.user?.role === 'executive'
      ? '/war-room/executive'
      : session.user?.role === 'admin'
        ? '/war-room/users'
        : '/war-room/queue';
    return <Navigate to={dest} replace />;
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await apiClient.post('/web-auth/login', {
        email,
        password,
      });

      const { user, token } = response.data.data;
      onAuthenticated({ user, token });
      const dest = user.role === 'executive'
        ? '/war-room/executive'
        : user.role === 'admin'
          ? '/war-room/users'
          : '/war-room/queue';
      navigate(dest);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to authenticate with the War Room API.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-2xl p-8 border-t-8 border-jigawa-green">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-jigawa-green tracking-wider mb-2">JIGAWA STATE</h1>
          <h2 className="text-sm font-bold text-gray-500 tracking-widest">WAR ROOM PORTAL</h2>
          <div className="w-16 h-1 bg-jigawa-gold mx-auto mt-4"></div>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="officialEmail" className="block text-sm font-bold text-gray-700 mb-2">OFFICIAL EMAIL</label>
            <input 
              id="officialEmail"
              type="email" 
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-jigawa-green focus:border-transparent transition-all"
              placeholder="supervisor@jigawaelections.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="securePassword" className="block text-sm font-bold text-gray-700 mb-2">SECURE PASSWORD</label>
            <input 
              id="securePassword"
              type="password" 
              required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-jigawa-green focus:border-transparent transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-jigawa-green hover:bg-green-800 text-white font-bold py-4 rounded shadow-lg transition-colors flex justify-center items-center"
          >
            {isLoading ? 'AUTHENTICATING...' : 'ENTER WAR ROOM'}
          </button>
        </form>

        {errorMessage ? (
          <div className="mt-4 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
            {errorMessage}
          </div>
        ) : null}
        
        <div className="mt-6 bg-red-50 p-3 rounded text-xs text-red-800 font-semibold text-center border border-red-100">
          🔒 Unauthorized access to this portal is strictly monitored and logged.
        </div>
      </div>
    </div>
  );
}