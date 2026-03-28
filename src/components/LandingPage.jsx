import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="container">
      <div className="hero-section" style={{ textAlign: 'center', padding: '4rem 1rem' }}>
        <h1 style={{ fontSize: '3.5rem', marginBottom: '1.5rem', background: 'linear-gradient(to right, #4f46e5, #9333ea)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Your Voice Matters.
        </h1>
        <p style={{ fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto 2.5rem' }}>
          The Campus Concern System provides a transparent and efficient way for students and staff to raise issues and track resolutions in real-time.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link to="/register"><button style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>Get Started</button></Link>
          <Link to="/login"><button className="logout-btn" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', color: '#4f46e5', borderColor: '#4f46e5' }}>Sign In</button></Link>
        </div>
      </div>

      <div className="grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '4rem' }}>
        <div className="card">
          <h3 style={{ color: '#4f46e5' }}>For Students</h3>
          <p>Raise complaints directly to your department staff or HOD. Track every step of the resolution process.</p>
        </div>
        <div className="card">
          <h3 style={{ color: '#4f46e5' }}>For Staff</h3>
          <p>Manage student concerns efficiently. Escalate complex issues to your HOD with a single click.</p>
        </div>
        <div className="card">
          <h3 style={{ color: '#4f46e5' }}>For Administration</h3>
          <p>Gain a bird's-eye view of campus pulse. Monitor and resolve high-level concerns at the HOD or Principal level.</p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
