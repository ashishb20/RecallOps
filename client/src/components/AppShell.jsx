import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Brand from "./Brand";
import Icon from "./Icon";
import NotificationBell from "./NotificationBell";
import Footer from "./Footer";
import { formatLongDate } from "../utils/revision";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { to: "/study", label: "Study", icon: "study" },
  { to: "/topics", label: "Topics", icon: "topics" },
  { to: "/analytics", label: "Analytics", icon: "analytics" },
];

const initialsFor = (name = "") => {
  const parts = String(name).trim().split(/[\s_]+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const AppShell = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const initials = initialsFor(user?.username || user?.email);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleLogout = async () => {
    setMobileOpen(false);
    setProfileOpen(false);
    await logout();
    navigate("/login");
  };

  const sidebarContent = (
    <>
      <div className="px-5 pb-6 pt-6">
        <Brand />
      </div>

      <div className="px-5">
        <p className="eyebrow mb-3">Workspace</p>
        <nav className="flex flex-col gap-1" aria-label="Workspace">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex h-10 items-center gap-3 rounded-control border px-3 text-sm transition-colors duration-150 ${
                  isActive
                    ? "border-line bg-raised text-ink"
                    : "border-transparent text-ink-secondary hover:bg-hover hover:text-ink"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className={isActive ? "text-gold" : "text-ink-muted"}>
                    <Icon name={item.icon} size={18} />
                  </span>
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="mt-auto border-t border-line p-4">
        <div className="flex items-center gap-3 px-1">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-raised text-xs font-medium text-ink">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm text-ink">
              {user?.username || "Account"}
            </p>
            <p className="truncate text-xs text-ink-muted">{user?.email || ""}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex h-9 w-full items-center gap-2 rounded-control px-2 text-xs text-ink-secondary transition-colors duration-150 hover:bg-hover hover:text-ink"
        >
          <Icon name="logout" size={15} />
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[275px] flex-col border-r border-line bg-sidebar lg:flex">
        {sidebarContent}
      </aside>

      <div className="flex min-h-screen flex-col lg:pl-[275px]">
        <header className="sticky top-0 z-30 border-b border-line bg-canvas">
          <div className="flex h-16 items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="icon-button border-line lg:hidden"
                aria-label="Open navigation"
              >
                <Icon name="menu" size={18} />
              </button>
              <p className="truncate text-xs text-ink-secondary">
                {formatLongDate()}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <NotificationBell userId={user?._id || user?.id} />

              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((prev) => !prev)}
                  className="flex h-9 items-center gap-2 rounded-control border border-line px-2.5 text-xs text-ink-secondary transition-colors duration-150 hover:border-line-strong hover:bg-hover hover:text-ink"
                  aria-label="Account menu"
                  aria-expanded={profileOpen}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-raised text-[10px] font-medium text-ink">
                    {initials}
                  </span>
                  <Icon name="chevronDown" size={14} />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-11 z-50 w-60 rounded-card border border-line-strong bg-surface p-3 shadow-xl shadow-black/30">
                    <div className="border-b border-line px-2 pb-3">
                      <p className="truncate text-sm text-ink">
                        {user?.username || "Account"}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-ink-muted">
                        {user?.email || ""}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-2 flex h-9 w-full items-center gap-2 rounded-control px-2 text-xs text-ink-secondary transition-colors duration-150 hover:bg-hover hover:text-ink"
                    >
                      <Icon name="logout" size={15} />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 px-5 py-7 sm:px-8 sm:py-8 lg:px-10 lg:py-9">
          <div className="mx-auto w-full max-w-[1280px]">
            <Outlet />
          </div>
        </main>

        <Footer />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            className="absolute inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          />
          <aside className="relative flex h-full w-[275px] max-w-[85vw] flex-col border-r border-line bg-sidebar">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="icon-button absolute right-3 top-4 z-10 border-line"
              aria-label="Close navigation"
            >
              <Icon name="x" size={17} />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}
    </div>
  );
};

export default AppShell;
