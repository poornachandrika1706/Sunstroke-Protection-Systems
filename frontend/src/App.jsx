import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Landing from './components/Landing';
import InputSection from './components/InputSection';
import Thresholds from './components/Thresholds';
import Contacts from './components/Contacts';
import History from './components/History';
import AuthModal from './components/AuthModal';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [latestResult, setLatestResult] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setLatestResult(null);
  };

  return (
    <>
      <Navbar 
        isAuthenticated={isAuthenticated} 
        onLogout={handleLogout} 
        onOpenAuth={() => setIsAuthModalOpen(true)} 
      />
      
      <main>
        <Landing />
        <InputSection 
          isAuthenticated={isAuthenticated} 
          setLatestResult={setLatestResult} 
        />
        <Thresholds isAuthenticated={isAuthenticated} />
        <Contacts isAuthenticated={isAuthenticated} />
        <History isAuthenticated={isAuthenticated} latestResult={latestResult} />
      </main>

      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onAuthSuccess={() => setIsAuthenticated(true)} 
      />
    </>
  );
}
