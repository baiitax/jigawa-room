import React, { useEffect, useState } from 'react';
import { AlertTriangle, Crosshair, ShieldAlert, Cpu } from 'lucide-react';

import apiClient from '../api/client';

export default function IncidentCommand() {
  const [incidents, setIncidents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const loadIncidents = async () => {
      setIsLoading(true);

      try {
        const response = await apiClient.get('/incidents/active');
        setIncidents(response.data.data || []);
      } catch (error) {
        setErrorMessage(error.response?.data?.message || 'Unable to load active incidents.');
      } finally {
        setIsLoading(false);
      }
    };

    loadIncidents();
  }, []);

  const handleDispatch = async (id) => {
    try {
      const response = await apiClient.put(`/incidents/${id}/dispatch`);
      setIncidents((current) => current.map((incident) => (
        incident.id === id ? response.data.data : incident
      )));
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to dispatch the selected incident.');
    }
  };

  if (isLoading) {
    return <div className="p-8 text-white">Loading active incidents...</div>;
  }

  return (
    <div className="p-8 h-full flex flex-col">
      
      {/* Top HUD (Heads Up Display) Header */}
      <header className="mb-6 flex justify-between items-end border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-[0.15em] drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]">
            INCIDENT COMMAND
          </h1>
          <p className="text-[#D4AF37] text-xs font-mono tracking-widest mt-1 flex items-center gap-2">
            <Cpu size={12} /> AUTOMATED THREAT TRIAGE ENGAGED
          </p>
        </div>
        <div className="bg-red-950/50 border border-red-500/50 text-red-500 px-6 py-2 rounded-sm font-mono tracking-widest shadow-[0_0_15px_rgba(220,38,38,0.3)] animate-pulse flex items-center gap-3">
          <AlertTriangle size={16} />
          {incidents.length} ACTIVE THREATS
        </div>
      </header>

      {errorMessage ? (
        <div className="mb-4 rounded border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm font-semibold text-red-300">
          {errorMessage}
        </div>
      ) : null}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 flex-1 min-h-0">
        
        {/* Left Panel: Threat Feed (Takes up 5 columns) */}
        <div className="xl:col-span-5 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
          {incidents.length === 0 ? (
            <div className="rounded-sm border border-gray-800 bg-[#0A101A] p-5 text-sm text-gray-400">
              No active incidents are currently awaiting dispatch.
            </div>
          ) : null}
          {incidents.map((incident) => (
            <div key={incident.id} className="bg-[#0A101A] border border-red-900/50 rounded-sm overflow-hidden shadow-[0_0_20px_rgba(220,38,38,0.1)] relative group">
              
              {/* Threat Level Header */}
              <div className="bg-gradient-to-r from-red-900/40 to-transparent p-3 border-b border-red-900/30 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-ping absolute"></span>
                  <span className="w-2 h-2 bg-red-500 rounded-full relative z-10"></span>
                  <h3 className="font-bold text-red-400 font-mono text-sm tracking-wider">{incident.type.replace('_', ' ').toUpperCase()}</h3>
                </div>
                <span className="text-gray-400 font-mono text-[10px] bg-black/50 px-2 py-1 border border-gray-800 rounded-sm">
                  {incident.status.toUpperCase()}
                </span>
              </div>
              
              {/* Telemetry Data */}
              <div className="p-4">
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <div className="bg-[#050B14] p-2 border border-gray-800 rounded-sm">
                    <p className="text-[9px] text-gray-500 font-bold uppercase mb-1">Location Vector</p>
                    <p className="text-xs text-white font-mono flex items-center gap-1">
                      <Crosshair size={10} className="text-blue-400" /> {incident.ward?.name}
                    </p>
                  </div>
                  <div className="bg-[#050B14] p-2 border border-gray-800 rounded-sm">
                    <p className="text-[9px] text-gray-500 font-bold uppercase mb-1">GPS Coordinates</p>
                    <p className="text-xs text-[#D4AF37] font-mono">{incident.latitude}, {incident.longitude}</p>
                  </div>
                </div>

                <div className="bg-red-950/20 border-l-2 border-red-500 p-3 mb-5">
                  <p className="text-sm text-gray-300 font-medium italic">"{incident.description}"</p>
                </div>

                {/* Dispatch Button */}
                <button 
                  onClick={() => handleDispatch(incident.id)}
                  disabled={incident.status === 'dispatched'}
                  className="w-full bg-red-600/10 hover:bg-red-600 text-red-500 hover:text-white border border-red-500/50 hover:border-red-500 font-mono tracking-widest text-xs py-3 rounded-sm transition-all duration-300 flex justify-center items-center gap-2"
                >
                  <ShieldAlert size={16} />
                  {incident.status === 'dispatched' ? 'DISPATCH CONFIRMED' : 'AUTHORIZE RAPID DEPLOYMENT'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right Panel: Tactical GIS Map (Takes up 7 columns) */}
        <div className="xl:col-span-7 bg-[#0A101A] border border-gray-800 rounded-sm relative overflow-hidden flex flex-col shadow-[0_0_30px_rgba(0,0,0,0.8)]">
          {/* Map Header Overlay */}
          <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-10 bg-gradient-to-b from-[#0A101A] to-transparent pointer-events-none">
            <h3 className="font-mono text-green-400 text-sm tracking-widest font-bold drop-shadow-md">
              STATEWIDE TACTICAL OVERVIEW
            </h3>
            <div className="flex gap-2 font-mono text-[10px]">
              <span className="bg-black/80 text-gray-400 border border-gray-700 px-2 py-1">SAT-LINK: SECURE</span>
            </div>
          </div>
          
          {/* Fake Map Grid Background */}
          <div className="flex-1 bg-[#02050A] relative flex items-center justify-center border-t border-gray-800 mt-12">
            {/* Grid Lines */}
            <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(0, 255, 0, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 0, 0.05) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
            
            {/* Radar Sweep Effect (CSS Animation trick) */}
            <div className="absolute w-full h-full border-[0.5px] border-green-900/20 rounded-full animate-ping opacity-20"></div>

            <div className="text-center z-10">
              <Crosshair size={64} className="text-green-500/20 mx-auto mb-4" />
              <p className="text-gray-600 font-mono text-sm tracking-widest">AWAITING MAPBOX/LEAFLET DATASTREAM</p>
            </div>

            {/* Glowing Map Marker */}
            {incidents.length > 0 && (
              <div className="absolute top-1/3 left-1/2 flex flex-col items-center justify-center z-20">
                <div className="relative">
                  <div className="w-16 h-16 bg-red-500/20 rounded-full animate-ping absolute -top-6 -left-6"></div>
                  <Crosshair size={24} className="text-red-500 drop-shadow-[0_0_8px_rgba(220,38,38,1)]" />
                </div>
                <span className="mt-2 text-[10px] font-mono text-white bg-red-900/80 border border-red-500 px-2 py-1 shadow-[0_0_10px_rgba(220,38,38,0.5)]">
                  THREAT DETECTED
                </span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}