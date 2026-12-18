import { useState } from 'react';
import { LanguageProvider } from './context/LanguageContext';
import { Header } from './components/Header';
import { VideoHero } from './components/VideoHero';
import { StaffLogin, type StaffRole } from './components/StaffLogin';
import { DomainHeadPortal } from './components/DomainHeadPortal';

export function App() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [activeRole, setActiveRole] = useState<StaffRole | null>(null);

  const handleLoginSuccess = (role: StaffRole) => {
    setLoginOpen(false);
    setActiveRole(role);
  };

  return (
    <LanguageProvider>
      {activeRole === 'Domain Head' ? (
        <DomainHeadPortal onLogout={() => setActiveRole(null)} />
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
          />
        </div>
      )}
    </LanguageProvider>
  );
}

export default App;
