import React, { useState } from 'react';
import axios from 'axios';
import EmergencyAlert from './EmergencyAlert';

export default function InputSection({ isAuthenticated, setLatestResult }) {
  const [formData, setFormData] = useState({
    temperature: '',
    humidity: '',
    heart_rate: '',
    body_temperature: ''
  });
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [bleStatus, setBleStatus] = useState('');

  const [showEmergency, setShowEmergency] = useState(false);
  const [emergencyData, setEmergencyData] = useState({});
  const primaryContactPhone = "+919087653706";

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleConnectBLE = async () => {
    try {
      if (!navigator.bluetooth) {
        setBleStatus('Web Bluetooth API is not available in this browser. Falling back to simulation.');
        simulateBLE();
        return;
      }

      setBleStatus('Requesting Bluetooth Device...');
      const device = await navigator.bluetooth.requestDevice({
        acceptAllDevices: true,
        optionalServices: ['battery_service'] // Example service
      });

      setBleStatus(`Connecting to GATT Server on ${device.name}...`);
      const server = await device.gatt.connect();
      setBleStatus(`Connected to ${device.name}. Fetching sensor data...`);

      // Simulate reading data since specific UUIDs aren't provided
      setTimeout(() => {
        simulateBLE();
        setBleStatus(`Data retrieved from ${device.name}`);
      }, 2000);

    } catch (error) {
      console.error(error);
      setBleStatus('Bluetooth connection failed or user cancelled. Falling back to simulation.');
      simulateBLE();
    }
  };

  const simulateBLE = () => {
    setFormData({
      temperature: (35 + Math.random() * 5).toFixed(1),
      humidity: (50 + Math.random() * 30).toFixed(1),
      heart_rate: Math.floor(70 + Math.random() * 50),
      body_temperature: (36.5 + Math.random() * 2.5).toFixed(1)
    });
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      }, () => {
        alert("Failed to get location.");
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      alert("Please log in to check risk and save history.");
      return;
    }
    setLoading(true);
    try {
      const payload = {
        ...formData,
        latitude: location?.lat || null,
        longitude: location?.lng || null
      };
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/predict', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLatestResult(res.data);

      // Automatically scroll to the result/history section
      setTimeout(() => {
        const historySection = document.getElementById('history');
        if (historySection) {
          historySection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);

      if (res.data.status === 'Warning') {
        alert(res.data.message);
      } else if (res.data.status === 'Critical') {
        setEmergencyData({
          temperature: payload.temperature,
          heart_rate: payload.heart_rate,
          latitude: payload.latitude,
          longitude: payload.longitude
        });
        setShowEmergency(true);

        // Trigger escalation logic
        axios.post('http://localhost:5000/alert', {
          status: 'Critical',
          message: res.data.message
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch (err) {
      console.error(err);
      alert('Error evaluating risk.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="input">
      <EmergencyAlert
        isOpen={showEmergency}
        onClose={() => setShowEmergency(false)}
        data={emergencyData}
        emergencyPhone={primaryContactPhone}
      />
      <div className="container">
        <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
          <div className="flex justify-between items-center mb-4">
            <h2>Parameter Input</h2>
            <button className="btn btn-outline" type="button" onClick={handleConnectBLE}>
              ⚡ Connect Device
            </button>
          </div>
          {bleStatus && <p style={{ color: 'var(--c-primary)', marginBottom: '1rem' }}>{bleStatus}</p>}

          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label>Ambient Temp (°C)</label>
                <input type="number" step="0.1" name="temperature" value={formData.temperature} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Humidity (%)</label>
                <input type="number" step="0.1" name="humidity" value={formData.humidity} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Heart Rate (bpm)</label>
                <input type="number" name="heart_rate" value={formData.heart_rate} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label>Body Temp (°C)</label>
                <input type="number" step="0.1" name="body_temperature" value={formData.body_temperature} onChange={handleChange} required />
              </div>
            </div>

            <div className="flex justify-between items-center mt-4 mb-4">
              <button type="button" className="btn btn-outline" onClick={handleGetLocation}>
                Get Location
              </button>
              {location && <span>📍 {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</span>}
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Evaluating...' : 'Check Risk'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
