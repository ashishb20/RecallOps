import { useEffect } from 'react';
import Icon from './Icon';

const Modal = ({ isOpen, onClose, title, eyebrow, children }) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-lg rounded-panel border border-line-strong bg-surface p-6 shadow-2xl shadow-black/40"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
            <h2 className="display-title text-[28px] leading-tight">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="icon-button -mr-1 -mt-1"
            aria-label="Close dialog"
          >
            <Icon name="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
