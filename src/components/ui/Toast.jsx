import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useState, useCallback, useRef } from 'react';

const CONFIG = {
  success: { icon: CheckCircle2, bg: 'var(--green-bg)', border: 'rgba(34,197,94,0.3)', color: 'var(--green)' },
  error:   { icon: AlertCircle,  bg: 'var(--red-bg)',   border: 'rgba(239,68,68,0.3)',  color: 'var(--red)' },
  info:    { icon: Info,         bg: 'var(--blue-bg)',  border: 'rgba(59,130,246,0.3)', color: 'var(--blue)' },
};

function infer(msg) {
  if (!msg) return 'info';
  if (/error|fail|could not|unable|invalid|wrong/i.test(msg)) return 'error';
  if (/added|saved|removed|sent|success|updated|created|done/i.test(msg)) return 'success';
  return 'info';
}

export function Toast({ message, type, onDismiss }) {
  if (!message) return null;
  const t = type || infer(message);
  const { icon: Icon, bg, border, color } = CONFIG[t] || CONFIG.info;
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          key={message}
          initial={{ opacity: 0, y: -10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
          role="status" aria-live="polite"
          className="fixed top-20 right-4 sm:right-5 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium max-w-sm"
          style={{ background: bg, border: `1px solid ${border}`, color, boxShadow: 'var(--shadow-xl)' }}
        >
          <Icon size={16} className="shrink-0" />
          <span className="flex-1 leading-snug">{message}</span>
          {onDismiss && (
            <button onClick={onDismiss} className="shrink-0 opacity-60 hover:opacity-100 transition-opacity" aria-label="Dismiss">
              <X size={13} />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function useToast(duration = 2500) {
  const [msg, setMsg] = useState('');
  const [type, setType] = useState('info');
  const timer = useRef(null);
  const show = useCallback((m, t) => {
    if (timer.current) clearTimeout(timer.current);
    setMsg(m); setType(t || infer(m));
    timer.current = setTimeout(() => setMsg(''), duration);
  }, [duration]);
  const hide = useCallback(() => { if (timer.current) clearTimeout(timer.current); setMsg(''); }, []);
  return { message: msg, type, show, hide };
}

export default Toast;
