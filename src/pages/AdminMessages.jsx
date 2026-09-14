import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, Send, Clock, CheckCircle2, XCircle, ChevronRight, Inbox } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { getAllMessages, respondToMessage, closeMessage } from '../api/contact';
import { Skeleton } from '../components/ui/Skeleton';

const TABS = ['all', 'open', 'responded', 'closed'];

const STATUS = {
  open:      { label: 'Open',      Icon: Clock,        bg: '#FEF3C7', color: '#D97706', dot: '#F59E0B' },
  responded: { label: 'Responded', Icon: CheckCircle2, bg: '#D1FAE5', color: '#059669', dot: '#10B981' },
  closed:    { label: 'Closed',    Icon: XCircle,      bg: 'var(--surface-3)', color: 'var(--text-4)', dot: 'var(--text-4)' },
};

export default function AdminMessages() {
  const [messages, setMessages]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [tab, setTab]             = useState('all');
  const [selectedId, setSelected] = useState(null);
  const [reply, setReply]         = useState('');
  const [sending, setSending]     = useState(false);

  const load = () => { setLoading(true); getAllMessages().then(d => setMessages(d.messages)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const filtered = tab === 'all' ? messages : messages.filter(m => m.status === tab);
  const selected = messages.find(m => m._id === selectedId);

  const handleRespond = async () => {
    if (!reply.trim()) return; setSending(true);
    try { await respondToMessage(selectedId, reply); setReply(''); load(); }
    finally { setSending(false); }
  };

  const handleClose = async id => { await closeMessage(id); load(); };

  const openCount = messages.filter(m => m.status === 'open').length;

  return (
    <AdminLayout>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px 60px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.4rem,3vw,1.875rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 4 }}>Support Inbox</h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-3)' }}>Customer messages and issue reports</p>
          </div>
          {openCount > 0 && (
            <div style={{ padding: '8px 16px', borderRadius: 10, background: '#FEF3C7', border: '1px solid #FDE68A', fontSize: '0.875rem', fontWeight: 700, color: '#D97706', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Clock size={14} /> {openCount} open {openCount === 1 ? 'message' : 'messages'} need response
            </div>
          )}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 12, background: 'var(--surface-3)', width: 'fit-content', marginBottom: 20 }}>
          {TABS.map(t => {
            const count = t === 'all' ? messages.length : messages.filter(m => m.status === t).length;
            return (
              <button key={t} onClick={() => setTab(t)}
                style={{ padding: '7px 14px', borderRadius: 9, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.8125rem', fontFamily: 'inherit', textTransform: 'capitalize', transition: 'all 0.12s',
                  background: tab === t ? 'var(--surface)' : 'transparent',
                  color: tab === t ? 'var(--text-1)' : 'var(--text-4)',
                  boxShadow: tab === t ? '0 1px 6px rgba(0,0,0,0.08)' : 'none' }}>
                {t}
                {count > 0 && <span style={{ marginLeft: 6, padding: '1px 6px', borderRadius: 99, fontSize: '0.7rem', background: tab === t ? 'var(--accent-light)' : 'transparent', color: tab === t ? 'var(--accent)' : 'var(--text-4)' }}>{count}</span>}
              </button>
            );
          })}
        </div>

        {/* Two-column layout */}
        <div className="msg-grid" style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 16, minHeight: 540 }}>

          {/* Message list */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, overflow: 'hidden', boxShadow: '0 1px 12px rgba(0,0,0,0.06)' }}>
            {/* List header */}
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-2)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Inbox size={15} style={{ color: 'var(--accent)' }} /> {filtered.length} message{filtered.length !== 1 ? 's' : ''}
            </div>
            <div style={{ overflowY: 'auto', maxHeight: 560 }}>
              {loading
                ? <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[1,2,3,4].map(i => (
                      <div key={i} style={{ display: 'flex', gap: 10 }}>
                        <Skeleton style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0 }} />
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <Skeleton style={{ height: 12, width: '70%', borderRadius: 6 }} />
                          <Skeleton style={{ height: 10, width: '50%', borderRadius: 6 }} />
                        </div>
                      </div>
                    ))}
                  </div>
                : filtered.length === 0
                  ? <div style={{ padding: '48px 20px', textAlign: 'center' }}>
                      <MessageCircle size={32} style={{ color: 'var(--text-4)', margin: '0 auto 10px', opacity: 0.4 }} />
                      <p style={{ color: 'var(--text-4)', fontSize: '0.875rem' }}>No messages here.</p>
                    </div>
                  : filtered.map(m => {
                      const s = STATUS[m.status] || STATUS.open;
                      const isSel = selectedId === m._id;
                      return (
                        <button key={m._id} onClick={() => { setSelected(m._id); setReply(''); }}
                          style={{ width: '100%', textAlign: 'left', padding: '14px 16px', border: 'none', borderBottom: '1px solid var(--border-subtle)', cursor: 'pointer', display: 'flex', alignItems: 'flex-start', gap: 10, transition: 'background 0.1s', background: isSel ? 'var(--accent-light)' : 'transparent', fontFamily: 'inherit' }}
                          onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = 'var(--surface-2)'; }}
                          onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = 'transparent'; }}>
                          {/* Avatar */}
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: isSel ? 'var(--accent)' : 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.875rem', color: isSel ? '#fff' : 'var(--text-2)', flexShrink: 0 }}>
                            {m.userId?.name?.[0]?.toUpperCase() || '?'}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 4, marginBottom: 3 }}>
                              <span style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{m.subject}</span>
                              <span style={{ padding: '2px 7px', borderRadius: 99, fontSize: '0.65rem', fontWeight: 700, background: s.bg, color: s.color, flexShrink: 0 }}>{s.label}</span>
                            </div>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {m.userId?.name} · {m.userId?.email}
                            </p>
                          </div>
                        </button>
                      );
                    })
              }
            </div>
          </div>

          {/* Detail panel */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, display: 'flex', flexDirection: 'column', boxShadow: '0 1px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
            <AnimatePresence mode="wait">
              {!selected ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40, textAlign: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                    <MessageCircle size={24} style={{ color: 'var(--accent)' }} />
                  </div>
                  <p style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 6 }}>Select a message</p>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-4)' }}>Click any message on the left to view and respond.</p>
                </motion.div>
              ) : (
                <motion.div key={selected._id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>

                  {/* Thread header */}
                  <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                    <div>
                      <h2 style={{ fontWeight: 800, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 4 }}>{selected.subject}</h2>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)' }}>
                        From {selected.userId?.name} ({selected.userId?.email}) · {new Date(selected.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {/* Status badge */}
                      {(() => { const s = STATUS[selected.status] || STATUS.open; return (
                        <span style={{ padding: '4px 10px', borderRadius: 99, background: s.bg, color: s.color, fontSize: '0.75rem', fontWeight: 700 }}>{s.label}</span>
                      ); })()}
                      {selected.status !== 'closed' && (
                        <button onClick={() => handleClose(selected._id)}
                          style={{ padding: '6px 12px', borderRadius: 8, border: '1.5px solid var(--border)', background: 'transparent', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-3)', fontFamily: 'inherit', transition: 'all 0.12s' }}
                          onMouseEnter={e => { e.currentTarget.style.borderColor = '#FCA5A5'; e.currentTarget.style.color = '#DC2626'; }}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-3)'; }}>
                          Close thread
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Thread body */}
                  <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {/* Customer message */}
                    <div style={{ padding: '16px 18px', borderRadius: 14, background: 'var(--surface-3)', border: '1px solid var(--border)' }}>
                      <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-4)', marginBottom: 8 }}>Customer Message</p>
                      <p style={{ fontSize: '0.9375rem', color: 'var(--text-1)', lineHeight: 1.65 }}>{selected.message}</p>
                    </div>
                    {/* Admin response */}
                    {selected.adminResponse && (
                      <div style={{ padding: '16px 18px', borderRadius: 14, background: 'var(--accent-light)', borderLeft: '4px solid var(--accent)' }}>
                        <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 8 }}>Your Response</p>
                        <p style={{ fontSize: '0.9375rem', color: 'var(--text-1)', lineHeight: 1.65 }}>{selected.adminResponse}</p>
                      </div>
                    )}
                  </div>

                  {/* Reply box */}
                  {selected.status !== 'closed' && (
                    <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
                      <textarea rows={3} value={reply} onChange={e => setReply(e.target.value)}
                        placeholder="Write a response to the customer…"
                        style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1.5px solid var(--border)', background: 'var(--surface)', fontSize: '0.9rem', color: 'var(--text-1)', resize: 'none', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', marginBottom: 10 }}
                        onFocus={e => { e.target.style.borderColor = 'var(--accent)'; e.target.style.boxShadow = '0 0 0 3px rgba(108,71,255,0.12)'; }}
                        onBlur={e => { e.target.style.borderColor = 'var(--border)'; e.target.style.boxShadow = 'none'; }}
                      />
                      <button onClick={handleRespond} disabled={sending || !reply.trim()}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 10, background: 'var(--accent)', color: '#fff', border: 'none', fontWeight: 700, fontSize: '0.9rem', cursor: (sending || !reply.trim()) ? 'not-allowed' : 'pointer', opacity: (sending || !reply.trim()) ? 0.6 : 1, fontFamily: 'inherit' }}>
                        <Send size={14} /> {sending ? 'Sending…' : selected.adminResponse ? 'Update Response' : 'Send Response'}
                      </button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
