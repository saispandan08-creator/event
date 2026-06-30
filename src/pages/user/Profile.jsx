import React, { useState, useEffect, useContext, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FaCalendarAlt, FaMapMarkerAlt, FaClock, FaCheckCircle, FaTimesCircle, FaUser, FaEnvelope, FaGraduationCap, FaTicketAlt, FaSync, FaEdit, FaSave } from 'react-icons/fa';
import { UserContext } from '../../context/UserContext';
import { getUserRegisteredEvents } from '../../firebase/firestore';
import './Profile.css';

const Profile = () => {
    const { user, updateUser, loading: userLoading } = useContext(UserContext);
    const [registeredEvents, setRegisteredEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedData, setEditedData] = useState({});

    const fetchRegisteredEvents = useCallback(async () => {
        if (user) {
            setLoading(true);
            const events = await getUserRegisteredEvents(user.uid);
            setRegisteredEvents(events);
            setEditedData(user);
            setLoading(false);
        } else {
            setRegisteredEvents([]);
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (!userLoading) {
            fetchRegisteredEvents();
        }
    }, [user, userLoading, fetchRegisteredEvents]);

    const handleEditToggle = () => {
        if (isEditing) {
            updateUser(editedData);
        }
        setIsEditing(!isEditing);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setEditedData({ ...editedData, [name]: value });
    };

    const getEventStatus = (event) => {
        if (!event.eventDetails) return 'Unknown';

        const rawDate = event.eventDetails.date;
        const eventDate = rawDate?.toDate ? rawDate.toDate() : new Date(rawDate);
        const now = new Date();

        if (eventDate < now) {
            return event.checkedIn ? 'Attended' : 'Missed';
        }
        return 'Upcoming';
    };

    const getStatusBadge = (event) => {
        const status = getEventStatus(event);

        if (status === 'Attended') {
            return (
                <span className="status-badge attended">
                    <FaCheckCircle />
                    Attended
                </span>
            );
        } else if (status === 'Missed') {
            return (
                <span className="status-badge missed">
                    <FaTimesCircle />
                    Missed
                </span>
            );
        } else if (status === 'Upcoming') {
            return (
                <span className="status-badge upcoming">
                    <FaCalendarAlt />
                    Upcoming
                </span>
            );
        }
        return null;
    };

    const handleRefresh = async () => {
        if (!user) return;

        setRefreshing(true);
        await fetchRegisteredEvents();
        setTimeout(() => setRefreshing(false), 1000);
    };

    if (loading || userLoading) {
        return (
            <div className="profile-loading">
                <div className="spinner"></div>
                <p>Loading your profile...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="profile-container">
                <div className="no-user-message">
                    <FaUser className="no-user-icon" />
                    <h2>Please log in to see your profile</h2>
                    <Link to="/login" className="btn-primary">Login</Link>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-container">
            {/* User Profile Header */}
            <div className="profile-header">
                <div className="profile-avatar-large">
                    <FaUser />
                </div>
                <div className="profile-user-info">
                    <div className="profile-header-top">
                        {isEditing ? (
                            <input
                                type="text"
                                name="displayName"
                                value={editedData.displayName || ''}
                                onChange={handleInputChange}
                                className="profile-name-input"
                            />
                        ) : (
                            <h1>{user?.displayName || 'User'}</h1>
                        )}
                        <div className="profile-actions">
                            <button
                                className="edit-profile-btn"
                                onClick={handleEditToggle}
                            >
                                {isEditing ? <FaSave /> : <FaEdit />}
                                {isEditing ? 'Save' : 'Edit Profile'}
                            </button>
                            <button
                                className="refresh-button"
                                onClick={handleRefresh}
                                disabled={refreshing}
                                title="Refresh your registrations"
                            >
                                <FaSync className={refreshing ? 'spinning' : ''} />
                                {refreshing ? 'Refreshing...' : 'Refresh'}
                            </button>
                        </div>
                    </div>
                    <p className="profile-email">
                        <FaEnvelope />
                        {user?.email || 'No email'}
                    </p>
                    <div className="profile-details">
                        <div className="detail-item">
                            <FaGraduationCap />
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="course"
                                    value={editedData.course || ''}
                                    onChange={handleInputChange}
                                />
                            ) : (
                                <span>{user?.course}</span>
                            )}
                        </div>
                        <div className="detail-item">
                            <FaCalendarAlt />
                            {isEditing ? (
                                <input
                                    type="text"
                                    name="year"
                                    value={editedData.year || ''}
                                    onChange={handleInputChange}
                                />
                            ) : (
                                <span>{user?.year}</span>
                            )}
                        </div>
                    </div>
                    <div className="profile-bio">
                        <h4>About Me</h4>
                        {isEditing ? (
                            <textarea
                                name="bio"
                                value={editedData.bio || ''}
                                onChange={handleInputChange}
                                rows="3"
                            />
                        ) : (
                            <p>{user?.bio}</p>
                        )}
                    </div>
                    <div className="profile-stats">
                        <div className="stat-item">
                            <span className="stat-number">{registeredEvents.length}</span>
                            <span className="stat-label">Registered Events</span>
                        </div>
                        <div className="stat-item">
                            <span className="stat-number">
                                {registeredEvents.filter(r => r.checkedIn).length}
                            </span>
                            <span className="stat-label">Attended</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Registered Events Section */}
            <div className="registered-events-section">
                <h2>
                    <FaTicketAlt />
                    My Registered Events
                </h2>

                {loading ? (
                    <div className="profile-loading">
                        <div className="spinner"></div>
                        <p>Loading your events...</p>
                    </div>
                ) : registeredEvents.length > 0 ? (
                    <div className="events-grid">
                        {registeredEvents.map((registration) => {
                            const event = registration.eventDetails;
                            if (!event) return null;

                            return (
                                <div key={registration.id} className="profile-event-card">
                                    <div className="event-image-container">
                                        {event.image ? (
                                            <img
                                                src={event.image}
                                                alt={event.title}
                                                className="event-image"
                                            />
                                        ) : (
                                            <div className="event-image-placeholder">
                                                <FaCalendarAlt />
                                            </div>
                                        )}
                                        <div className="event-status-overlay">
                                            {getStatusBadge(registration)}
                                        </div>
                                    </div>

                                    <div className="event-content">
                                        <h3>{event.title}</h3>
                                        <p className="event-category">{event.category}</p>

                                        <div className="event-meta">
                                            <div className="meta-item">
                                                <FaCalendarAlt />
                                                <span>
                                                    {event.date
                                                        ? (event.date.toDate
                                                            ? event.date.toDate().toLocaleDateString()
                                                            : new Date(event.date).toLocaleDateString())
                                                        : 'TBD'}
                                                </span>
                                            </div>
                                            <div className="meta-item">
                                                <FaClock />
                                                <span>{event.time || 'TBD'}</span>
                                            </div>
                                            <div className="meta-item">
                                                <FaMapMarkerAlt />
                                                <span>{event.location || 'TBD'}</span>
                                            </div>
                                        </div>

                                        <p className="event-description">
                                            {event.description?.substring(0, 150)}
                                            {event.description?.length > 150 ? '...' : ''}
                                        </p>

                                        <div className="event-registration-info">
                                            <span className="registration-date">
                                                Registered on: {registration.registeredAt
                                                    ? (registration.registeredAt.toDate
                                                        ? registration.registeredAt.toDate().toLocaleDateString()
                                                        : new Date(registration.registeredAt).toLocaleDateString())
                                                    : 'N/A'}
                                            </span>
                                        </div>

                                        <Link
                                            to={`/event/${event.id}`}
                                            className="event-link"
                                        >
                                            View Event Details
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="no-events">
                        <FaTicketAlt className="no-events-icon" />
                        <h3>No Events Registered Yet</h3>
                        <p>Explore upcoming events and register to participate!</p>
                        <Link to="/" className="btn-primary">
                            Browse Events
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;