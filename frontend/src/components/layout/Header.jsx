import React from 'react';
import { Bars3Icon, XMarkIcon, GlobeAltIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import i18n from '../../i18n/i18n';

const Header = ({ onToggleSidebar, isSidebarOpen }) => {
  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="flex items-center">
          <Link to="/dashboard" className="flex items-center space-x-2">
            <div className="h-8 w-8 bg-blue-600 rounded-md flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="text-xl font-semibold text-gray-900 hidden sm:block">
              SecureWealth Twin
            </span>
          </Link>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* Language Toggle */}
          <button
            onClick={() => {
              const current = i18n.language;
              i18n.changeLanguage(current === 'en' ? 'hi' : 'en');
            }}
            className="inline-flex items-center text-sm text-gray-700 hover:text-gray-900"
            aria-label="Switch language"
          >
            <GlobeAltIcon className="h-5 w-5 mr-1" aria-hidden="true" />
            {i18n.language === 'en' ? 'EN / HI' : 'हिं / EN'}
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-md p-2 text-gray-700 hover:bg-gray-100 hover:text-gray-900 focus:outline-none sm:hidden"
            onClick={onToggleSidebar}
            aria-expanded="false"
            aria-label="Toggle sidebar"
          >
            {isSidebarOpen ? (
              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Bars3Icon className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;