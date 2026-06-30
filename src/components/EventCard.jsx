import React from 'react';
import { Link } from 'react-router-dom';

/**
 * Format a date value that might be a Firestore Timestamp, ISO string, or plain date string.
 */
const formatDate = (dateVal) => {
  if (!dateVal) return 'TBD';
  // Firestore Timestamp
  if (dateVal.toDate) return dateVal.toDate().toLocaleDateString();
  const d = new Date(dateVal);
  return isNaN(d.getTime()) ? 'TBD' : d.toLocaleDateString();
};

const EventCard = ({ event, featured = false }) => {
  const description = event.description || '';

  return (
    <div className={`event-card ${featured ? 'featured-event-card' : ''}`}>
      <div className="event-image-container">
        <img src={event.image || 'https://via.placeholder.com/300x150'} alt={event.title} />
        {featured && <div className="featured-badge">Featured</div>}
      </div>
      <div className="event-content">
        <div className="event-header">
          <span className="event-category">{event.category}</span>
          <div className="event-meta">
            <span className="event-date">
              <i className="meta-icon">📅</i>
              {formatDate(event.date)}
            </span>
            {event.location && (
              <span className="event-location">
                <i className="meta-icon">📍</i>
                {event.location}
              </span>
            )}
          </div>
          <h3>{event.title}</h3>
          <p className="event-desc">{description.substring(0, 80)}{description.length > 80 ? '...' : ''}</p>
          <Link to={`/event/${event.id}`} className="btn-primary">View Details</Link>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
