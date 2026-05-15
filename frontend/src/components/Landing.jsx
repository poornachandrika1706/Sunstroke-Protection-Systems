import React from 'react';

export default function Landing() {
  return (
    <section id="landing" style={{ textAlign: 'center', backgroundColor: 'var(--bg-dark)', color: 'white', minHeight: '100vh' }}>
      <div className="container">
        <h1 style={{ color: 'white', fontSize: '4rem', marginBottom: '1rem' }}>Sunstroke Protection System</h1>
        <p style={{ fontSize: '1.25rem', color: 'var(--text-light)', maxWidth: '800px', margin: '0 auto' }}>
          An advanced monitoring system designed to protect you from heat-related illnesses.
          We evaluate environmental and physiological data strictly based on deterministic thresholds
          to ensure your safety.
        </p>
      </div>
    </section>
  );
}
