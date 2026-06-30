import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FaUsers,
  FaSearch,
  FaCalendarAlt,
  FaEnvelope,
  FaUser,
  FaGraduationCap,
  FaCheckCircle,
  FaTimesCircle,
  FaEye,
  FaDownload,
  FaSortAmountDown,
  FaSortAmountUp
} from 'react-icons/fa';
import { dummyUsers } from '../../data/dummyUsers';
import { dummyEvents } from '../../data/dummyEvents';
import './AdminUsers.css';

const AdminUsers = () => {
  const [allUsers, setAllUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);

  useEffect(() => {
    const fetchAllData = () => {
      try {
        const usersData = dummyUsers.map(user => ({
          ...user,
          id: user.uid,
          fullName: user.displayName,
          department: user.course,
          totalEvents: user.registrations.length,
          checkedInCount: user.attended.length,
        }));

        setAllUsers(usersData);
        setFilteredUsers(usersData);
        setEvents(dummyEvents);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching data:", error);
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  useEffect(() => {
    let filtered = [...allUsers];

    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    filtered.sort((a, b) => {
      let compareA, compareB;
      switch (sortBy) {
        case 'name':
          compareA = a.fullName;
          compareB = b.fullName;
          break;
        case 'events':
          compareA = a.totalEvents;
          compareB = b.totalEvents;
          break;
        case 'attendance':
          compareA = a.checkedInCount / (a.totalEvents || 1);
          compareB = b.checkedInCount / (b.totalEvents || 1);
          break;
        default:
          return 0;
      }

      if (compareA < compareB) {
        return sortOrder === 'asc' ? -1 : 1;
      }
      if (compareA > compareB) {
        return sortOrder === 'asc' ? 1 : -1;
      }
      return 0;
    });

    setFilteredUsers(filtered);
  }, [searchTerm, sortBy, sortOrder, allUsers]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const closeModal = () => {
    setShowUserModal(false);
    setSelectedUser(null);
  };

  const downloadCSV = () => {
    const headers = ['Name', 'Email', 'Department', 'Total Registrations', 'Attended Events', 'Attendance Rate'];
    const rows = filteredUsers.map(user => [
      user.fullName,
      user.email,
      user.department,
      user.totalEvents,
      user.checkedInCount,
      `${((user.checkedInCount / (user.totalEvents || 1)) * 100).toFixed(2)}%`
    ]);

    let csvContent = "data:text/csv;charset=utf-8,"
      + headers.join(",") + "\n"
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "user_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <div className="spinner"></div>
        <p>Loading user data...</p>
      </div>
    );
  }

  return (
    <div className="admin-users-container">
      <header className="admin-users-header">
        <h1><FaUsers /> User Management</h1>
        <p>Overview of all registered users and their event participation.</p>
      </header>

      <div className="controls-and-stats">
        <div className="filter-controls">
          <div className="search-bar">
            <FaSearch />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="btn-download" onClick={downloadCSV}>
            <FaDownload /> Download CSV
          </button>
        </div>
        <div className="stats-overview">
          <div className="stat-card">
            <h4>Total Users</h4>
            <p>{allUsers.length}</p>
          </div>
          <div className="stat-card">
            <h4>Total Registrations</h4>
            <p>{allUsers.reduce((acc, user) => acc + user.totalEvents, 0)}</p>
          </div>
        </div>
      </div>

      <div className="user-list-container">
        <table className="user-table">
          <thead>
            <tr>
              <th onClick={() => handleSort('name')}>
                User
                {sortBy === 'name' && (sortOrder === 'asc' ? <FaSortAmountUp /> : <FaSortAmountDown />)}
              </th>
              <th>Contact</th>
              <th>Department</th>
              <th onClick={() => handleSort('events')}>
                Registered
                {sortBy === 'events' && (sortOrder === 'asc' ? <FaSortAmountUp /> : <FaSortAmountDown />)}
              </th>
              <th onClick={() => handleSort('attendance')}>
                Attendance
                {sortBy === 'attendance' && (sortOrder === 'asc' ? <FaSortAmountUp /> : <FaSortAmountDown />)}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id}>
                <td>
                  <div className="user-info-cell">
                    <div className="user-avatar">
                      <FaUser />
                    </div>
                    <div>
                      <strong>{user.fullName}</strong>
                      <span className="user-role">{user.role}</span>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="contact-info">
                    <FaEnvelope /> {user.email}
                  </div>
                </td>
                <td>
                  <div className="department-info">
                    <FaGraduationCap /> {user.department}
                  </div>
                </td>
                <td>{user.totalEvents}</td>
                <td>
                  <div className="attendance-info">
                    <span>{((user.checkedInCount / (user.totalEvents || 1)) * 100).toFixed(0)}%</span>
                    <progress
                      value={user.checkedInCount}
                      max={user.totalEvents || 1}
                      className={((user.checkedInCount / (user.totalEvents || 1))) > 0.7 ? 'high' : 'low'}
                    ></progress>
                  </div>
                </td>
                <td>
                  <button className="btn-view" onClick={() => handleViewUser(user)}>
                    <FaEye /> View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showUserModal && selectedUser && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>User Details</h2>
              <button className="btn-close-modal" onClick={closeModal}><FaTimesCircle /></button>
            </div>
            <div className="modal-body">
              <div className="user-summary">
                <div className="user-avatar-large">
                  <FaUser />
                </div>
                <div className="user-details">
                  <h3>{selectedUser.fullName}</h3>
                  <p><FaEnvelope /> {selectedUser.email}</p>
                  <p><FaGraduationCap /> {selectedUser.department}</p>
                </div>
              </div>
              <div className="user-stats">
                <div className="stat-item">
                  <span>{selectedUser.totalEvents}</span>
                  <label>Events Registered</label>
                </div>
                <div className="stat-item">
                  <span>{selectedUser.checkedInCount}</span>
                  <label>Events Attended</label>
                </div>
                <div className="stat-item">
                  <span>{((selectedUser.checkedInCount / (selectedUser.totalEvents || 1)) * 100).toFixed(0)}%</span>
                  <label>Attendance Rate</label>
                </div>
              </div>
              <h4>Registered Events</h4>
              <ul className="event-list">
                {selectedUser.registrations?.length > 0 ? selectedUser.registrations.map(reg => {
                  const event = events.find(e => e.id === reg.eventId);
                  return (
                    <li key={reg.registrationId}>
                      <Link to={`/event/${reg.eventId}`} className="event-link">
                        <FaCalendarAlt />
                        <div>
                          <strong>{event?.name || 'Event not found'}</strong>
                          <span>{event ? new Date(event.date).toLocaleDateString() : ''}</span>
                        </div>
                        {reg.checkedIn ? <FaCheckCircle className="status-icon attended" /> : <FaTimesCircle className="status-icon missed" />}
                      </Link>
                    </li>
                  )
                }) : <p>No event registrations found.</p>}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
