import React, { useState, useEffect } from 'react';
import EventCard from '../components/EventCard';
import { getAllEvents } from '../firebase/firestore';
import { Link } from 'react-router-dom';
import { FaRocket, FaUsers, FaCalendarAlt, FaStar } from 'react-icons/fa';

const Home = () => {
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [fadeIn, setFadeIn] = useState(false);

  useEffect(() => {
    const loadEvents = async () => {
      const allEvents = await getAllEvents();
      setEvents(allEvents);
      setFilteredEvents(allEvents);
      setTimeout(() => setFadeIn(true), 100);
    };
    loadEvents();
  }, []);

  useEffect(() => {
    let filtered = events;

    if (searchTerm) {
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (activeCategory !== 'All') {
      filtered = filtered.filter(event => event.category === activeCategory);
    }

    setFilteredEvents(filtered);
  }, [searchTerm, activeCategory, events]);

  const categories = ['All', 'Technology', 'Cultural', 'Sports', 'Academic', 'Music', 'Business', 'Art'];

  // Separate events into distinct sections so nothing repeats
  const isUserSearching = searchTerm || activeCategory !== 'All';

  // Trending: high registration count or flagged as trending
  const trendingEvents = filteredEvents
    .filter(e => e.isTrending || (e.registrations && e.registrations >= 300))
    .slice(0, 4);

  // Featured: flagged as featured, excluding anything already in trending
  const trendingIds = new Set(trendingEvents.map(e => e.id));
  const featuredEvents = filteredEvents
    .filter(e => (e.isFeatured || (e.registrations && e.registrations >= 150)) && !trendingIds.has(e.id))
    .slice(0, 3);

  // All remaining events
  const shownIds = new Set([...trendingIds, ...featuredEvents.map(e => e.id)]);
  const remainingEvents = filteredEvents.filter(e => !shownIds.has(e.id));

  return (
    <div className="home-page">
      {/* Hero Section */}
      <div className="hero-beautiful">
        <div className="hero-overlay">
          <div className={`hero-content ${fadeIn ? 'fade-in' : ''}`}>
         
            <h1>Discover Amazing Campus Events</h1>
            <p>Your one-stop platform for the most exciting college hackathons, fests, and workshops.</p>
            <div className="search-bar-container">
              <input
                type="text"
                placeholder="Search for events..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button className="btn-primary search-btn">
                <FaRocket className="btn-icon" />
                Search
              </button>
            </div>
            <div className="hero-stats">
              <div className="stat-item">
                <div className="stat-number-large">{events.length}+</div>
                <div className="stat-label">Events</div>
              </div>
              <div className="stat-item">
                <div className="stat-number-large">1000+</div>
                <div className="stat-label">Students</div>
              </div>
              <div className="stat-item">
                <div className="stat-number-large">15+</div>
                <div className="stat-label">Organizations</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="features-section">
        <div className="page-container">
          <div className="section-header">
            <h2>Why Choose Us?</h2>
            <div className="title-underline"></div>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">
                <FaCalendarAlt />
              </div>
              <h3>Discover Events</h3>
              <p>Discover amazing campus events with instant registration and seamless access.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FaUsers />
              </div>
              <h3>Easy Registration</h3>
              <p>Quick and simple sign-up process with QR code ticket generation.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">
                <FaStar />
              </div>
              <h3>Premium Events</h3>
              <p>Access to top-quality hackathons, workshops, and cultural events.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="page-container">
        {/* Category Filter */}
        <div className="category-filters">
          {categories.map(category => (
            <button
              key={category}
              className={`category-pill ${activeCategory === category ? 'active' : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* When searching / filtering, show a flat results grid */}
        {isUserSearching ? (
          <>
            <div className="section-header">
              <h2>Search Results</h2>
              <div className="title-underline"></div>
            </div>
            {filteredEvents.length > 0 ? (
              <div className={`events-grid ${fadeIn ? 'fade-in' : ''}`}>
                {filteredEvents.map(event => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <div className="no-results">
                <div className="no-results-icon">🔍</div>
                <h3>No events found matching your criteria.</h3>
                <p>Try adjusting your search or selecting a different category.</p>
              </div>
            )}
          </>
        ) : (
          <>
            {/* Trending Events */}
            {trendingEvents.length > 0 && (
              <>
                <div className="section-header">
                  <h2>🔥 Trending Events</h2>
                  <div className="title-underline"></div>
                </div>
                <div className={`events-grid ${fadeIn ? 'fade-in' : ''}`}>
                  {trendingEvents.map(event => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </>
            )}

            {/* Featured Events */}
            {featuredEvents.length > 0 && (
              <div className="featured-events-section">
                <div className="section-header">
                  <h2>⭐ Featured Events</h2>
                  <div className="title-underline"></div>
                </div>
                <div className="events-grid">
                  {featuredEvents.map(event => (
                    <div className="featured-event-card" key={event.id}>
                      <EventCard event={event} featured={true} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* All Other Events */}
            {remainingEvents.length > 0 && (
              <>
                <div className="section-header" style={{ marginTop: '2rem' }}>
                  <h2>All Events</h2>
                  <div className="title-underline"></div>
                </div>
                <div className={`events-grid ${fadeIn ? 'fade-in' : ''}`}>
                  {remainingEvents.map(event => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Call to action block */}
      <div className="cta-section">
        <div className="cta-content">
         
          <h2>Want to host your own event?</h2>
          <p>Join the organizational committee and manage incredible experiences for thousands of students.</p>
          <Link to="/login" className="btn-outline cta-btn">
            Join as Organizer
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;