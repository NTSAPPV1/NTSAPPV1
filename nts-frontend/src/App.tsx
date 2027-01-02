import { useState } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { Header } from './components/Header';
import { VideoHero } from './components/VideoHero';
import { StaffLogin, type StaffRole } from './components/StaffLogin';
import { DomainHeadPortal } from './components/DomainHeadPortal';
import { DomainHeadDashboard } from './components/DomainHeadDashboard';

export function App() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<StaffRole | null>(null);
  const [rolePasswords, setRolePasswords] = useState<
    Partial<Record<StaffRole, string>>
  >({
    Principal: 'nts',
    'Domain Head': 'nts',
  });

  const handleLoginSuccess = (role: StaffRole) => {
    setLoginOpen(false);
    setActiveRole(role);
  };

  const handlePasswordUpdate = (role: StaffRole, newPassword: string) => {
    setRolePasswords((prev) => ({
      ...prev,
      [role]: newPassword,
    }));
  };

  return (
    <LanguageProvider>
      {activeRole === 'Principal' ? (
        <DomainHeadPortal onLogout={() => setActiveRole(null)} />
      ) : activeRole === 'Domain Head' ? (
        <DomainHeadDashboard onLogout={() => setActiveRole(null)} />
      ) : (
        <div className="vec-app">
          <Header onOpenLogin={() => setLoginOpen(true)} />
          <main>
            <VideoHero />
          </main>
          <StaffLogin
            open={loginOpen}
            onClose={() => setLoginOpen(false)}
            onLoginSuccess={handleLoginSuccess}
            rolePasswords={rolePasswords}
            onPasswordUpdate={handlePasswordUpdate}
          />
        </div>
      )}
    </LanguageProvider>
  );
}

export default App;
