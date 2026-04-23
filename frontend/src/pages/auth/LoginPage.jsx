import React, { useState, useEffect } from 'react';
import { ArrowRightIcon, DevicePhoneMobileIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const LoginPage = () => {
  const { t } = useTranslation();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [deviceTrusted, setDeviceTrusted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const generateDeviceId = () => {
      const ua = navigator.userAgent;
      const screenSize = `${window.screen.width}x${window.screen.height}`;
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const language = navigator.language;
      const platform = navigator.platform;

      const payload = `${ua}|${screenSize}|${timezone}|${language}|${platform}`;

      return crypto.subtle
        .digest('SHA-256', new TextEncoder().encode(payload))
        .then(buffer =>
          Array.from(new Uint8Array(buffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('')
        );
    };

    generateDeviceId().then(deviceId => {
      localStorage.setItem('device_id', deviceId);
      const trustedDevices = JSON.parse(localStorage.getItem('trusted_devices') || '{}');
      setDeviceTrusted(!!trustedDevices[phone]);
    });
  }, [phone]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const phoneRegex = /^[6-9]\d{9}$/;
    if (!phoneRegex.test(phone)) {
      setError('Please enter a valid 10-digit Indian mobile number');
      setLoading(false);
      return;
    }

    try {
      const deviceId = localStorage.getItem('device_id');

      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-device-id': deviceId,
          'x-sim-id': localStorage.getItem('sim_id') || 'unknown',
        },
        body: JSON.stringify({
          phone,
          password,
          deviceMeta: {
            screen: `${window.screen.width}x${window.screen.height}`,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            language: navigator.language,
            platform: navigator.platform,
            colorDepth: window.screen.colorDepth,
          },
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      localStorage.setItem('auth_token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      if (deviceTrusted) {
        const trusted = JSON.parse(localStorage.getItem('trusted_devices') || '{}');
        trusted[phone] = deviceId;
        localStorage.setItem('trusted_devices', JSON.stringify(trusted));
      }

      const hasSeenConsent = localStorage.getItem('has_seen_consent');
      navigate(hasSeenConsent ? '/dashboard' : '/onboarding/consent');

    } catch (err) {
      setError(err.message || 'An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-full flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="h-12 w-12 bg-blue-600 rounded-md flex items-center justify-center mx-auto">
          <ShieldCheckIcon className="h-7 w-7 text-white" />
        </div>
        <h2 className="mt-6 text-center text-2xl font-bold text-gray-900">
          {t('auth.login.title')}
        </h2>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-[480px]">
        <div className="bg-white px-6 py-12 shadow sm:rounded-lg sm:px-12">

          {error && (
            <div className="mb-4 rounded-md bg-red-50 p-4">
              <h3 className="text-sm font-medium text-red-800">{error}</h3>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleLogin}>

            <div>
              <label className="block text-sm font-medium text-gray-900">
                {t('auth.login.phone')}
              </label>
              <input
                type="tel"
                required
                pattern="[6-9]\d{9}"
                placeholder="9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-2 block w-full rounded-md border py-1.5 px-2 shadow-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-900">
                {t('auth.login.password')}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 block w-full rounded-md border py-1.5 px-2 shadow-sm"
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <DevicePhoneMobileIcon className="h-5 w-5 text-gray-400 mr-2" />
                <span className="text-sm text-gray-500">
                  {deviceTrusted ? t('auth.login.deviceTrusted') : t('auth.login.deviceNew')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setDeviceTrusted(!deviceTrusted)}
                className="text-sm font-semibold text-blue-600"
              >
                {deviceTrusted ? t('auth.login.untrustDevice') : t('auth.login.trustDevice')}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading || !phone || !password}
              className="flex w-full justify-center rounded-md bg-blue-600 px-3 py-1.5 text-white disabled:opacity-50"
            >
              {loading ? 'Signing in...' : t('auth.login.signIn')}
              {!loading && <ArrowRightIcon className="ml-2 h-5 w-5" />}
            </button>

          </form>

          <div className="mt-6 text-center text-sm text-gray-500">
            {t('auth.login.noAccount')}{' '}
            <Link to="/register" className="text-blue-600 font-semibold">
              {t('auth.login.createAccount')}
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
};

export default LoginPage;