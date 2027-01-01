import { useState, useEffect, useRef } from "react";
import Icon from "./Icon";

const NOTIFICATION_API_URL =
  import.meta.env.VITE_NOTIFICATION_API_URL || "http://localhost:8085";

const NotificationBell = ({ userId }) => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!userId) return undefined;

    const fetchUnreadCount = async () => {
      try {
        const res = await fetch(
          `${NOTIFICATION_API_URL}/api/v1/notifications/unread-count?userId=${userId}`
        );
        if (res.ok) {
          const data = await res.json();
          setUnreadCount(data.count || 0);
        }
      } catch {
        // Notification service offline: ignore silently
      }
    };

    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [userId]);

  useEffect(() => {
    if (!isOpen || !userId) return undefined;

    const fetchFeed = async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `${NOTIFICATION_API_URL}/api/v1/notifications/in-app?userId=${userId}&limit=10`
        );
        if (res.ok) {
          const data = await res.json();
          setNotifications(Array.isArray(data) ? data : []);
        }
      } catch {
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchFeed();
    return undefined;
  }, [isOpen, userId]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await fetch(
        `${NOTIFICATION_API_URL}/api/v1/notifications/${id}/read?userId=${userId}`,
        { method: "PUT" }
      );
      setNotifications((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isRead: true } : item))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Ignore
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="icon-button relative border-line"
        aria-label="Notifications"
        aria-expanded={isOpen}
        title="Notifications"
      >
        <Icon name="bell" size={17} />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose px-1 font-mono text-[9px] font-medium leading-none text-canvas">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-11 z-50 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-card border border-line-strong bg-surface">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h3 className="text-sm text-ink">Notifications</h3>
            {unreadCount > 0 && (
              <span className="font-mono text-[11px] text-gold">
                {unreadCount} unread
              </span>
            )}
          </div>

          <div className="max-h-80 divide-y divide-line overflow-y-auto">
            {loading ? (
              <div className="p-4 text-sm text-ink-muted">Loading notifications...</div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center text-sm text-ink-muted">
                No notifications yet
              </div>
            ) : (
              notifications.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => !item.isRead && handleMarkAsRead(item.id)}
                  className={`block w-full px-4 py-3 text-left transition-colors duration-150 hover:bg-hover ${
                    item.isRead ? "bg-surface" : "bg-raised"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-medium text-ink">{item.title}</p>
                    {!item.isRead && (
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    )}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                    {item.body}
                  </p>
                  <p className="mt-1.5 font-mono text-[10px] text-ink-muted">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString()
                      : "Recent"}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
