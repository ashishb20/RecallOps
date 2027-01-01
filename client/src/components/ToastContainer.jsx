import { useEffect, useState } from "react";
import Icon from "./Icon";

const toneStyles = {
  success: { border: "border-sage/30", icon: "text-sage", name: "checkCircle" },
  error: { border: "border-rose/30", icon: "text-rose", name: "alert" },
  warning: { border: "border-gold/30", icon: "text-gold", name: "alert" },
  info: { border: "border-blue/30", icon: "text-blue", name: "clock" },
};

const Toast = ({ toast, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const style = toneStyles[toast.type] || toneStyles.info;

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 10);
    return () => clearTimeout(timer);
  }, []);

  const handleClose = () => setIsExiting(true);

  useEffect(() => {
    let timer;
    if (isExiting) {
      timer = setTimeout(() => onClose(toast.id), 300);
    } else {
      timer = setTimeout(() => setIsExiting(true), toast.duration - 300);
    }
    return () => clearTimeout(timer);
  }, [isExiting, toast.duration, toast.id, onClose]);

  return (
    <div
      className={`flex items-start gap-3 rounded-card border bg-surface p-4 pr-3 shadow-xl shadow-black/30 transition-[transform,opacity] duration-200 ease-out ${style.border} ${
        isVisible && !isExiting
          ? "translate-x-0 opacity-100"
          : "translate-x-4 opacity-0"
      }`}
      role="alert"
      aria-live="polite"
    >
      <span className={`mt-0.5 ${style.icon}`}>
        <Icon name={style.name} size={16} />
      </span>
      <p className="flex-1 text-sm leading-snug text-ink">{toast.message}</p>
      <button
        type="button"
        onClick={handleClose}
        className="text-ink-muted transition-colors duration-150 hover:text-ink"
        aria-label="Dismiss notification"
      >
        <Icon name="x" size={15} />
      </button>
    </div>
  );
};

const ToastContainer = ({ toasts, onClose }) => {
  if (toasts.length === 0) return null;
  return (
    <div
      className="pointer-events-none fixed right-4 top-20 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
      aria-live="polite"
      aria-atomic="false"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast toast={toast} onClose={onClose} />
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
