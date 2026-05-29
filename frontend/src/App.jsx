import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';

import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ConsentPage from './pages/onboarding/ConsentPage';

import MainDashboard from './pages/dashboard/MainDashboard';
import WealthGoals from './pages/wealth/WealthGoals';

import JudgeAuditDashboard from './pages/security/JudgeAuditDashboard';
import SecurityCenter from './pages/security/SecurityCenter';
import PhishingScanner from './pages/security/PhishingScanner';

import DeviceTrust from './pages/settings/DeviceTrust';
import SessionSettings from './pages/settings/SessionSettings';

import InteractiveTutorial from './components/onboarding/InteractiveTutorial';
import DemoModeToggle from './components/security/DemoModeToggle';

const App = () => {
  const [showTutorial, setShowTutorial] = React.useState(false);
  const [demoMode, setDemoMode] = React.useState(false);

  React.useEffect(() => {
    const hasSeenTutorial = localStorage.getItem('hasSeenTutorial');
    if (!hasSeenTutorial) {
      setShowTutorial(true);
    }
  }, []);

  const handleTutorialComplete = () => {
    setShowTutorial(false);
    localStorage.setItem('hasSeenTutorial', 'true');
  };

  // Pages that use the authenticated layout
  const withLayout = (Component) => (
    <Layout demoMode={demoMode}>
      <Component demoMode={demoMode} />
      <DemoModeToggle onEnableDemoMode={setDemoMode} />
    </Layout>
  );

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Routes>
          {/* Auth routes — no sidebar/layout */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/onboarding/consent" element={<ConsentPage />} />

          {/* Authenticated routes */}
          <Route path="/"                        element={withLayout(MainDashboard)} />
          <Route path="/dashboard"               element={withLayout(MainDashboard)} />
          <Route path="/wealth/goals"            element={withLayout(WealthGoals)} />
          <Route path="/security"                element={withLayout(SecurityCenter)} />
          <Route path="/security/phishing-scanner" element={withLayout(PhishingScanner)} />
          <Route path="/judge-audit"             element={withLayout(JudgeAuditDashboard)} />
          <Route path="/settings/device-trust"   element={withLayout(DeviceTrust)} />
          <Route path="/settings/session"        element={withLayout(SessionSettings)} />
        </Routes>

        <InteractiveTutorial
          isOpen={showTutorial}
          onComplete={handleTutorialComplete}
        />
      </div>
    </Router>
  );
};

export default App;