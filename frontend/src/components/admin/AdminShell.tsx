import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Landmark, Users, CheckSquare, FileText,
  BarChart3, History, Shield, Settings, X, Menu,
  Bell, Plus, ArrowLeft, LogOut,
  ChevronRight, ShieldAlert,
  Upload, Sparkles,
} from 'lucide-react';
import {
  getAdminAuth, setAdminAuth, getActiveAssistedSession,
  endAssistedSession, getAdminNotifications, markNotificationRead,
  markAllNotificationsRead, type AssistedSession, type AdminNotification,
} from '../../data/adminStore';

const navItems = [
  { path: '/admin', label: 'Command Center', icon: LayoutDashboard },
  { path: '/admin/schemes', label: 'Scheme Management', icon: Landmark },
  { path: '/admin/users', label: 'User Management', icon: Users },
  { path: '/admin/verifications', label: 'Verification Queue', icon: CheckSquare },
  { path: '/admin/documents', label: 'Source Documents', icon: FileText },
  { path: '/admin/analytics', label: 'Analytics & Impact', icon: BarChart3 },
  { path: '/admin/audit-logs', label: 'Audit Logs', icon: History },
  { path: '/admin/settings', label: 'System Settings', icon: Settings },
];

export default function AdminShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const auth = getAdminAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showQuickCreate, setShowQuickCreate] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [assistedSession, setAssistedSession] = useState<AssistedSession | null>(getActiveAssistedSession());
  const [notifications, setNotifications] = useState<AdminNotification[]>(getAdminNotifications());

  // Listen for storage events
  useEffect(() => {
    const handleUpdate = () => {
      setAssistedSession(getActiveAssistedSession());
      setNotifications(getAdminNotifications());
    };
    window.addEventListener('admin_store_udyamvaani_admin_assisted_session', handleUpdate);
    window.addEventListener('admin_store_udyamvaani_admin_notifications', handleUpdate);
    return () => {
      window.removeEventListener('admin_store_udyamvaani_admin_assisted_session', handleUpdate);
      window.removeEventListener('admin_store_udyamvaani_admin_notifications', handleUpdate);
    };
  }, []);

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  const handleLogout = () => {
    setAdminAuth(null);
    navigate('/login');
  };

  const handleEndAssisted = () => {
    endAssistedSession();
    setAssistedSession(null);
  };

  // Compute breadcrumbs
  const getBreadcrumb = () => {
    const matched = navItems.find(item => item.path === location.pathname);
    if (matched) return matched.label;
    if (location.pathname === '/admin/schemes/new') return 'New Scheme Wizard';
    return 'Admin';
  };

  const currentDate = new Date().toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-cream text-primary-text font-sans flex flex-col selection:bg-teal selection:text-white relative">
      {/* Background ambient pattern */}
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(15,118,110,0.03),transparent_40%),radial-gradient(circle_at_85%_80%,rgba(245,158,11,0.03),transparent_50%)] pointer-events-none" />

      {/* ─── ACTIVE ASSISTED SUPPORT SESSION BANNER ─── */}
      <AnimatePresence>
        {assistedSession && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gradient-to-r from-saffron-dark via-amber-700 to-amber-800 text-white px-4 py-2.5 text-xs font-bold flex flex-wrap items-center justify-between gap-3 shadow-md z-50"
          >
            <div className="flex items-center gap-2">
              <ShieldAlert size={16} className="animate-pulse shrink-0" />
              <span>
                Active Assisted Support Session with <span className="underline font-extrabold">{assistedSession.userName}</span> ({assistedSession.userId})
              </span>
              <span className="hidden md:inline text-white/80">• Purpose: {assistedSession.purpose}</span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-black/20 text-[10px]">
                Consent Verified
              </span>
            </div>
            <button
              onClick={handleEndAssisted}
              className="px-3 py-1 rounded-lg bg-white text-amber-900 font-extrabold text-[11px] hover:bg-white/90 transition-all shadow-sm"
            >
              End Assisted Session
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-1 min-h-0 relative z-10">
        {/* ─── DESKTOP & TABLET SIDEBAR ─── */}
        <aside className="hidden lg:flex flex-col w-64 bg-white text-primary-text shrink-0 border-r border-forest/10 relative z-30 justify-between">
          <div>
            {/* Brand */}
            <div className="p-5 border-b border-forest/10 flex items-center justify-between">
              <Link to="/admin" className="flex items-center gap-3 group">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-forest to-teal flex items-center justify-center font-black text-lg text-white shadow-md shadow-forest/20 group-hover:scale-105 transition-transform">
                  V
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-sm tracking-tight text-forest">ArthSaarthi</span>
                    <span className="px-1.5 py-0.2 rounded bg-forest/10 text-forest font-mono text-[9px] font-extrabold tracking-wider uppercase">
                      Admin
                    </span>
                  </div>
                  <p className="text-[10px] text-muted font-medium">Intelligence Command Center</p>
                </div>
              </Link>
            </div>

            {/* Navigation List */}
            <nav className="p-3 space-y-1">
              {navItems.map(item => {
                const Icon = item.icon;
                const active = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                      active
                        ? 'bg-forest text-white shadow-md shadow-forest/20'
                        : 'text-muted hover:text-primary-text hover:bg-forest/5'
                    }`}
                  >
                    <Icon size={16} className={active ? 'text-white' : 'text-forest/70'} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Sidebar Footer User Info */}
          <div className="p-3 border-t border-forest/10 space-y-2">
            <div className="p-3 rounded-2xl bg-cream/70 border border-forest/10 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-forest flex items-center justify-center font-black text-xs text-white shadow-xs">
                {auth?.avatar || 'AR'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-primary-text truncate">{auth?.name || 'Ananya Rao'}</p>
                <span className="inline-block px-1.5 py-0.5 rounded bg-forest/10 text-forest text-[9px] font-bold">
                  Super Administrator
                </span>
              </div>
            </div>

            <button
              onClick={() => navigate('/dashboard')}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-forest/5 hover:bg-forest/10 text-forest text-xs font-bold border border-forest/10 transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Switch to User App</span>
            </button>
          </div>
        </aside>

        {/* ─── MOBILE SIDEBAR DRAWER ─── */}
        <AnimatePresence>
          {sidebarOpen && (
            <div className="fixed inset-0 z-50 lg:hidden flex">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="absolute inset-0 bg-black/40 backdrop-blur-xs"
              />
              <motion.div
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="relative w-72 bg-white text-primary-text flex flex-col justify-between p-4 h-full z-10 shadow-2xl border-r border-forest/10"
              >
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-forest/10">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-forest flex items-center justify-center font-black text-sm text-white">V</div>
                      <div>
                        <span className="font-extrabold text-sm text-forest block">ArthSaarthi AI</span>
                        <span className="text-[10px] text-muted">Admin Console</span>
                      </div>
                    </div>
                    <button onClick={() => setSidebarOpen(false)} className="p-1 rounded-lg text-muted hover:text-primary-text hover:bg-cream">
                      <X size={18} />
                    </button>
                  </div>

                  <nav className="mt-4 space-y-1">
                    {navItems.map(item => {
                      const Icon = item.icon;
                      const active = location.pathname === item.path;
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold ${
                            active ? 'bg-forest text-white shadow-sm' : 'text-muted hover:text-primary-text hover:bg-forest/5'
                          }`}
                        >
                          <Icon size={16} />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </nav>
                </div>

                <div className="pt-4 border-t border-forest/10 space-y-2">
                  <button
                    onClick={() => navigate('/dashboard')}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-forest/5 hover:bg-forest/10 text-forest text-xs font-bold border border-forest/10"
                  >
                    <ArrowLeft size={13} /> Switch to User App
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ─── MAIN CONTENT CONTAINER ─── */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar Header */}
          <header className="bg-white/80 backdrop-blur-md border-b border-forest/10 px-4 sm:px-6 py-3.5 sticky top-0 z-30 shadow-xs flex items-center justify-between gap-3">
            {/* Left: Mobile Menu & Breadcrumbs */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-cream text-primary-text hover:bg-forest/5 border border-forest/10"
                aria-label="Open navigation menu"
              >
                <Menu size={18} />
              </button>

              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="text-muted hidden sm:inline">Admin Center</span>
                <ChevronRight size={13} className="text-muted/50 hidden sm:inline" />
                <span className="text-primary-text font-extrabold">{getBreadcrumb()}</span>
              </div>

              {/* Status Pill */}
              <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-bold border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>All systems operational</span>
              </div>
            </div>

            {/* Right: Quick Action, Search, Notifications, Profile */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Date */}
              <span className="hidden md:inline text-[11px] font-bold text-muted bg-cream px-3 py-1.5 rounded-xl border border-forest/10">
                {currentDate}
              </span>

              {/* Quick Create Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowQuickCreate(!showQuickCreate)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-forest text-white font-extrabold text-xs shadow-sm hover:bg-forest-light transition-all"
                >
                  <Plus size={14} />
                  <span className="hidden sm:inline">Quick Action</span>
                </button>

                <AnimatePresence>
                  {showQuickCreate && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowQuickCreate(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-forest/10 py-1.5 z-50 text-xs font-bold text-primary-text"
                      >
                        <button
                          onClick={() => {
                            setShowQuickCreate(false);
                            navigate('/admin/schemes/new');
                          }}
                          className="w-full px-3.5 py-2 hover:bg-cream flex items-center gap-2 text-left transition-colors"
                        >
                          <Landmark size={14} className="text-forest" />
                          <span>Add New Scheme</span>
                        </button>
                        <button
                          onClick={() => {
                            setShowQuickCreate(false);
                            navigate('/admin/documents');
                          }}
                          className="w-full px-3.5 py-2 hover:bg-cream flex items-center gap-2 text-left transition-colors"
                        >
                          <Upload size={14} className="text-teal" />
                          <span>Upload Source Doc</span>
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              {/* Notifications Popover */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="w-9 h-9 rounded-xl bg-cream border border-forest/10 flex items-center justify-center text-primary-text hover:bg-forest/5 relative transition-colors"
                  aria-label="Notifications"
                >
                  <Bell size={16} />
                  {unreadNotifCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-error text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-xs">
                      {unreadNotifCount}
                    </span>
                  )}
                </button>

                <AnimatePresence>
                  {showNotifications && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowNotifications(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border border-forest/10 p-4 z-50 space-y-3"
                      >
                        <div className="flex items-center justify-between pb-2 border-b border-forest/8">
                          <span className="font-extrabold text-xs text-primary-text">
                            Admin Notifications ({unreadNotifCount})
                          </span>
                          <button
                            onClick={() => setNotifications(markAllNotificationsRead())}
                            className="text-[11px] font-bold text-forest hover:underline"
                          >
                            Mark all read
                          </button>
                        </div>

                        <div className="space-y-2 max-h-72 overflow-y-auto">
                          {notifications.map(n => (
                            <div
                              key={n.id}
                              onClick={() => {
                                markNotificationRead(n.id);
                                if (n.link) {
                                  setShowNotifications(false);
                                  navigate(n.link);
                                }
                              }}
                              className={`p-3 rounded-2xl border text-xs cursor-pointer transition-colors ${
                                n.read ? 'bg-cream/40 border-forest/5 text-muted' : 'bg-white border-forest/15 shadow-xs text-primary-text'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-extrabold text-[11px]">{n.title}</span>
                                <span className="text-[10px] text-muted">{n.timestamp}</span>
                              </div>
                              <p className="text-[11px] text-muted leading-snug">{n.message}</p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>

              {/* Profile Menu */}
              <div className="relative">
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-2 p-1.5 rounded-xl bg-cream border border-forest/10 hover:bg-forest/5 transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-forest text-white font-bold text-xs flex items-center justify-center shadow-xs">
                    {auth?.avatar || 'AR'}
                  </div>
                </button>

                <AnimatePresence>
                  {showProfileMenu && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-forest/10 p-3 z-50 space-y-2"
                      >
                        <div className="p-2.5 bg-cream/70 rounded-xl space-y-0.5">
                          <p className="font-extrabold text-xs text-primary-text">{auth?.name || 'Ananya Rao'}</p>
                          <p className="text-[10px] font-semibold text-forest">{auth?.role || 'Super Administrator'}</p>
                          <p className="text-[10px] text-muted">{auth?.department || 'Scheme Verification Team'}</p>
                        </div>

                        <div className="pt-1 border-t border-forest/5 space-y-1">
                          <button
                            onClick={() => {
                              setShowProfileMenu(false);
                              navigate('/admin/settings');
                            }}
                            className="w-full px-3 py-2 text-left rounded-lg text-xs font-bold text-primary-text hover:bg-cream flex items-center gap-2 transition-colors"
                          >
                            <Settings size={14} /> System Settings
                          </button>
                          <button
                            onClick={handleLogout}
                            className="w-full px-3 py-2 text-left rounded-lg text-xs font-bold text-error hover:bg-error/10 flex items-center gap-2 transition-colors"
                          >
                            <LogOut size={14} /> Sign Out Admin Session
                          </button>
                        </div>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          {/* Page Content Rendered Here */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
