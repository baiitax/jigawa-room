import React, { useState, useEffect, useCallback } from 'react';
import { Users, UserPlus, Search, RefreshCw, Shield, CheckCircle, XCircle, Smartphone, Edit, ToggleLeft, ToggleRight, X, Eye, EyeOff } from 'lucide-react';
import apiClient from '../api/client';

// ─── Constants ───────────────────────────────────────────────────────────────

const ROLES = ['agent', 'supervisor', 'admin', 'executive'];

const ROLE_META = {
  admin:      { label: 'Admin',      color: 'text-yellow-400 bg-yellow-900/30 border-yellow-700' },
  supervisor: { label: 'Supervisor', color: 'text-green-400 bg-green-900/30 border-green-700' },
  executive:  { label: 'Executive',  color: 'text-purple-400 bg-purple-900/30 border-purple-700' },
  agent:      { label: 'Agent',      color: 'text-blue-400 bg-blue-900/30 border-blue-700' },
};

const BLANK_FORM = {
  name: '', role: 'supervisor', email: '', password: '',
  agent_id: '', pin: '', ward_id: '', is_active: true,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function RoleBadge({ role }) {
  const m = ROLE_META[role] ?? { label: role, color: 'text-gray-400 bg-gray-800 border-gray-600' };
  return (
    <span className={`inline-block text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider ${m.color}`}>
      {m.label}
    </span>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className={`flex items-center gap-4 rounded-lg border bg-[#0A101A] px-5 py-4 ${color}`}>
      <div className="text-2xl">{icon}</div>
      <div>
        <p className="text-2xl font-black text-white">{value}</p>
        <p className="text-[11px] font-mono uppercase tracking-widest text-gray-500">{label}</p>
      </div>
    </div>
  );
}

// ─── User Form Modal ──────────────────────────────────────────────────────────

function UserModal({ lgas, editUser, onClose, onSaved }) {
  const isEdit = Boolean(editUser);
  const [form, setForm] = useState(isEdit ? {
    name:      editUser.name,
    role:      editUser.role,
    email:     editUser.email ?? '',
    password:  '',
    agent_id:  editUser.agent_id ?? '',
    pin:       '',
    ward_id:   editUser.ward_id ?? '',
    is_active: editUser.is_active,
  } : { ...BLANK_FORM });

  const [showPass, setShowPass] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  const isAgent = form.role === 'agent';
  const isWebUser = !isAgent;

  const set = (key) => (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: val }));
    setErrors((er) => ({ ...er, [key]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});

    const payload = { name: form.name, role: form.role, is_active: form.is_active };
    if (isWebUser) {
      payload.email = form.email;
      if (form.password) payload.password = form.password;
    } else {
      payload.agent_id = form.agent_id;
      if (form.pin) payload.pin = form.pin;
      if (form.ward_id) payload.ward_id = Number(form.ward_id);
    }

    try {
      if (isEdit) {
        await apiClient.put(`/admin/users/${editUser.id}`, payload);
      } else {
        await apiClient.post('/admin/users', payload);
      }
      onSaved();
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors ?? {});
      } else {
        setErrors({ _general: err.response?.data?.message ?? 'Unexpected error. Please try again.' });
      }
    } finally {
      setSaving(false);
    }
  };

  const inputClass = (key) =>
    `w-full px-3 py-2 bg-[#070B12] border rounded text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-green-700 ${
      errors[key] ? 'border-red-600' : 'border-gray-700'
    }`;

  const fieldError = (key) =>
    errors[key] ? <p className="text-red-400 text-[11px] mt-1">{Array.isArray(errors[key]) ? errors[key][0] : errors[key]}</p> : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg bg-[#0A101A] border border-gray-700 rounded-xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-[#002B12] to-[#0A101A] border-b border-gray-800">
          <h2 className="text-white font-black tracking-widest uppercase text-sm flex items-center gap-3">
            <Shield size={16} className="text-[#D4AF37]" />
            {isEdit ? 'Edit User' : 'Add New User'}
          </h2>
          <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">

          {errors._general && (
            <div className="bg-red-900/30 border border-red-700 rounded px-4 py-2 text-red-400 text-sm">
              {errors._general}
            </div>
          )}

          {/* Name */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-widest text-gray-500 mb-1">Full Name *</label>
            <input type="text" value={form.name} onChange={set('name')} className={inputClass('name')} placeholder="e.g. Musa Ibrahim" required />
            {fieldError('name')}
          </div>

          {/* Role */}
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-widest text-gray-500 mb-1">Role *</label>
            <select value={form.role} onChange={set('role')} className={inputClass('role')}>
              {ROLES.map((r) => (
                <option key={r} value={r}>{ROLE_META[r].label}</option>
              ))}
            </select>
          </div>

          {/* Web user fields */}
          {isWebUser && (
            <>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-gray-500 mb-1">Email *</label>
                <input type="email" value={form.email} onChange={set('email')} className={inputClass('email')} placeholder="user@jigawaelections.com" required={!isEdit} />
                {fieldError('email')}
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-gray-500 mb-1">
                  Password {isEdit ? '(leave blank to keep current)' : '*'}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={set('password')}
                    className={`${inputClass('password')} pr-10`}
                    placeholder="Min 8 characters"
                    required={!isEdit}
                  />
                  <button type="button" onClick={() => setShowPass((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                    {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
                {fieldError('password')}
              </div>
            </>
          )}

          {/* Agent fields */}
          {isAgent && (
            <>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-gray-500 mb-1">Agent ID *</label>
                <input type="text" value={form.agent_id} onChange={set('agent_id')} className={inputClass('agent_id')} placeholder="e.g. JIG-KAZ-014" required={!isEdit} />
                {fieldError('agent_id')}
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-gray-500 mb-1">
                  6-Digit PIN {isEdit ? '(leave blank to keep current)' : '*'}
                </label>
                <input type="password" value={form.pin} onChange={set('pin')} className={inputClass('pin')} placeholder="••••••" maxLength={6} required={!isEdit} />
                {fieldError('pin')}
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-widest text-gray-500 mb-1">Ward (optional)</label>
                <select value={form.ward_id} onChange={set('ward_id')} className={inputClass('ward_id')}>
                  <option value="">— No ward assigned —</option>
                  {lgas.map((lga) => (
                    <optgroup key={lga.id} label={lga.name}>
                      {lga.wards.map((w) => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {fieldError('ward_id')}
              </div>
            </>
          )}

          {/* Active toggle */}
          <div className="flex items-center gap-3 pt-1">
            <input id="is_active" type="checkbox" checked={form.is_active} onChange={set('is_active')} className="accent-green-500 w-4 h-4" />
            <label htmlFor="is_active" className="text-sm text-gray-400 cursor-pointer">Account active</label>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2 border-t border-gray-800 mt-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-green-800 hover:bg-green-700 text-white font-bold py-2.5 rounded text-sm uppercase tracking-widest transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving…' : isEdit ? 'Update User' : 'Create User'}
            </button>
            <button type="button" onClick={onClose} className="px-5 py-2.5 rounded bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-bold uppercase tracking-widest transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [lgas, setLgas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(null); // null | 'create' | { user }
  const [actionPending, setActionPending] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeFilter !== 'all') params.role = activeFilter;
      if (search.trim()) params.search = search.trim();
      const res = await apiClient.get('/admin/users', { params });
      setUsers(res.data.data);
    } catch {
      // Errors shown inline if needed
    } finally {
      setLoading(false);
    }
  }, [activeFilter, search]);

  const fetchLgas = useCallback(async () => {
    try {
      const res = await apiClient.get('/admin/wards');
      setLgas(res.data.data);
    } catch {
      setLgas([]);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    fetchLgas();
  }, [fetchLgas]);

  const handleToggleActive = async (user) => {
    setActionPending(user.id);
    try {
      const res = await apiClient.post(`/admin/users/${user.id}/toggle-active`);
      setUsers((prev) => prev.map((u) => u.id === user.id ? res.data.data : u));
    } finally {
      setActionPending(null);
    }
  };

  const handleResetDevice = async (user) => {
    if (!window.confirm(`Reset device binding for ${user.name}? They will re-bind on next login.`)) return;
    setActionPending(user.id);
    try {
      await apiClient.post(`/admin/users/${user.id}/reset-device`);
    } finally {
      setActionPending(null);
    }
  };

  const handleSaved = () => {
    setModal(null);
    fetchUsers();
  };

  // Counts
  const countByRole = ROLES.reduce((acc, r) => {
    acc[r] = users.filter((u) => u.role === r).length;
    return acc;
  }, {});

  const totalActive = users.filter((u) => u.is_active).length;

  return (
    <div className="min-h-screen bg-[#050B14] text-gray-300 font-sans p-6">

      {/* Header */}
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 pb-4 border-b border-gray-800 gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-[0.2em] uppercase flex items-center gap-3">
            <Users className="text-[#D4AF37]" size={26} />
            User Management
          </h1>
          <p className="text-[11px] font-mono text-green-500 tracking-widest mt-1 uppercase">
            Admin Console · Jigawa C²
          </p>
        </div>
        <button
          onClick={() => setModal('create')}
          className="flex items-center gap-2 bg-green-800 hover:bg-green-700 text-white font-bold px-5 py-2.5 rounded text-sm uppercase tracking-widest transition-colors"
        >
          <UserPlus size={16} />
          Add User
        </button>
      </header>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <StatCard label="Active" value={totalActive} icon={<CheckCircle size={22} className="text-green-400" />} color="border-green-900/40" />
        <StatCard label="Admins" value={countByRole.admin} icon={<Shield size={22} className="text-yellow-400" />} color="border-yellow-900/40" />
        <StatCard label="Supervisors" value={countByRole.supervisor} icon={<Shield size={22} className="text-green-400" />} color="border-green-900/40" />
        <StatCard label="Executives" value={countByRole.executive} icon={<Shield size={22} className="text-purple-400" />} color="border-purple-900/40" />
        <StatCard label="Agents" value={countByRole.agent} icon={<Smartphone size={22} className="text-blue-400" />} color="border-blue-900/40" />
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-6">
        {/* Role tabs */}
        <div className="flex gap-2 flex-wrap">
          {['all', ...ROLES].map((r) => (
            <button
              key={r}
              onClick={() => setActiveFilter(r)}
              className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-widest border transition-all ${
                activeFilter === r
                  ? 'bg-green-900/30 text-green-400 border-green-700'
                  : 'bg-[#0A101A] text-gray-500 border-gray-700 hover:border-gray-500 hover:text-gray-300'
              }`}
            >
              {r === 'all' ? 'All' : ROLE_META[r].label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-sm ml-auto">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, agent ID…"
            className="w-full bg-[#0A101A] border border-gray-700 rounded pl-9 pr-4 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-green-700"
          />
        </div>

        <button onClick={fetchUsers} className="p-2 rounded border border-gray-700 text-gray-500 hover:text-white hover:border-gray-500 transition-colors" title="Refresh">
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-gray-800 overflow-hidden shadow-2xl">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[#0A101A] border-b border-gray-800">
              <th className="text-left px-4 py-3 text-[11px] font-mono uppercase tracking-widest text-gray-500">Name</th>
              <th className="text-left px-4 py-3 text-[11px] font-mono uppercase tracking-widest text-gray-500">Role</th>
              <th className="text-left px-4 py-3 text-[11px] font-mono uppercase tracking-widest text-gray-500 hidden md:table-cell">Contact / ID</th>
              <th className="text-left px-4 py-3 text-[11px] font-mono uppercase tracking-widest text-gray-500 hidden lg:table-cell">Ward / LGA</th>
              <th className="text-left px-4 py-3 text-[11px] font-mono uppercase tracking-widest text-gray-500">Status</th>
              <th className="text-right px-4 py-3 text-[11px] font-mono uppercase tracking-widest text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="text-center py-16 text-gray-600 font-mono text-xs uppercase tracking-widest">
                  Loading users…
                </td>
              </tr>
            )}
            {!loading && users.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-16 text-gray-600 font-mono text-xs uppercase tracking-widest">
                  No users found.
                </td>
              </tr>
            )}
            {users.map((user) => (
              <tr key={user.id} className="border-t border-gray-800/60 hover:bg-[#0A101A]/60 transition-colors">
                <td className="px-4 py-3 font-semibold text-white">{user.name}</td>
                <td className="px-4 py-3"><RoleBadge role={user.role} /></td>
                <td className="px-4 py-3 text-gray-400 font-mono text-xs hidden md:table-cell">
                  {user.email ?? user.agent_id ?? '—'}
                </td>
                <td className="px-4 py-3 text-gray-400 text-xs hidden lg:table-cell">
                  {user.ward_name ? `${user.ward_name}, ${user.lga_name}` : '—'}
                </td>
                <td className="px-4 py-3">
                  {user.is_active
                    ? <span className="flex items-center gap-1.5 text-green-400 text-xs font-mono"><CheckCircle size={12} />Active</span>
                    : <span className="flex items-center gap-1.5 text-red-500 text-xs font-mono"><XCircle size={12} />Inactive</span>
                  }
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-2">
                    {/* Edit */}
                    <button
                      onClick={() => setModal({ user })}
                      title="Edit user"
                      className="p-1.5 rounded text-gray-500 hover:text-white hover:bg-gray-800 transition-colors"
                    >
                      <Edit size={13} />
                    </button>

                    {/* Toggle active */}
                    <button
                      onClick={() => handleToggleActive(user)}
                      disabled={actionPending === user.id}
                      title={user.is_active ? 'Deactivate' : 'Activate'}
                      className="p-1.5 rounded text-gray-500 hover:text-white hover:bg-gray-800 transition-colors disabled:opacity-40"
                    >
                      {user.is_active ? <ToggleRight size={13} className="text-green-500" /> : <ToggleLeft size={13} />}
                    </button>

                    {/* Reset device (agents only) */}
                    {user.role === 'agent' && (
                      <button
                        onClick={() => handleResetDevice(user)}
                        disabled={actionPending === user.id}
                        title="Reset device binding"
                        className="p-1.5 rounded text-gray-500 hover:text-yellow-400 hover:bg-gray-800 transition-colors disabled:opacity-40"
                      >
                        <Smartphone size={13} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      {modal === 'create' && (
        <UserModal lgas={lgas} editUser={null} onClose={() => setModal(null)} onSaved={handleSaved} />
      )}
      {modal?.user && (
        <UserModal lgas={lgas} editUser={modal.user} onClose={() => setModal(null)} onSaved={handleSaved} />
      )}
    </div>
  );
}
