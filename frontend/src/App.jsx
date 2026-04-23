import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Footer from './components/layout/Footer';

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

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/onboarding/consent" element={<ConsentPage />} />

          <Route
            path="/"
            element={
              <Layout>
                <>
                  <MainDashboard demoMode={demoMode} />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={setDemoMode} />
                </>
              </Layout>
            }
          />

          <Route
            path="/dashboard"
            element={
              <Layout>
                <>
                  <MainDashboard demoMode={demoMode} />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={setDemoMode} />
                </>
              </Layout>
            }
          />

          <Route
            path="/security"
            element={
              <Layout>
                <>
                  <SecurityCenter demoMode={demoMode} />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={setDemoMode} />
                </>
              </Layout>
            }
          />

          <Route
            path="/security/phishing-scanner"
            element={
              <Layout>
                <>
                  <PhishingScanner demoMode={demoMode} />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={setDemoMode} />
                </>
              </Layout>
            }
          />

          <Route
            path="/judge-audit"
            element={
              <Layout>
                <>
                  <JudgeAuditDashboard demoMode={demoMode} />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={setDemoMode} />
                </>
              </Layout>
            }
          />

          <Route
            path="/wealth/goals"
            element={
              <Layout>
                <>
                  <WealthGoals demoMode={demoMode} />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={setDemoMode} />
                </>
              </Layout>
            }
          />

          <Route
            path="/settings/device-trust"
            element={
              <Layout>
                <>
                  <DeviceTrust demoMode={demoMode} />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={setDemoMode} />
                </>
              </Layout>
            }
          />

          <Route
            path="/settings/session"
            element={
              <Layout>
                <>
                  <SessionSettings demoMode={demoMode} />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={setDemoMode} />
                </>
              </Layout>
            }
          />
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