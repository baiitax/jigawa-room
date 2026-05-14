import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertTriangle, XCircle, Search } from 'lucide-react';

import apiClient, { resolveApiAssetUrl } from '../api/client';

export default function VerificationQueue() {
  const [submissions, setSubmissions] = useState([]);
  const [activeIncidentCount, setActiveIncidentCount] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const loadQueue = async () => {
      setIsLoading(true);

      try {
        const [submissionResponse, incidentResponse] = await Promise.all([
          apiClient.get('/submissions/pending'),
          apiClient.get('/incidents/active'),
        ]);

        setSubmissions(submissionResponse.data.data || []);
        setActiveIncidentCount((incidentResponse.data.data || []).length);
      } catch (error) {
        setErrorMessage(error.response?.data?.message || 'Unable to load the supervisor queue.');
      } finally {
        setIsLoading(false);
      }
    };

    loadQueue();
  }, []);

  const submission = submissions[0] || null;

  const handleAction = async (status) => {
    if (!submission) {
      return;
    }

    setIsVerifying(true);
    setErrorMessage('');

    try {
      await apiClient.put(`/submissions/${submission.id}/verify`, { status });
      setSubmissions((current) => current.filter((item) => item.id !== submission.id));
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to update the verification status.');
    } finally {
      setIsVerifying(false);
    }
  };

  if (isLoading) {
    return <div className="p-10 text-white">Loading Queue...</div>;
  }

  if (!submission) {
    return (
      <div className="min-h-screen p-8 text-white">
        <div className="rounded-lg border border-gray-800 bg-[#0A101A] p-8">
          <h1 className="text-2xl font-black tracking-wide text-white">VERIFICATION COMMAND</h1>
          <p className="mt-3 text-gray-400">No pending EC8A submissions are waiting for supervisor action.</p>
          {errorMessage ? <p className="mt-4 text-sm font-semibold text-red-400">{errorMessage}</p> : null}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* War Room Header */}
      <header className="mb-6 flex justify-between items-center bg-white p-4 rounded-lg shadow">
        <div>
          <h1 className="text-2xl font-black text-jigawa-green tracking-wide">VERIFICATION COMMAND</h1>
          <p className="text-gray-500 text-sm font-semibold">Supervisor Clearance Active | Queue: {submissions.length} Pending</p>
        </div>
        <div className="bg-red-100 text-red-800 px-4 py-2 rounded font-bold animate-pulse">
          🚨 {activeIncidentCount} Active SOS Incidents
        </div>
      </header>

      {errorMessage ? (
        <div className="mb-4 rounded border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          {errorMessage}
        </div>
      ) : null}

      {/* Main Split-Screen Interface */}
      <div className="flex gap-6">
        
        {/* Left Column: Evidence (The Photo) */}
        <div className="w-1/2 bg-white rounded-lg shadow flex flex-col">
          <div className="bg-gray-800 text-white p-3 rounded-t-lg font-bold text-sm tracking-wider flex justify-between">
            <span>EVIDENCE: {submission.polling_unit_name}</span>
            <span>AGENT: {submission.user?.name}</span>
          </div>
          <div className="p-4 flex-1 flex justify-center bg-gray-200">
            {/* The EC8A Photo */}
            <img 
              src={resolveApiAssetUrl(submission.ec8a_image_path)} 
              alt="EC8A Evidence" 
              className="max-w-full h-auto object-contain border border-gray-300 shadow-sm"
            />
          </div>
        </div>

        {/* Right Column: AI OCR & Human Verification */}
        <div className="w-1/2 flex flex-col gap-4">
          
          {/* AI Intelligence Panel */}
          <div className="bg-white p-5 rounded-lg shadow border-t-4 border-jigawa-gold">
            <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
              <Search size={20} className="text-jigawa-gold" />
              FIELD TRANSCRIPTION REVIEW
            </h2>
            
            {isVerifying ? (
              <div className="text-blue-600 font-bold animate-pulse">Applying supervisor decision...</div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100 text-sm">
                    <th className="p-2 border">Field</th>
                    <th className="p-2 border">Submitted Value</th>
                    <th className="p-2 border">Context</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="p-2 border font-semibold">Registered Voters</td>
                    <td className="p-2 border">{submission.registered_voters}</td>
                    <td className="p-2 border">Ward: {submission.ward?.name}</td>
                  </tr>
                  <tr>
                    <td className="p-2 border font-semibold">Accredited Voters</td>
                    <td className="p-2 border">{submission.accredited_voters}</td>
                    <td className="p-2 border">Latitude: {submission.latitude}</td>
                  </tr>
                  <tr>
                    <td className="p-2 border font-semibold">Party A Votes</td>
                    <td className="p-2 border">{submission.party_a_votes}</td>
                    <td className="p-2 border">Longitude: {submission.longitude}</td>
                  </tr>
                  <tr>
                    <td className="p-2 border font-semibold">Party B Votes</td>
                    <td className="p-2 border">{submission.party_b_votes}</td>
                    <td className="p-2 border">Submitted by {submission.user?.name}</td>
                  </tr>
                </tbody>
              </table>
            )}
            <p className="text-xs text-gray-500 mt-3">Review the image against the agent-entered values, then approve or flag the record.</p>
          </div>

          {/* Supervisor Action Panel */}
          <div className="bg-white p-5 rounded-lg shadow flex-1 flex flex-col justify-end">
            <p className="text-center text-gray-600 mb-4 font-semibold">
              Supervisory Action Required: Please review the highlighted discrepancy.
            </p>
            <div className="flex gap-4">
              <button 
                onClick={() => handleAction('verified')}
                disabled={isVerifying}
                className="flex-1 bg-jigawa-green hover:bg-green-800 text-white font-bold py-4 rounded shadow-lg flex justify-center items-center gap-2 transition-all"
              >
                <CheckCircle size={24} />
                APPROVE & PUBLISH
              </button>
              <button 
                onClick={() => handleAction('flagged')}
                disabled={isVerifying}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded shadow-lg flex justify-center items-center gap-2 transition-all"
              >
                <XCircle size={24} />
                FLAG FOR REVIEW
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}