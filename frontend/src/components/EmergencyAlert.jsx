import React, { useEffect, useRef } from 'react';

export default function EmergencyAlert({ isOpen, onClose, data, emergencyPhone }) {
  const audioRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      // 1. Play looping emergency alarm sound
      audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/995/995-preview.mp3'); 
      audioRef.current.loop = true;
      audioRef.current.play().catch(err => console.log('Audio blocked by browser:', err));

      // 2. Add small delay (1.5s) before auto-triggering call to allow UI to render and sound to start
      const timeoutId = setTimeout(() => {
        handleCallTrigger();
      }, 1500);

      // Cleanup: stop audio and timeout if component unmounts or closes
      return () => {
        clearTimeout(timeoutId);
        if (audioRef.current) {
          audioRef.current.pause();
          audioRef.current.currentTime = 0;
        }
      };
    }
  }, [isOpen]); // Triggers only once when 'isOpen' becomes true

  if (!isOpen) return null;

  // --- Functions ---
  
  const handleCallTrigger = () => {
    // Automatically open the phone dialer mainly targeting mobile devices
    window.location.href = `tel:${emergencyPhone}`;
  };

  const handleWhatsAppAlert = () => {
    const mapLink = data.latitude && data.longitude 
      ? `https://maps.google.com/?q=${data.latitude},${data.longitude}` 
      : "Location not available";
      
    const message = `🚨 *CRITICAL SUNSTROKE ALERT* 🚨\n\nPatient requires immediate medical attention!\n🌡️ Temp: ${data.temperature}°C\n💓 Heart Rate: ${data.heart_rate} bpm\n📍 Location: ${mapLink}`;
    
    // Open WhatsApp with pre-filled text
    window.open(`https://wa.me/${emergencyPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const stopAlarmAndClose = () => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    onClose();
  };

  // --- Render Full-Screen UI ---
  
  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <h1 style={styles.title}>🚨 CRITICAL ALERT 🚨</h1>
        <p style={styles.subtitle}>Immediate medical attention required!</p>
        
        <div style={styles.detailsBox}>
          <p><strong>Temperature:</strong> {data.temperature}°C</p>
          <p><strong>Heart Rate:</strong> {data.heart_rate} bpm</p>
          <p><strong>Location:</strong> {data.latitude ? "Tracked via GPS" : "Not available"}</p>
        </div>

        <div style={styles.buttonContainer}>
          <button style={{...styles.button, ...styles.callBtn}} onClick={handleCallTrigger}>
            📞 CALL NOW
          </button>
          
          <button style={{...styles.button, ...styles.waBtn}} onClick={handleWhatsAppAlert}>
            💬 SEND WHATSAPP ALERT
          </button>
          
          <button style={{...styles.button, ...styles.dismissBtn}} onClick={stopAlarmAndClose}>
            Stop Alarm & Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}

// Inline CSS for easy portability
const styles = {
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(255, 0, 0, 0.90)', // Red background
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    zIndex: 9999, padding: '20px'
  },
  modal: {
    backgroundColor: '#fff', borderRadius: '15px', padding: '30px',
    maxWidth: '500px', width: '100%', textAlign: 'center',
    boxShadow: '0 10px 40px rgba(0,0,0,0.6)'
  },
  title: { color: '#d32f2f', margin: '0 0 10px 0', fontSize: '2.2rem', fontWeight: 900 },
  subtitle: { color: '#000', fontSize: '1.2rem', marginBottom: '20px', fontWeight: 'bold' },
  detailsBox: {
    backgroundColor: '#ffebee', padding: '15px', borderRadius: '8px',
    marginBottom: '20px', textAlign: 'left', color: '#b71c1c', fontSize: '1.1rem'
  },
  buttonContainer: { display: 'flex', flexDirection: 'column', gap: '15px' },
  button: {
    padding: '15px', fontSize: '1.1rem', fontWeight: 'bold',
    border: 'none', borderRadius: '8px', cursor: 'pointer',
    color: '#fff', textTransform: 'uppercase', transition: '0.2s'
  },
  callBtn: { backgroundColor: '#d32f2f' },
  waBtn: { backgroundColor: '#25D366' },
  dismissBtn: { backgroundColor: '#757575', color: '#fff', fontSize: '0.9rem', padding: '10px' }
};
