import { useState, useEffect } from 'react';
import { MessageCircle, Send, CheckCircle2, Clock, XCircle } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { getAllMessages, respondToMessage, closeMessage } from '../api/contact';

const STATUS_TABS = ['all', 'open', 'responded', 'closed'];
const STATUS_STYLE = {
  open: { label: 'Open', icon: Clock, style: 'bg-amber-100 text-amber-700' },
  responded: { label: 'Responded', icon: CheckCircle2, style: 'bg-green-100 text-green-700' },
  closed: { label: 'Closed', icon: XCircle, style: 'bg-slate-100 text-slate-500' },
};

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [responseText, setResponseText] = useState('');
  const [sending, setSending] = useState(false);

  const loadMessages = () => {
    setLoading(true);
    getAllMessages().then((data) => setMessages(data.messages)).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const filtered = activeTab === 'all' ? messages : messages.filter((m) => m.status === activeTab);
  const selected = messages.find((m) => m._id === selectedId);

  const handleRespond = async () => {
    if (!responseText.trim()) return;
    setSending(true);
    try {
      await respondToMessage(selectedId, responseText);
      setResponseText('');
      loadMessages();
    } finally {
      setSending(false);
    }
  };

  const handleClose = async (id) => {
    await closeMessage(id);
    loadMessages();
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900">Support Inbox</h1>
        <p className="text-slate-500 mt-1 mb-6">Customer messages and issue reports.</p>

        <div className="flex gap-1 bg-slate-100 rounded-full p-1 w-fit mb-6">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${
                activeTab === tab ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Message list */}
          <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 overflow-hidden max-h-[600px] overflow-y-auto">
            {loading ? (
              <p className="p-6 text-center text-slate-400 text-sm">Loading…</p>
            ) : filtered.length === 0 ? (
              <p className="p-6 text-center text-slate-400 text-sm">No messages here.</p>
            ) : (
              filtered.map((m) => {
                const status = STATUS_STYLE[m.status];
                return (
                  <button
                    key={m._id}
                    onClick={() => { setSelectedId(m._id); setResponseText(''); }}
                    className={`w-full text-left p-4 border-b border-slate-100 hover:bg-slate-50 transition ${
                      selectedId === m._id ? 'bg-slate-50' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-sm text-slate-900 truncate">{m.subject}</span>
                      <span className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold ${status.style}`}>
                        {status.label}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{m.userId?.name} · {m.userId?.email}</p>
                  </button>
                );
              })
            )}
          </div>

          {/* Detail panel */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
            {!selected ? (
              <div className="h-full flex flex-col items-center justify-center py-20 text-slate-400">
                <MessageCircle size={32} className="mb-3 text-slate-300" />
                Select a message to view details
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">{selected.subject}</h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                      From {selected.userId?.name} ({selected.userId?.email}) ·{' '}
                      {new Date(selected.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                  {selected.status !== 'closed' && (
                    <button
                      onClick={() => handleClose(selected._id)}
                      className="text-xs font-medium text-slate-400 hover:text-red-600 transition"
                    >
                      Close thread
                    </button>
                  )}
                </div>

                <div className="bg-slate-50 rounded-xl p-4 mb-4">
                  <p className="text-sm text-slate-700">{selected.message}</p>
                </div>

                {selected.adminResponse && (
                  <div className="bg-primary/5 rounded-xl p-4 border-l-2 border-primary mb-4">
                    <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1">Your Response</p>
                    <p className="text-sm text-slate-700">{selected.adminResponse}</p>
                  </div>
                )}

                {selected.status !== 'closed' && (
                  <div>
                    <textarea
                      rows={4}
                      value={responseText}
                      onChange={(e) => setResponseText(e.target.value)}
                      placeholder="Write a response…"
                      className="w-full px-4 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary resize-none text-sm mb-3"
                    />
                    <button
                      onClick={handleRespond}
                      disabled={sending || !responseText.trim()}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold text-sm transition"
                    >
                      <Send size={14} />
                      {sending ? 'Sending…' : selected.adminResponse ? 'Update Response' : 'Send Response'}
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}