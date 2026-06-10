import React, { useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe,
  Bell,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import i18n from '../../i18n/i18n';

// ─── Route metadata ──────────────────────────────────────────────────────────
const ROUTE_META = {
  '/dashboard':                    { title: 'Dashboard',        crumb: ['Home', 'Dashboard'] },
  '/':                             { title: 'Dashboard',        crumb: ['Home', 'Dashboard'] },
  '/wealth/goals':                 { title: 'Wealth Goals',     crumb: ['Home', 'Wealth Goals'] },
  '/security':                     { title: 'Security Center',  crumb: ['Home', 'Security'] },
  '/security/phishing-scanner':    { title: 'Phishing Scanner', crumb: ['Home', 'Security', 'Phishing Scanner'] },
  '/judge-audit':                  { title: 'Audit Trail',      crumb: ['Home', 'Audit Trail'] },
  '/settings/device-trust':        { title: 'Device Trust',     crumb: ['Home', 'Settings', 'Device Trust'] },
  '/settings/session':             { title: 'Session Settings', crumb: ['Home', 'Settings', 'Session'] },
};

const CRUMB_HREFS = {
  'Home':             '/dashboard',
  'Wealth Goals':     '/wealth/goals',
  'Security':         '/security',
  'Phishing Scanner': '/security/phishing-scanner',
  'Audit Trail':      '/judge-audit',
  'Settings':         '/settings/device-trust',
  'Device Trust':     '/settings/device-trust',
  'Session':          '/settings/session',
  'Dashboard':        '/dashboard',
};

// ─── Notification mock ────────────────────────────────────────────────────────
const MOCK_NOTIFICATIONS = [
  {
    id: 1,
    type: 'warning',
    message: 'Unusual login attempt detected from new device.',
    time: '2 min ago',
  },
  {
    id: 2,
    type: 'safe',
    message: 'Your last transfer of ₹12,000 was verified successfully.',
    time: '18 min ago',
  },
];

// ─── Notification Panel ──────────────────────────────────────────────────────
const NotificationPanel = ({ onClose }) => (
  <motion.div
    initial={{ opacity: 0, y: -8, scale: 0.97 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -8, scale: 0.97 }}
    transition={{ duration: 0.18, ease: 'easeOut' }}
    className="absolute right-0 top-full mt-2 w-80 rounded-xl border shadow-lg overflow-hidden z-50"
    style={{ backgroundColor: '#ffffff', borderColor: '#ede9e3' }}
  >
    <div
      className="px-4 py-3 border-b flex items-center justify-between"
      style={{ borderColor: '#f0ede8' }}
    >
      <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#a8977a' }}>
        Alerts
      </span>
      <button
        onClick={onClose}
        className="text-xs font-medium transition-colors"
        style={{ color: '#9b1c1c' }}
      >
        Mark all read
      </button>
    </div>

    <ul className="divide-y" style={{ borderColor: '#f7f5f2' }}>
      {MOCK_NOTIFICATIONS.map((n) => (
        <li key={n.id} className="flex items-start gap-3 px-4 py-3">
          <span className="mt-0.5 flex-shrink-0">
            {n.type === 'warning' ? (
              <AlertTriangle size={14} strokeWidth={2} style={{ color: '#b45309' }} />
            ) : (
              <ShieldCheck size={14} strokeWidth={2} style={{ color: '#2e7d32' }} />
            )}
          </span>
          <div className="min-w-0">
            <p className="text-xs leading-snug" style={{ color: '#374151' }}>{n.message}</p>
            <p className="mt-0.5 text-[10px]" style={{ color: '#a8977a' }}>{n.time}</p>
          </div>
        </li>
      ))}
    </ul>

    <div
      className="px-4 py-2.5 text-center border-t"
      style={{ borderColor: '#f0ede8', backgroundColor: '#faf9f7' }}
    >
      <Link
        to="/security"
        onClick={onClose}
        className="text-xs font-medium"
        style={{ color: '#9b1c1c' }}
      >
        View Security Center
      </Link>
    </div>
  </motion.div>
);

// ─── Language Toggle ──────────────────────────────────────────────────────────
const LangToggle = () => {
  const isHindi = i18n.language === 'hi';

  return (
    <button
      onClick={() => i18n.changeLanguage(isHindi ? 'en' : 'hi')}
      className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors"
      style={{
        color: '#6b7280',
        backgroundColor: 'transparent',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f7f5f2')}
      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
      aria-label="Switch language"
    >
      <Globe size={13} strokeWidth={2} />
      <span>{isHindi ? 'हिं / EN' : 'EN / हिं'}</span>
    </button>
  );
};

// ─── Header ───────────────────────────────────────────────────────────────────
const Header = () => {
  const location = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);

  const meta = ROUTE_META[location.pathname] ?? { title: 'SecureWealth', crumb: ['Home'] };
  const unreadCount = MOCK_NOTIFICATIONS.filter((n) => n.type === 'warning').length;

  return (
    <header
      className="flex items-center justify-between px-6 py-3.5 border-b"
      style={{
        backgroundColor: '#ffffff',
        borderColor: '#ede9e3',
        minHeight: '60px',
      }}
    >
      {/* Left — Title + Breadcrumb */}
      <div>
        <h1
          className="text-base font-semibold leading-none"
          style={{ color: '#1c1917', letterSpacing: '-0.015em' }}
        >
          {meta.title}
        </h1>

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1 mt-1" aria-label="Breadcrumb">
          {meta.crumb.map((segment, idx) => {
            const isLast = idx === meta.crumb.length - 1;
            return (
              <React.Fragment key={segment}>
                {isLast ? (
                  <span
                    className="text-xs font-medium"
                    style={{ color: '#c8a21a' }}
                  >
                    {segment}
                  </span>
                ) : (
                  <Link
                    to={CRUMB_HREFS[segment] ?? '/dashboard'}
                    className="text-xs transition-colors"
                    style={{ color: '#a8977a' }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = '#1c1917')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = '#a8977a')}
                  >
                    {segment}
                  </Link>
                )}
                {!isLast && (
                  <ChevronRight size={11} strokeWidth={2} style={{ color: '#d1cdc7' }} />
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Right — utilities */}
      <div className="flex items-center gap-1">
        <LangToggle />

        {/* Divider */}
        <span
          className="mx-1 h-4 w-px"
          style={{ backgroundColor: '#e7e4df' }}
        />

        {/* Notification bell */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen((v) => !v)}
            className="relative flex items-center justify-center h-8 w-8 rounded-md transition-colors"
            style={{ color: '#6b7280' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f7f5f2')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            aria-label="Notifications"
          >
            <Bell size={16} strokeWidth={1.8} />
            {unreadCount > 0 && (
              <span
                className="absolute top-1 right-1 h-2 w-2 rounded-full border-2 border-white"
                style={{ backgroundColor: '#9b1c1c' }}
              />
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <NotificationPanel onClose={() => setNotifOpen(false)} />
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Header;