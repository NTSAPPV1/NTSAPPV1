import { useState } from 'react';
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

  if (activeRole === 'Domain Head') {
    return <DomainHeadPortal onLogout={() => setActiveRole(null)} />;
  }

  return (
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
  );
}

export default App;
