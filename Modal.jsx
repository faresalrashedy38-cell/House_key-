import { useEffect, useRef } from 'react';

// Accessible in-page dialog (browser confirm() is blocked in some previews).
export default function Modal({ titleId, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const first = ref.current?.querySelector('button');
    first?.focus();
    const onKey = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose?.(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} ref={ref}>
        {children}
      </div>
    </div>
  );
}
