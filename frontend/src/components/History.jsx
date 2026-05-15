import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function History({ isAuthenticated, latestResult }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchHistory();
    }
  }, [isAuthenticated, latestResult]);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(res.data);
    } catch(err) {
      console.error(err);
    }
  };

  const getBadgeClass = (status) => {
    if (status === 'Normal') return 'badge normal';
    if (status === 'Warning') return 'badge warning';
    return 'badge critical';
  };

  if (!isAuthenticated) return null;

  return (
    <section id="history">
      <div className="container">
        
        {latestResult && (
          <div className="card mb-4" style={{ 
            maxWidth: '1000px', 
            margin: '0 auto 2rem auto', 
            borderColor: latestResult.status === 'Critical' ? 'var(--c-crit)' : (latestResult.status === 'Warning' ? 'var(--c-warn)' : 'var(--border)'),
            borderWidth: latestResult.status !== 'Normal' ? '2px' : '1px'
          }}>
            <h2 style={{ color: latestResult.status === 'Critical' ? 'var(--c-crit)' : (latestResult.status === 'Warning' ? 'var(--c-warn)' : 'var(--text-main)') }}>
              Latest Reading: {latestResult.status}
            </h2>
            <p style={{ fontSize: '1.1rem', fontWeight: 500 }}>{latestResult.message}</p>
          </div>
        )}

        <div className="card" style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div className="flex justify-between items-center mb-4">
            <h2>History Dashboard</h2>
            <button className="btn btn-outline" onClick={fetchHistory}>↻ Refresh</button>
          </div>
          
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Amb. Temp</th>
                  <th>Humidity</th>
                  <th>Heart Rate</th>
                  <th>Body Temp</th>
                  <th>Status</th>
                  <th>Location</th>
                </tr>
              </thead>
              <tbody>
                {history.length === 0 ? (
                  <tr><td colSpan="7" className="text-center text-light">No history available.</td></tr>
                ) : (
                  history.map(row => (
                    <tr key={row.id}>
                      <td>{row.timestamp}</td>
                      <td>{row.temperature}°C</td>
                      <td>{row.humidity}%</td>
                      <td>{row.heart_rate} bpm</td>
                      <td>{row.body_temperature}°C</td>
                      <td><span className={getBadgeClass(row.status)}>{row.status}</span></td>
                      <td>{row.latitude && row.longitude ? `${row.latitude.toFixed(4)}, ${row.longitude.toFixed(4)}` : 'N/A'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
