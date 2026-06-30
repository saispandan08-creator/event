import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getEventById } from '../firebase';
import { auth } from '../firebase/config';

const EventDetails = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [registrationCount, setRegistrationCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const eventData = await getEventById(id);
        if (!eventData) {
          setError('Event not found');
          return;
        }
        setEvent(eventData);

        // Registration count is displayed from event data (dummy cache)
        setRegistrationCount(Number(eventData.registrations || 0));
      } catch (error) {
        console.error('Error fetching event:', error);
        setError('Failed to load event details');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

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

  return (
    <div className="page-container">
      <div className="breadcrumb">
        <Link to="/">&larr; Back to Events</Link>
      </div>
      <div className="event-details-layout">
        <img src={event.image || 'https://via.placeholder.com/600x300'} alt={event.title} className="event-details-img" />
        <div className="event-info">
          <span className="event-category-badge">{event.category}</span>
          <h2>{event.title}</h2>
          <p className="event-meta"><strong>Date:</strong> {event.date ? (event.date.toDate ? event.date.toDate().toDateString() : new Date(event.date).toDateString()) : 'TBD'}</p>
          <p className="event-meta"><strong>Location:</strong> {event.location || 'TBD'}</p>
          <p className="event-meta"><strong>Registrations:</strong> {registrationCount}</p>
          <div className="event-desc-box">
            <h3>Description</h3>
            <p>{event.description}</p>
          </div>
          <div className="event-details-actions">
            <Link to={`/register/${event.id}`} className="btn-primary register-btn">
              Register Now
            </Link>
            <Link to={`/feedback/${event.id}`} className="btn-secondary feedback-btn">
              Leave Feedback
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;