import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '../../lib/cn';

export default function Modal({ open, onClose, title, children, size = 'md', className }) {
  // Lock scroll
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  // Escape key
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onClose]);

  const maxWidths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-full' };

  return (
    <AnimatePresence>
      {open && (
        /* z-[9999] ensures this sits above every sidebar/sticky/stacking-context layer */
        <div
          style={{
            position: 'fixed', inset: 0,
            zIndex: 9999,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 16,
            isolation: 'isolate',   /* creates its own stacking context */
          }}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.52)',
              backdropFilter: 'blur(4px)',
              WebkitBackdropFilter: 'blur(4px)',
              zIndex: 0,
            }}
          />

          {/* Dialog box */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={cn('relative w-full rounded-2xl overflow-hidden', maxWidths[size], className)}
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              boxShadow: '0 24px 64px rgba(0,0,0,0.22)',
              maxHeight: 'calc(100vh - 32px)',
              overflowY: 'auto',
              zIndex: 1,
            }}
          >
            {(title || onClose) && (
              <div
                className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                {title && <h2 className="heading-md">{title}</h2>}
                {onClose && (
                  <button onClick={onClose} className="btn btn-ghost btn-icon-sm ml-auto" aria-label="Close">
                    <X size={17} />
                  </button>
                )}
              </div>
            )}
            <div className="p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Inline confirm dialog — replaces window.confirm */
export function ConfirmModal({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirm', danger = false }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      {description && <p className="body-md mb-6" style={{ color: 'var(--text-2)' }}>{description}</p>}
      <div style={{ display: 'flex', gap: 12 }}>
        <button onClick={onClose} className="btn btn-outline flex-1">Cancel</button>
        <button
          onClick={() => { onConfirm?.(); onClose?.(); }}
          className={`btn flex-1 ${danger ? '' : 'btn-primary'}`}
          style={danger ? { background: 'var(--rose)', color: '#fff', border: 'none' } : {}}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
