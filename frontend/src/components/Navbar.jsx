import React from 'react';

export default function Navbar({ isAuthenticated, onLogout, onOpenAuth }) {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <nav className="navbar">
      <div className="container nav-container">
        <a href="#" className="nav-brand" onClick={(e) => { e.preventDefault(); scrollTo('landing'); }}>
          <span>☀</span> SunGuard
        </a>
        
        <ul className="nav-links">
          <li><a className="nav-link" onClick={() => scrollTo('input')}>Input</a></li>
          {isAuthenticated && (
            <>
              <li><a className="nav-link" onClick={() => scrollTo('thresholds')}>Thresholds</a></li>
              <li><a className="nav-link" onClick={() => scrollTo('contacts')}>Contacts</a></li>
              <li><a className="nav-link" onClick={() => scrollTo('history')}>History & Alerts</a></li>
            </>
          )}
        </ul>

        <div className="nav-auth">
          {!isAuthenticated ? (
            <button className="btn btn-primary" onClick={onOpenAuth}>Log In / Sign Up</button>
          ) : (
            <div className="flex gap-4 items-center">
              <span className="badge normal">Authenticated</span>
              <button className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }} onClick={onLogout}>
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
