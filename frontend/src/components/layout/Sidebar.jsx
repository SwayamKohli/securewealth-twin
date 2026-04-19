import React from 'react';
import { 
  HomeIcon, 
  ChartBarIcon, 
  ShieldCheckIcon, 
  Cog6ToothIcon,
  DocumentTextIcon,
  UserCircleIcon,
  XMarkIcon 
} from '@heroicons/react/24/outline';
import { Link, useLocation } from 'react-router-dom';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Wealth Goals', href: '/wealth/goals', icon: ChartBarIcon },
  { name: 'Security Center', href: '/security', icon: ShieldCheckIcon },
  { name: 'Phishing Scanner', href: '/security/phishing-scanner', icon: DocumentTextIcon },
  { name: 'Audit Trail', href: '/judge-audit', icon: DocumentTextIcon },
  { name: 'Settings', href: '/settings', icon: Cog6ToothIcon },
];

const Sidebar = ({ isOpen, onClose }) => {
  const location = useLocation();

  return (
    <div
      className={`fixed inset-0 z-30 flex lg:hidden ${isOpen ? 'block' : 'hidden'}`}
      onClick={onClose}
      aria-hidden="true"
    >
      <div className="fixed inset-0 bg-black bg-opacity-50" aria-hidden="true" />
      <div className="relative flex w-full max-w-xs flex-col bg-white">
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-blue-600 rounded-md flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="text-lg font-semibold text-gray-900">SecureWealth</span>
          </div>
          <button
            type="button"
            className="rounded-md bg-white p-1 text-gray-400 hover:text-gray-500 focus:outline-none"
            onClick={onClose}
          >
            <span className="sr-only">Close sidebar</span>
            <XMarkIcon className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-4">
          <div className="space-y-1">
            {navigation.map((item) => {
              const isActive =
                location.pathname === item.href ||
                location.pathname.startsWith(item.href + '/');

              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`group flex items-center rounded-md px-3 py-2 text-sm font-medium ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  onClick={onClose}
                >
                  <item.icon
                    className={`mr-3 h-5 w-5 ${
                      isActive
                        ? 'text-blue-500'
                        : 'text-gray-400 group-hover:text-gray-500'
                    }`}
                    aria-hidden="true"
                  />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-gray-200 px-2 py-4">
          <div className="flex items-center space-x-3 px-3">
            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
              <UserCircleIcon className="h-6 w-6 text-gray-500" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Rajesh Kumar</p>
              <p className="text-xs text-gray-500">Secure User</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;