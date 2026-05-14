import React, { useState, useEffect } from 'react';
import { Globe, TrendingUp, AlertTriangle, ShieldCheck, Activity, Map } from 'lucide-react';

export default function ExecutiveDashboard() {
  // Mocking Live State
  const [liveStats, setLiveStats] = useState({
    totalVerified: 142500,
    partyA: 85200,
    partyB: 57300,
    wardsReporting: 104,
    totalWards: 287
  });

  // Mocking Predictive Analytics
  const [predictions, setPredictions] = useState([
    {
      id: 1,
      lga: 'Gwaram',
      metric: 'Turnout Velocity Drop',
      prediction: 'Projected 15% drop in next hour. Possible logistical bottleneck or unrecorded intimidation.',
      severity: 'high'
    },
    {
      id: 2,
      lga: 'Dutse',
      metric: 'Anomalous Vote Spike',
      prediction: 'Party B accumulating votes 3x faster than historical average for PU 012. Flagged for audit.',
      severity: 'medium'
    }
  ]);

  // Simulating Real-time WebSocket Data injection
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveStats(prev => ({
        ...prev,
        totalVerified: prev.totalVerified + Math.floor(Math.random() * 50),
        partyA: prev.partyA + Math.floor(Math.random() * 30),
        partyB: prev.partyB + Math.floor(Math.random() * 20),
      }));
    }, 3000); // Ticks up every 3 seconds to simulate Supabase Realtime
    return () => clearInterval(interval);
  }, []);

  const progressPercentage = ((liveStats.wardsReporting / liveStats.totalWards) * 100).toFixed(1);

  return (
    <div className="min-h-screen bg-[#050B14] text-gray-300 font-sans p-4 md:p-8 overflow-x-hidden bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]">
      
      {/* Executive Header */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 border-b border-gray-800 pb-4 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black text-white tracking-[0.2em] drop-shadow-[0_0_15px_rgba(255,255,255,0.4)] flex items-center gap-3">
            <Globe className="text-[#D4AF37]" size={36} />
            EXECUTIVE OVERVIEW
          </h1>
          <p className="text-green-500 font-mono text-sm tracking-widest mt-2 flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-ping"></span>
            LIVE WEBSOCKET CONNECTION ESTABLISHED
          </p>
        </div>
        <div className="bg-[#0A101A] border border-gray-800 px-6 py-3 rounded shadow-lg text-right w-full md:w-auto">
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Wards Reporting</p>
          <p className="text-2xl font-mono text-white">{liveStats.wardsReporting} <span className="text-gray-600 text-sm">/ {liveStats.totalWards}</span></p>
          {/* Progress Bar */}
          <div className="w-full bg-gray-900 h-1 mt-2 rounded overflow-hidden">
            <div className="bg-[#D4AF37] h-full shadow-[0_0_10px_rgba(212,175,55,0.8)]" style={{ width: `${progressPercentage}%` }}></div>
          </div>
        </div>
      </header>

      {/* Top Telemetry Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Total Verified Metric */}
        <div className="bg-gradient-to-br from-[#0A101A] to-[#050B14] border border-[#004B23]/50 p-6 rounded relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <ShieldCheck size={100} className="text-[#004B23]" />
          </div>
          <p className="text-xs text-gray-400 font-bold tracking-widest uppercase mb-1">Total Verified Votes</p>
          <h2 className="text-5xl font-mono text-white font-black drop-shadow-[0_0_15px_rgba(255,255,255,0.2)]">
            {liveStats.totalVerified.toLocaleString()}
          </h2>
          <p className="text-[10px] text-green-500 font-mono mt-2 flex items-center gap-1">
            <TrendingUp size={12} /> +12% vs Projection
          </p>
        </div>

        {/* Party A Tally */}
        <div className="bg-[#0A101A] border border-gray-800 p-6 rounded">
          <p className="text-xs text-gray-500 font-bold tracking-widest uppercase mb-1 flex items-center justify-between">
            Party A (Incumbent)
            <span className="text-[#D4AF37] font-mono border border-[#D4AF37]/30 px-2 py-0.5 rounded text-[10px]">LEAD</span>
          </p>
          <h2 className="text-4xl font-mono text-[#D4AF37] font-bold">
            {liveStats.partyA.toLocaleString()}
          </h2>
          <div className="w-full bg-gray-900 h-2 mt-4 rounded overflow-hidden">
            <div className="bg-[#D4AF37] h-full" style={{ width: `${(liveStats.partyA / liveStats.totalVerified) * 100}%` }}></div>
          </div>
        </div>

        {/* Party B Tally */}
        <div className="bg-[#0A101A] border border-gray-800 p-6 rounded">
          <p className="text-xs text-gray-500 font-bold tracking-widest uppercase mb-1">Party B (Challenger)</p>
          <h2 className="text-4xl font-mono text-gray-300 font-bold">
            {liveStats.partyB.toLocaleString()}
          </h2>
          <div className="w-full bg-gray-900 h-2 mt-4 rounded overflow-hidden">
            <div className="bg-gray-500 h-full" style={{ width: `${(liveStats.partyB / liveStats.totalVerified) * 100}%` }}></div>
          </div>
        </div>
      </div>

      {/* Main Tactical Split */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left: GIS Heatmap Placeholder (2 columns wide) */}
        <div className="xl:col-span-2 bg-[#0A101A] border border-gray-800 rounded p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-white tracking-widest flex items-center gap-2">
              <Map className="text-blue-500" size={20} />
              LGA TURNOUT HEATMAP
            </h3>
            <span className="text-[10px] font-mono bg-blue-900/30 text-blue-400 border border-blue-800 px-2 py-1">GEO-SYNC ACTIVE</span>
          </div>
          
          <div className="h-[400px] w-full bg-[#02050A] rounded border border-gray-800 relative flex items-center justify-center overflow-hidden">
             {/* Tactical Grid Background */}
             <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(0, 100, 255, 0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 100, 255, 0.05) 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
             
             {/* Mock Map View */}
             <div className="text-center z-10 p-6 bg-black/60 border border-gray-700 rounded backdrop-blur-sm">
                <Globe size={48} className="text-blue-500/50 mx-auto mb-4 animate-pulse" />
                <p className="font-mono text-xs text-gray-400 tracking-widest">MAPBOX GL / LEAFLET VECTOR RENDERER</p>
                <p className="font-mono text-[10px] text-gray-600 mt-2">Displaying Jigawa GeoJSON boundaries mapped to live turnout density.</p>
             </div>
          </div>
        </div>

        {/* Right: Predictive Analytics AI */}
        <div className="bg-[#0A101A] border border-gray-800 rounded p-6 shadow-[0_0_30px_rgba(0,0,0,0.5)] flex flex-col">
          <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
            <h3 className="font-bold text-white tracking-widest flex items-center gap-2">
              <Activity className="text-purple-500" size={20} />
              PREDICTIVE AI ENGINE
            </h3>
          </div>
          
          <div className="flex-1 space-y-4 overflow-y-auto pr-2">
            {predictions.map((pred) => (
              <div key={pred.id} className={`p-4 rounded border relative overflow-hidden ${
                pred.severity === 'high' 
                ? 'bg-orange-950/20 border-orange-500/50 shadow-[0_0_15px_rgba(249,115,22,0.1)]' 
                : 'bg-yellow-950/20 border-yellow-500/50'
              }`}>
                {/* Warning Tab */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${pred.severity === 'high' ? 'bg-orange-500' : 'bg-yellow-500'}`}></div>
                
                <div className="flex items-start gap-3 pl-2">
                  <AlertTriangle className={pred.severity === 'high' ? 'text-orange-500 mt-1' : 'text-yellow-500 mt-1'} size={18} />
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="font-mono text-xs font-bold text-white tracking-wider">{pred.lga} LGA</h4>
                      <span className={`text-[9px] font-mono uppercase px-2 border rounded-sm ${
                        pred.severity === 'high' ? 'border-orange-500 text-orange-400' : 'border-yellow-500 text-yellow-400'
                      }`}>
                        Anomaly
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 font-bold mb-2">{pred.metric}</p>
                    <p className="text-sm text-gray-300 italic">"{pred.prediction}"</p>
                  </div>
                </div>
              </div>
            ))}
            
            <div className="p-4 bg-gray-900 border border-gray-800 rounded flex items-center gap-3">
              <ShieldCheck className="text-gray-600" size={18} />
              <p className="text-xs font-mono text-gray-500">AI Continuous Scanning Active...</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}