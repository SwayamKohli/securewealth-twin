import React, { useState } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import {
  HomeIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  DocumentTextIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
    { name: 'Wealth Goals', href: '/wealth/goals', icon: ChartBarIcon },
    { name: 'Security Center', href: '/security', icon: ShieldCheckIcon },
    { name: 'Phishing Scanner', href: '/security/phishing-scanner', icon: DocumentTextIcon },
    { name: 'Audit Trail', href: '/judge-audit', icon: DocumentTextIcon },
    { name: 'Settings', href: '/settings/device-trust', icon: Cog6ToothIcon },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Sidebar */}
      <Sidebar 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />
      
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:z-40 lg:bg-white lg:shadow-sm">
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-blue-600 rounded-md flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="text-lg font-semibold text-gray-900">SecureWealth</span>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-4">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <a
                key={item.name}
                href={item.href}
                className="group flex items-center rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                <Icon
                  className="mr-3 h-5 w-5 text-gray-400 group-hover:text-gray-500"
                  aria-hidden="true"
                />
                {item.name}
              </a>
            );
          })}
        </nav>

        <div className="border-t border-gray-200 px-2 py-4">
          <div className="flex items-center space-x-3 px-3">
            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
              👤
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">Rajesh Kumar</p>
              <p className="text-xs text-gray-500">Secure User</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:ml-64">
        <Header 
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
          isSidebarOpen={sidebarOpen} 
        />
        
        <main className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;