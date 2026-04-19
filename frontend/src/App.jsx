import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Footer from './components/layout/Footer';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import ConsentPage from './pages/onboarding/ConsentPage';

// Dashboard & Wealth
import MainDashboard from './pages/dashboard/MainDashboard';
import WealthGoals from './pages/wealth/WealthGoals';

// Security Pages
import JudgeAuditDashboard from './pages/security/JudgeAuditDashboard';
import SecurityCenter from './pages/security/SecurityCenter';
import PhishingScanner from './pages/security/PhishingScanner';

// Settings Pages
import DeviceTrust from './pages/settings/DeviceTrust';
import SessionSettings from './pages/settings/SessionSettings';

// Onboarding
import InteractiveTutorial from './components/onboarding/InteractiveTutorial';

// Demo Mode Toggle
import DemoModeToggle from './components/security/DemoModeToggle';

const App = () => {
  const [showTutorial, setShowTutorial] = React.useState(false);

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
        {/* Routes */}
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/onboarding/consent" element={<ConsentPage />} />
          
          {/* Protected Routes */}
          {/* Dashboard */}
          <Route 
            path="/" 
            element={
              <Layout>
                <>
                  <MainDashboard />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={() => {}} />
                </>
              </Layout>
            } 
          />

          <Route 
            path="/dashboard" 
            element={
              <Layout>
                <>
                  <MainDashboard />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={() => {}} />
                </>
              </Layout>
            } 
          />

          {/* Security */}
          <Route 
            path="/security" 
            element={
              <Layout>
                <>
                  <SecurityCenter />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={() => {}} />
                </>
              </Layout>
            } 
          />

          <Route 
            path="/security/phishing-scanner" 
            element={
              <Layout>
                <>
                  <PhishingScanner />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={() => {}} />
                </>
              </Layout>
            } 
          />

          <Route 
            path="/judge-audit" 
            element={
              <Layout>
                <>
                  <JudgeAuditDashboard />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={() => {}} />
                </>
              </Layout>
            } 
          />

          {/* Wealth */}
          <Route 
            path="/wealth/goals" 
            element={
              <Layout>
                <>
                  <WealthGoals />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={() => {}} />
                </>
              </Layout>
            } 
          />

          {/* Settings */}
          <Route 
            path="/settings/device-trust" 
            element={
              <Layout>
                <>
                  <DeviceTrust />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={() => {}} />
                </>
              </Layout>
            } 
          />

          <Route 
            path="/settings/session" 
            element={
              <Layout>
                <>
                  <SessionSettings />
                  <Footer />
                  <DemoModeToggle onEnableDemoMode={() => {}} />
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