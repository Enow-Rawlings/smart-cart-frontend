import { useState, useEffect, useMemo } from 'react';
import { Search, Users, Shield, UserCheck, Crown } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { getAllUsers, updateUserRole } from '../api/admin';
import { useAuth } from '../context/AuthContext';
import { SkeletonTableRow } from '../components/ui/Skeleton';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [roleFilter, setRole]   = useState('all');
  const [updatingId, setUpdate] = useState(null);
  const [error, setError]       = useState('');

  useEffect(() => {
    setLoading(true);
    getAllUsers().then(d => setUsers(d.users)).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter(u =>
      (u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)) &&
      (roleFilter === 'all' || u.role === roleFilter)
    );
  }, [users, search, roleFilter]);

  const handleRole = async (id, role) => {
    setUpdate(id); setError('');
    try {
      await updateUserRole(id, role);
      setUsers(p => p.map(u => u._id === id ? { ...u, role } : u));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update role.');
      setTimeout(() => setError(''), 3000);
    } finally { setUpdate(null); }
  };

  const counts = {
    total:     users.length,
    admins:    users.filter(u => u.role === 'admin').length,
    customers: users.filter(u => u.role === 'customer').length,
  };

  const avatarColor = (name) => {
    const colors = ['#6C47FF','#F59E0B','#10B981','#3B82F6','#EC4899','#8B5CF6','#F97316'];
    let h = 0; for (const c of (name || '')) h = (h * 31 + c.charCodeAt(0)) & 0xffff;
    return colors[h % colors.length];
  };

  return (
    <AdminLayout>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px 60px' }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.4rem,3vw,1.875rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 4 }}>Users</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-3)' }}>Manage platform users and roles</p>
        </div>

        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 14, marginBottom: 28 }}>
          {[
            { label: 'Total Users', value: counts.total,     icon: Users,     color: 'var(--accent)', bg: 'var(--accent-light)' },
            { label: 'Admins',      value: counts.admins,    icon: Crown,     color: '#D97706',       bg: '#FEF3C7' },
            { label: 'Customers',   value: counts.customers, icon: UserCheck, color: '#059669',       bg: '#D1FAE5' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '18px 20px', boxShadow: '0 1px 8px rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 13, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <s.icon size={20} style={{ color: s.color }} />
              </div>
              <div>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.03em', textTransform: 'uppercase', color: 'var(--text-4)', marginBottom: 2 }}>{s.label}</p>
                <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', color: 'var(--text-1)', letterSpacing: '-0.02em' }}>{s.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div style={{ padding: '12px 16px', borderRadius: 10, marginBottom: 16, background: '#FEE2E2', color: '#DC2626', border: '1px solid #FCA5A5', fontSize: '0.875rem' }}>
            ⚠ {error}
          </div>
        )}

        {/* Filters */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', pointerEvents: 'none' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email…"
              style={{ width: '100%', padding: '10px 13px 10px 36px', borderRadius: 11, border: '1.5px solid var(--border)', background: 'var(--surface)', fontSize: '0.9rem', color: 'var(--text-1)', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
          </div>
          <select value={roleFilter} onChange={e => setRole(e.target.value)}
            style={{ padding: '10px 14px', borderRadius: 11, border: '1.5px solid var(--border)', background: 'var(--surface)', fontSize: '0.9rem', color: 'var(--text-1)', outline: 'none', fontFamily: 'inherit', cursor: 'pointer', minWidth: 140 }}>
            <option value="all">All Roles</option>
            <option value="customer">Customers</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        {/* Table */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, boxShadow: '0 1px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                  {['User', 'Role', 'Joined'].map(h => (
                    <th key={h} style={{ padding: '13px 16px', textAlign: 'left', fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-4)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 6 }).map((_, i) => <SkeletonTableRow key={i} cols={3} />)
                  : filtered.length === 0
                    ? <tr><td colSpan={3}>
                        <div style={{ padding: '56px 20px', textAlign: 'center' }}>
                          <Users size={36} style={{ color: 'var(--text-4)', margin: '0 auto 12px', opacity: 0.4 }} />
                          <p style={{ color: 'var(--text-4)' }}>No users match your search.</p>
                        </div>
                      </td></tr>
                    : filtered.map(u => {
                        const isSelf = u._id === me?.id;
                        const ac = avatarColor(u.name);
                        return (
                          <tr key={u._id} style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background 0.1s' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            <td style={{ padding: '14px 16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div style={{ width: 40, height: 40, borderRadius: '50%', background: ac, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9375rem', color: '#fff', flexShrink: 0 }}>
                                  {u.name?.[0]?.toUpperCase()}
                                </div>
                                <div>
                                  <p style={{ fontWeight: 600, color: 'var(--text-1)', fontSize: '0.9rem' }}>
                                    {u.name}
                                    {isSelf && <span style={{ marginLeft: 6, fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 400 }}>(you)</span>}
                                  </p>
                                  <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginTop: 1 }}>{u.email}</p>
                                </div>
                              </div>
                            </td>
                            <td style={{ padding: '14px 16px' }}>
                              <select value={u.role} disabled={isSelf || updatingId === u._id}
                                onChange={e => handleRole(u._id, e.target.value)}
                                style={{
                                  padding: '5px 10px', borderRadius: 8,
                                  border: `1px solid ${u.role === 'admin' ? 'var(--accent)' : 'var(--border)'}`,
                                  background: u.role === 'admin' ? 'var(--accent-light)' : 'var(--surface-3)',
                                  color:      u.role === 'admin' ? 'var(--accent)'       : 'var(--text-2)',
                                  fontWeight: 700, fontSize: '0.75rem', cursor: (isSelf || updatingId === u._id) ? 'not-allowed' : 'pointer',
                                  opacity: (isSelf || updatingId === u._id) ? 0.55 : 1, outline: 'none', fontFamily: 'inherit',
                                }}>
                                <option value="customer">Customer</option>
                                <option value="admin">Admin</option>
                              </select>
                            </td>
                            <td style={{ padding: '14px 16px', color: 'var(--text-3)', fontSize: '0.8125rem' }}>
                              {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </td>
                          </tr>
                        );
                      })
                }
              </tbody>
            </table>
          </div>

          {!loading && filtered.length > 0 && (
            <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', fontSize: '0.8125rem', color: 'var(--text-4)' }}>
              Showing {filtered.length} of {users.length} users
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
