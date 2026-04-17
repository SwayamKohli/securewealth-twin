import React, { useState } from 'react';
import { DevicePhoneMobileIcon, ShieldCheckIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';

const DeviceTrust = () => {
  const { t } = useTranslation();
  const [devices, setDevices] = useState([
    {
      id: 'device-001',
      name: 'iPhone 14 Pro',
      lastActive: '2026-04-18 14:30',
      trusted: true,
      current: true
    },
    {
      id: 'device-002',
      name: 'Windows Laptop',
      lastActive: '2026-04-15 09:15',
      trusted: true,
      current: false
    },
    {
      id: 'device-003',
      name: 'Unknown Android',
      lastActive: '2026-04-10 22:45',
      trusted: false,
      current: false
    }
  ]);

  const toggleTrust = (deviceId) => {
    setDevices(devices.map(device => 
      device.id === deviceId ? { ...device, trusted: !device.trusted } : device
    ));
  };

  const revokeAccess = (deviceId) => {
    if (window.confirm('Revoke access to this device?')) {
      setDevices(devices.filter(device => device.id !== deviceId));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{t('settings.deviceTrust.title')}</h1>
        <p className="mt-1 text-sm text-gray-600">
          {t('settings.deviceTrust.description')}
        </p>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <ul className="divide-y divide-gray-200">
          {devices.map((device) => (
            <li key={device.id} className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-md ${
                    device.trusted ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <DevicePhoneMobileIcon className={`h-6 w-6 ${
                      device.trusted ? 'text-green-600' : 'text-red-600'
                    }`} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{device.name}</p>
                    <p className="text-xs text-gray-500">
                      {device.lastActive} • {device.current ? 'Current Device' : 'Inactive'}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  {device.current ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {t('settings.deviceTrust.current')}
                    </span>
                  ) : (
                    <>
                      <button
                        onClick={() => toggleTrust(device.id)}
                        className={`inline-flex items-center px-3 py-1.5 border text-xs font-medium rounded-md ${
                          device.trusted
                            ? 'bg-green-50 text-green-700 border-green-300 hover:bg-green-100'
                            : 'bg-red-50 text-red-700 border-red-300 hover:bg-red-100'
                        }`}
                      >
                        <ShieldCheckIcon className="-ml-0.5 mr-1 h-4 w-4" aria-hidden="true" />
                        {device.trusted ? t('common.protected') : t('settings.deviceTrust.untrusted')}
                      </button>
                      <button
                        onClick={() => revokeAccess(device.id)}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-xs font-medium rounded-md text-gray-700 hover:bg-gray-50"
                      >
                        <XCircleIcon className="-ml-0.5 mr-1 h-4 w-4" aria-hidden="true" />
                        {t('settings.deviceTrust.revoke')}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>{t('settings.deviceTrust.infoTitle')}:</strong> {t('settings.deviceTrust.infoText')}
        </p>
      </div>
    </div>
  );
};

export default DeviceTrust;