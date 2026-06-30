import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getEventById, registerForEvent, checkRegistration, auth } from '../firebase';
import Button from '../components/Button';
import { FiArrowLeft, FiCheckCircle, FiCalendar, FiMapPin, FiDownload } from 'react-icons/fi';
import QRCode from 'react-qr-code';
import emailjs from '@emailjs/browser';

const RegisterEvent = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [qrValue, setQrValue] = useState('');
  const [ticketInfo, setTicketInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState(null);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const qrRef = useRef();
  const user = auth.currentUser;

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    studentId: '',
    department: '',
  });

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const eventData = await getEventById(id);
        if (!eventData) {
          setError('Event not found');
          return;
        }
        setEvent(eventData);

        // Check if user is already registered
        if (user) {
          const isRegistered = await checkRegistration(id, user.uid);
          setAlreadyRegistered(isRegistered);
        }
      } catch (error) {
        console.error('Error fetching event:', error);
        setError('Failed to load event details');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id, user]);

  useEffect(() => {
    // Auto-fill form with user data if logged in
    if (user && !alreadyRegistered) {
      setFormData({
        fullName: user.displayName || '',
        email: user.email || '',
        studentId: '',
        department: '',
      });
    }
  }, [user, alreadyRegistered]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      alert('Please login to register for events');
      navigate('/login');
      return;
    }

    if (alreadyRegistered) {
      alert('You are already registered for this event');
      return;
    }

    if (formData.fullName && formData.email && formData.department) {
      setRegistering(true);
      setError(null);

      try {
        // Register with Firebase
        console.log('Attempting registration for event:', id, 'user:', user.uid);
        const regId = await registerForEvent(id, user.uid, {
          fullName: formData.fullName,
          email: formData.email,
          studentId: formData.studentId,
          department: formData.department,
          eventName: event.title
        });

        console.log('Registration successful with ID:', regId);

        // Create a payload for the QR code (will be updated with registration ID from Firebase)
        const ticketInfo = {
          registrationId: regId, // Filled after successful registration
          eventId: event.id,
          eventName: event.title,
          name: formData.fullName,
          studentId: formData.studentId || 'N/A',
          timestamp: new Date().toISOString()
        };

        const qrDataStr = JSON.stringify(ticketInfo);
        setQrValue(qrDataStr);
        setTicketInfo(ticketInfo);

        // Generate a public URL for the QR code image so it can be embedded in the email
        const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrDataStr)}`;

        // Send the email using EmailJS
        emailjs
          .send(
             'service_33euagx',
             'template_q7lu3ds',
              {
                to_name: formData.fullName,
                to_email: formData.email,
                event_name: event.title,
                event_date: event.date ? new Date(event.date).toLocaleDateString() : 'TBD',
                registration_time: new Date().toLocaleString(),
                qr_data: qrDataStr,
                // Keep multiple keys to match whatever variable name is used in EmailJS template
                qr_image_url: qrImageUrl,
                qr_code_url: qrImageUrl,
                qr_link: qrImageUrl
              },
              {
                publicKey: 'nZwZpCXzr63LS7H1C',
              }
            )
          .then(
            () => {
              console.log('Email sent successfully!');
            },
            (error) => {
              console.error('Failed to send email...', error);
              // Don't alert error, just log it since registration was successful
            }
          );

        setIsSubmitted(true);
      } catch (error) {
        console.error('Registration error:', error);
        setError(error.message || 'Registration failed. Please try again.');
      } finally {
        setRegistering(false);
      }
    }
  };

  const handleFinish = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-screen">
          <div className="spinner"></div>
          <h3>Loading event details...</h3>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="page-container">
        <div className="no-results">
          <div className="no-results-icon">⚠️</div>
          <h3>{error || 'Event not found'}</h3>
          <Link to="/" className="btn-primary" style={{ marginTop: '1rem' }}>
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  if (alreadyRegistered) {
    return (
      <div className="auth-container">
        <div className="auth-card" style={{ textAlign: 'center', padding: '3rem', maxWidth: '500px' }}>
          <FiCheckCircle style={{ fontSize: '4.5rem', color: '#48bb78', marginBottom: '1.5rem' }} />
          <h2 style={{ marginBottom: '1rem', color: '#2d3748' }}>Already Registered!</h2>
          <p style={{ color: 'var(--secondary)', fontSize: '1.05rem', marginBottom: '1.5rem' }}>
            You are already registered for <strong>{event.title}</strong>.
          </p>
          <Button onClick={handleFinish}>Back to Events</Button>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="auth-container">
        <div className="auth-card" style={{ textAlign: 'center', padding: '3rem', maxWidth: '500px' }}>
          <FiCheckCircle style={{ fontSize: '4.5rem', color: '#48bb78', marginBottom: '1.5rem' }} />
          <h2 style={{ marginBottom: '1rem', color: '#2d3748' }}>Registration Successful!</h2>
          <p style={{ color: 'var(--secondary)', fontSize: '1.05rem', marginBottom: '1.5rem' }}>
            Your spot for <strong>{event.title}</strong> has been confirmed. Below is your entry ticket. <br/><br/>
            An email with your ticket details has been sent to <strong>{formData.email}</strong>.
          </p>

          <div style={{ background: '#fff', padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px', display: 'inline-block', marginBottom: '1.5rem' }}>
            <QRCode ref={qrRef} value={qrValue} size={180} />
            <p style={{ marginTop: '1rem', fontWeight: 'bold', fontSize: '0.9rem', color: '#4a5568' }}>Scan for Entry</p>
          </div>

          {ticketInfo && (
            <div style={{ textAlign: 'left', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1rem 1.25rem', marginBottom: '1.5rem' }}>
              <h3 style={{ margin: 0, marginBottom: '0.75rem', color: '#2d3748', fontSize: '1.05rem' }}>Ticket Details</h3>
              <div style={{ display: 'grid', rowGap: '0.4rem', fontSize: '0.95rem', color: '#4a5568' }}>
                <div><strong style={{ color: '#2d3748' }}>Event:</strong> {ticketInfo.eventName}</div>
                <div><strong style={{ color: '#2d3748' }}>Name:</strong> {ticketInfo.name}</div>
                <div><strong style={{ color: '#2d3748' }}>Email:</strong> {formData.email}</div>
                <div><strong style={{ color: '#2d3748' }}>Student ID:</strong> {ticketInfo.studentId}</div>
                <div><strong style={{ color: '#2d3748' }}>Registration ID:</strong> {ticketInfo.registrationId}</div>
                <div><strong style={{ color: '#2d3748' }}>Registered At:</strong> {ticketInfo.timestamp ? new Date(ticketInfo.timestamp).toLocaleString() : '—'}</div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Button onClick={() => window.print()} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FiDownload /> Save Ticket
            </Button>
            <Button onClick={handleFinish}>Back to Home</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container" style={{ padding: '2rem 1rem' }}>
      <div className="auth-card" style={{ maxWidth: '650px', width: '100%' }}>
        <Link to={`/event/${event.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '600', marginBottom: '1.5rem' }}>
          <FiArrowLeft /> Back to Details
        </Link>
        
        <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', color: '#1a202c' }}>Secure Your Spot</h2>

        {error && (
          <div style={{ background: '#fed7d7', color: '#c53030', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <div style={{ background: '#f8fafc', padding: '1rem 1.5rem', borderRadius: '8px', borderLeft: '4px solid var(--primary-color)', marginBottom: '2rem' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', color: '#2d3748' }}>{event.title}</h3>
          <div style={{ display: 'flex', gap: '1.5rem', color: '#4a5568', fontSize: '0.95rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <FiCalendar /> {event.date ? new Date(event.date).toLocaleDateString() : 'TBD'}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <FiMapPin /> {event.location || 'Main Campus'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name *</label>
            <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required placeholder="e.g., Jane Doe" />
          </div>
          
          <div className="form-group">
            <label>College Email *</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="student@college.edu" />
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div className="form-group" style={{ flex: '1 1 200px' }}>
              <label>Student ID Number</label>
              <input type="text" name="studentId" value={formData.studentId} onChange={handleChange} placeholder="e.g., CS2024-001" />
            </div>
            
            <div className="form-group" style={{ flex: '1 1 200px' }}>
              <label>Department *</label>
              <select name="department" value={formData.department} onChange={handleChange} required>
                <option value="">Select your department</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Information Tech">Information Technology</option>
                <option value="Electronics">Electronics</option>
                <option value="Mechanical">Mechanical</option>
                <option value="Civil">Civil</option>
                <option value="Business">Business / Commerce</option>
                <option value="Arts">Arts</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div style={{ marginTop: '2rem' }}>
            <Button
              type="submit"
              className="w-100"
              style={{ padding: '0.9rem', fontSize: '1.1rem' }}
              disabled={registering}
            >
              {registering ? 'Registering...' : 'Confirm Registration'}
            </Button>
            <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem', color: '#718096' }}>
              By registering, you agree to follow the event's code of conduct.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterEvent;