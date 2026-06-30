import React, { useState, useEffect, useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiCalendar, FiLogOut, FiLayout, FiPlusSquare, FiUser, FiUsers, FiZap, FiMenu, FiX } from 'react-icons/fi';
import { UserContext } from '../context/UserContext';

const Navbar = ({ userRole, onLogout }) => {
  const { user } = useContext(UserContext);
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenu = () => setMobileMenuOpen(false);

  const handleLogout = () => {
    onLogout();
    closeMenu();
  };

  const userName = user?.displayName || 'User';

  return (
    <nav className={`navbar-modern ${isScrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" onClick={closeMenu}>
          <div className="brand-logo">
            <FiZap className="brand-icon" />
          </div>
          <span className="brand-text">Campus<span className="brand-highlight">Events</span></span>
        </Link>

        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <FiX /> : <FiMenu />}
        </button>

        <div className={`navbar-links-wrapper ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <div className="nav-links">
            {userRole === 'admin' ? (
              <>
                <Link to="/admin" className={`nav-item ${location.pathname === '/admin' ? 'active' : ''}`} onClick={closeMenu}>
                  <FiLayout className="nav-icon" />
                  <span>Dashboard</span>
                </Link>
                <Link to="/admin/users" className={`nav-item ${location.pathname === '/admin/users' ? 'active' : ''}`} onClick={closeMenu}>
                  <FiUsers className="nav-icon" />
                  <span>Users</span>
                </Link>
                <Link to="/admin/create" className={`nav-item ${location.pathname === '/admin/create' ? 'active' : ''}`} onClick={closeMenu}>
                  <FiPlusSquare className="nav-icon" />
                  <span>Create Event</span>
                </Link>
                <Link to="/admin/attendance" className={`nav-item ${location.pathname === '/admin/attendance' ? 'active' : ''}`} onClick={closeMenu}>
                  <FiUser className="nav-icon" />
                  <span>Scan QR</span>
                </Link>
              </>
            ) : (
              <>
                <Link to="/" className={`nav-item ${location.pathname === '/' ? 'active' : ''}`} onClick={closeMenu}>
                  <FiCalendar className="nav-icon" />
                  <span>Explore Events</span>
                </Link>
                <Link to="/profile" className={`nav-item ${location.pathname === '/profile' ? 'active' : ''}`} onClick={closeMenu}>
                  <FiUser className="nav-icon" />
                  <span>Profile</span>
                </Link>
              </>
            )}
          </div>

          <div className="nav-actions">
            <div className="role-switch-modern">
              <span className="role-badge">
                <FiUser className="role-icon" /> {userRole ? userRole.toUpperCase() : 'USER'}
              </span>
              <span className="user-name-badge">{userName}</span>
            </div>

            <button className="nav-btn-login" onClick={handleLogout}>
              <FiLogOut />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
