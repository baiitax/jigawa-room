import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckSquare, AlertOctagon, LogOut, ShieldAlert, Activity, Users, BarChart2 } from 'lucide-react';

export default function Layout({ children, user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await onLogout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';
  const isExecutive = user?.role === 'executive';
  const canAccessOps = user?.role === 'supervisor' || user?.role === 'admin';

  const navLink = (to, icon, label, badge) => {
    const active = location.pathname === to;
    const isRed = to === '/war-room/incidents';
    const activeClass = isRed
      ? 'bg-red-900/20 text-white border border-red-800 shadow-[0_0_15px_rgba(185,28,28,0.4)]'
      : 'bg-[#004B23]/20 text-white border border-[#004B23] shadow-[0_0_15px_rgba(0,75,35,0.4)]';
    return (
      <Link
        to={to}
        className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-300 ${
          active ? activeClass : 'hover:bg-gray-800/50 text-gray-400 hover:text-white border border-transparent'
        }`}
      >
        {React.cloneElement(icon, {
          size: 18,
          className: active ? (isRed ? 'text-red-500' : 'text-green-400') : '',
        })}
        <span className="font-bold tracking-wide text-sm uppercase">{label}</span>
        {badge && (
          <span className="ml-auto bg-red-600 text-white text-[10px] font-mono px-2 py-0.5 rounded border border-red-400 animate-pulse">
            {badge}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="flex h-screen bg-[#050B14] text-gray-300 font-sans overflow-hidden">

      {/* Sidebar */}
      <div className="w-72 bg-[#0A101A] border-r border-gray-800 flex flex-col z-20 shadow-[4px_0_24px_rgba(0,0,0,0.5)]">

        {/* Branding */}
        <div className="p-6 bg-gradient-to-b from-[#002B12] to-[#0A101A] border-b border-green-900/30 flex items-center gap-4">
          <div className="relative">
            <ShieldAlert size={32} className="text-[#D4AF37]" />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
          <div>
            <h2 className="font-black tracking-[0.2em] text-white text-lg leading-tight">JIGAWA C²</h2>
            <p className="text-[10px] text-green-400 font-mono tracking-widest uppercase">System Online</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-8 space-y-3">
          {canAccessOps && navLink('/war-room/queue', <CheckSquare />, 'AI Verification')}
          {canAccessOps && navLink('/war-room/incidents', <AlertOctagon />, 'Threat Intel', 'LIVE')}
          {(isAdmin || isExecutive) && navLink('/war-room/executive', <BarChart2 />, 'Executive Overview')}
          {isAdmin && navLink('/war-room/users', <Users />, 'User Management')}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-gray-800 bg-[#070B12]">
          <div className="mb-4 rounded border border-gray-800 bg-black/30 px-3 py-2">
            <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-gray-500">Signed In</p>
            <p className="mt-1 text-sm font-bold text-white">{user?.name}</p>
            <p className="text-[11px] text-gray-400">{user?.email}</p>
            <span className={`mt-1 inline-block text-[10px] font-mono px-2 py-0.5 rounded uppercase ${
              isAdmin ? 'bg-yellow-900/50 text-yellow-400 border border-yellow-700' :
              isExecutive ? 'bg-purple-900/50 text-purple-400 border border-purple-700' :
              'bg-green-900/30 text-green-400 border border-green-800'
            }`}>{user?.role}</span>
          </div>
          <div className="flex items-center gap-2 mb-4 px-2">
            <Activity size={14} className="text-blue-500" />
            <span className="text-[10px] font-mono text-gray-500">API LATENCY: 24ms</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex justify-center items-center gap-2 text-gray-500 hover:text-red-400 transition-colors w-full px-4 py-2 bg-gray-900/50 hover:bg-red-900/20 rounded border border-gray-800 hover:border-red-900/50"
          >
            <LogOut size={14} />
            <span className="text-xs font-bold tracking-[0.1em] uppercase">Terminate Session</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] relative">
        <div className="absolute inset-0 bg-[#050B14]/90 z-0"></div>
        <div className="relative z-10 h-full">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function Layout({ children, user, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await onLogout();
    navigate('/login');
  };

  return (
    // Deep space/obsidian background for the entire app
    <div className="flex h-screen bg-[#050B14] text-gray-300 font-sans overflow-hidden">
      
      {/* High-Tech Sidebar */}
      <div className="w-72 bg-[#0A101A] border-r border-gray-800 flex flex-col z-20 shadow-[4px_0_24px_rgba(0,0,0,0.5)]">
        
        {/* System Branding */}
        <div className="p-6 bg-gradient-to-b from-[#002B12] to-[#0A101A] border-b border-green-900/30 flex items-center gap-4">
          <div className="relative">
            <ShieldAlert size={32} className="text-[#D4AF37]" />
            {/* Pulsing indicator */}
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full"></div>
          </div>
          <div>
            <h2 className="font-black tracking-[0.2em] text-white text-lg leading-tight">JIGAWA C²</h2>
            <p className="text-[10px] text-green-400 font-mono tracking-widest uppercase">System Online</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-8 space-y-3">
          <Link 
            to="/war-room/queue" 
            className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-300 ${
              location.pathname === '/war-room/queue' 
              ? 'bg-[#004B23]/20 text-white border border-[#004B23] shadow-[0_0_15px_rgba(0,75,35,0.4)]' 
              : 'hover:bg-gray-800/50 text-gray-400 hover:text-white border border-transparent'
            }`}
          >
            <CheckSquare size={18} className={location.pathname === '/war-room/queue' ? 'text-green-400' : ''} />
            <span className="font-bold tracking-wide text-sm uppercase">AI Verification</span>
          </Link>

          <Link 
            to="/war-room/incidents" 
            className={`flex items-center gap-4 px-4 py-3 rounded-lg transition-all duration-300 ${
              location.pathname === '/war-room/incidents' 
              ? 'bg-red-900/20 text-white border border-red-800 shadow-[0_0_15px_rgba(185,28,28,0.4)]' 
              : 'hover:bg-gray-800/50 text-gray-400 hover:text-white border border-transparent'
            }`}
          >
            <AlertOctagon size={18} className={location.pathname === '/war-room/incidents' ? 'text-red-500' : ''} />
            <span className="font-bold tracking-wide text-sm uppercase">Threat Intel</span>
            {/* Live Badge */}
            <span className="ml-auto bg-red-600 text-white text-[10px] font-mono px-2 py-0.5 rounded border border-red-400 animate-pulse">LIVE</span>
          </Link>
        </nav>

        {/* Footer Info */}
        <div className="p-4 border-t border-gray-800 bg-[#070B12]">
          <div className="mb-4 rounded border border-gray-800 bg-black/30 px-3 py-2">
            <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-gray-500">Signed In</p>
            <p className="mt-1 text-sm font-bold text-white">{user?.name}</p>
            <p className="text-[11px] text-gray-400">{user?.email}</p>
          </div>
          <div className="flex items-center gap-2 mb-4 px-2">
            <Activity size={14} className="text-blue-500" />
            <span className="text-[10px] font-mono text-gray-500">API LATENCY: 24ms</span>
          </div>
          <button onClick={handleLogout} className="flex justify-center items-center gap-2 text-gray-500 hover:text-red-400 transition-colors w-full px-4 py-2 bg-gray-900/50 hover:bg-red-900/20 rounded border border-gray-800 hover:border-red-900/50">
            <LogOut size={14} />
            <span className="text-xs font-bold tracking-[0.1em] uppercase">Terminate Session</span>
          </button>
        </div>
      </div>

      {/* Main Content Area with a subtle grid background for that "radar" feel */}
      <div className="flex-1 overflow-auto bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] relative">
        <div className="absolute inset-0 bg-[#050B14]/90 z-0"></div> {/* Overlay to darken pattern */}
        <div className="relative z-10 h-full">
          {children}
        </div>
      </div>
    </div>
  );
}