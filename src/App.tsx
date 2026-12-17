import { useState } from 'react';
import { Header } from './components/Header';
import { VideoHero } from './components/VideoHero';
import { StaffLogin } from './components/StaffLogin';

export function App() {
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <div className="vec-app">
      <Header onOpenLogin={() => setLoginOpen(true)} />
      <main>
        <VideoHero />
      </main>
      <StaffLogin open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}

export default App;
