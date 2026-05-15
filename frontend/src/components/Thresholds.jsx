import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Thresholds({ isAuthenticated }) {
  const [thresholds, setThresholds] = useState({
    max_temp: '',
    max_humidity: '',
    max_hr: '',
    max_body_temp: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      fetchThresholds();
    }
  }, [isAuthenticated]);

  const fetchThresholds = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/threshold', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data) {
        setThresholds({
          max_temp: res.data.max_temp,
          max_humidity: res.data.max_humidity,
          max_hr: res.data.max_hr,
          max_body_temp: res.data.max_body_temp
        });
      }
    } catch(err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setThresholds({...thresholds, [e.target.name]: e.target.value});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/threshold', thresholds, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Thresholds updated successfully.');
    } catch(err) {
      setMessage('Failed to update thresholds.');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) return null;

  return (
    <section id="thresholds">
      <div className="container">
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2>Configuration: Risk Thresholds</h2>
          <p className="mb-4" style={{ color: 'var(--text-light)' }}>
            Customize the limits at which the system triggers warnings and critical alerts.
          </p>
          
          {message && <div className="mb-4" style={{ color: 'var(--c-primary)' }}>{message}</div>}

          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label>Max Ambient Temp (°C)</label>
                <input type="number" step="0.1" name="max_temp" value={thresholds.max_temp} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Max Humidity (%)</label>
                <input type="number" step="0.1" name="max_humidity" value={thresholds.max_humidity} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Max Heart Rate (bpm)</label>
                <input type="number" name="max_hr" value={thresholds.max_hr} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Max Body Temp (°C)</label>
                <input type="number" step="0.1" name="max_body_temp" value={thresholds.max_body_temp} onChange={handleChange} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Thresholds'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
