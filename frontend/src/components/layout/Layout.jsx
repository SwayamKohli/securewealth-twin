import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Target,
  ShieldCheck,
  ScanLine,
  ClipboardList,
  Settings,
  Menu,
  X,
  ShieldAlert,
  Wifi,
  Clock,
} from 'lucide-react';
import Header from './Header';

const navigation = [
  {
    group: 'Overview',
    items: [
      { name: 'Dashboard',       href: '/dashboard',                    icon: LayoutDashboard },
      { name: 'Wealth Goals',    href: '/wealth/goals',                 icon: Target },
    ],
  },
  {
    group: 'Security',
    items: [
      { name: 'Security Center', href: '/security',                     icon: ShieldCheck },
      { name: 'Phishing Scanner',href: '/security/phishing-scanner',    icon: ScanLine },
      { name: 'Audit Trail',     href: '/judge-audit',                  icon: ClipboardList },
    ],
  },
  {
    group: 'Account',
    items: [
      { name: 'Settings',        href: '/settings/device-trust',        icon: Settings },
    ],
  },
];

// ─── Trust Bar ─────────────────────────────────────────────────────────────
const TrustBar = ({ demoMode }) => {
  const now = new Date();
  const timeString = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <div
      className="h-9 flex items-center justify-between px-4 text-xs font-medium border-b"
      style={{
        backgroundColor: demoMode ? '#fff8ed' : '#f5f8f5',
        borderColor: demoMode ? '#f5c842' : '#d4e8d4',
        color: '#5a6a5a',
      }}
    >
      {/* Left — session status */}
      <div className="flex items-center gap-3">
        <span
          className="flex items-center gap-1.5"
          style={{ color: demoMode ? '#b45309' : '#2e7d32' }}
        >
          <ShieldCheck size={13} strokeWidth={2} />
          {demoMode ? 'Demo Session Active' : 'Protected Session'}
        </span>
        <span className="text-stone-300">|</span>
        <span className="flex items-center gap-1 text-stone-400">
          <Wifi size={12} strokeWidth={2} />
          Device Verified
        </span>
      </div>

      {/* Right — time + compliance note */}
      <div className="flex items-center gap-3 text-stone-400">
        <span className="hidden sm:flex items-center gap-1">
          <Clock size={12} strokeWidth={2} />
          {timeString}
        </span>
        <span className="hidden md:block text-stone-300">|</span>
        <span className="hidden md:block" style={{ color: '#9ca3af' }}>
          Simulation Only — Not Financial Advice
        </span>
      </div>
    </div>
  );
};

// ─── Nav Item ───────────────────────────────────────────────────────────────
const NavItem = ({ item, onClick }) => {
  const location = useLocation();
  const isActive =
    location.pathname === item.href ||
    location.pathname.startsWith(item.href + '/');
  const Icon = item.icon;

  return (
    <Link
      to={item.href}
      onClick={onClick}
      className="group relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors duration-150"
      style={{
        backgroundColor: isActive ? '#fef9ec' : 'transparent',
        color: isActive ? '#92400e' : '#4b5563',
      }}
    >
      {/* Active indicator bar */}
      {isActive && (
        <motion.span
          layoutId="activeNavBar"
          className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r"
          style={{ backgroundColor: '#c8a21a' }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        />
      )}

      <Icon
        size={16}
        strokeWidth={isActive ? 2.2 : 1.8}
        style={{ color: isActive ? '#c8a21a' : '#9ca3af' }}
        className="transition-colors duration-150 group-hover:text-amber-600"
      />
      <span>{item.name}</span>
    </Link>
  );
};

// ─── Sidebar Content ────────────────────────────────────────────────────────
const SidebarContent = ({ onClose }) => (
  <div className="flex h-full flex-col" style={{ backgroundColor: '#ffffff' }}>
    {/* Brand */}
    <div
      className="flex items-center justify-between px-4 py-4 border-b"
      style={{ borderColor: '#f0ede8' }}
    >
      <Link to="/dashboard" className="flex items-center gap-2.5" onClick={onClose}>
        <div
          className="h-8 w-8 rounded flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: '#9b1c1c' }}
        >
          <ShieldAlert size={16} color="#fef9c3" strokeWidth={2} />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold" style={{ color: '#1c1917', letterSpacing: '-0.01em' }}>
            SecureWealth
          </p>
          <p className="text-xs" style={{ color: '#a78bfa', display: 'none' }}>Twin</p>
          <p className="text-[10px] font-medium tracking-wide uppercase" style={{ color: '#a8977a' }}>
            PSB Suraksha
          </p>
        </div>
      </Link>

      {/* Mobile close */}
      {onClose && (
        <button
          onClick={onClose}
          className="lg:hidden p-1 rounded text-stone-400 hover:text-stone-600 transition-colors"
        >
          <X size={18} strokeWidth={2} />
        </button>
      )}
    </div>

    {/* Navigation */}
    <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-5">
      {navigation.map((group) => (
        <div key={group.group}>
          <p
            className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-widest"
            style={{ color: '#c4b89a' }}
          >
            {group.group}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => (
              <NavItem key={item.name} item={item} onClick={onClose} />
            ))}
          </div>
        </div>
      ))}
    </nav>

    {/* User profile strip */}
    <div
      className="border-t px-4 py-3 flex items-center gap-3"
      style={{ borderColor: '#f0ede8' }}
    >
      <div
        className="h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold"
        style={{ backgroundColor: '#fef3c7', color: '#92400e' }}
      >
        RK
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium truncate" style={{ color: '#1c1917' }}>
          Team AMAVAS
        </p>
        <p className="text-xs" style={{ color: '#a8977a' }}>
          Secure Account
        </p>
      </div>
    </div>
  </div>
);

// ─── Layout ──────────────────────────────────────────────────────────────────
const Layout = ({ children, demoMode }) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#f7f5f2' }}>
      {/* Trust Bar — full width, always on top */}
      <TrustBar demoMode={demoMode} />

      <div className="flex flex-1 overflow-hidden">
        {/* ── Desktop Sidebar ── */}
        <aside
          className="hidden lg:flex lg:flex-col w-56 flex-shrink-0 border-r"
          style={{ borderColor: '#ede9e3', backgroundColor: '#ffffff' }}
        >
          <SidebarContent onClose={null} />
        </aside>

        {/* ── Mobile Sidebar Overlay ── */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <>
              <motion.div
                key="overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                onClick={() => setMobileSidebarOpen(false)}
              />
              <motion.aside
                key="drawer"
                initial={{ x: -240 }}
                animate={{ x: 0 }}
                exit={{ x: -240 }}
                transition={{ type: 'spring', stiffness: 340, damping: 36 }}
                className="fixed inset-y-0 left-0 z-50 w-56 shadow-xl lg:hidden"
                style={{ backgroundColor: '#ffffff' }}
              >
                <SidebarContent onClose={() => setMobileSidebarOpen(false)} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* ── Main content area ── */}
        <div className="flex flex-col flex-1 min-w-0">
          {/* Mobile topbar */}
          <div
            className="lg:hidden flex items-center gap-3 px-4 py-3 border-b bg-white"
            style={{ borderColor: '#ede9e3' }}
          >
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="p-1.5 rounded text-stone-500 hover:bg-stone-100 transition-colors"
            >
              <Menu size={20} strokeWidth={1.8} />
            </button>
            <div className="flex items-center gap-2">
              <div
                className="h-6 w-6 rounded flex items-center justify-center"
                style={{ backgroundColor: '#9b1c1c' }}
              >
                <ShieldAlert size={12} color="#fef9c3" strokeWidth={2} />
              </div>
              <span className="text-sm font-semibold" style={{ color: '#1c1917' }}>
                SecureWealth
              </span>
            </div>
          </div>

          {/* Desktop contextual header */}
          <Header />

          {/* Page content */}
          <main className="flex-1 overflow-y-auto">
            <motion.div
              key="page"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6"
            >
              {children}
            </motion.div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default Layout;