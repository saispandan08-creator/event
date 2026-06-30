import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/Button';
import { createEvent } from '../../firebase/firestore';
import { auth } from '../../firebase';

const CreateEvent = () => {
  const [formData, setFormData] = useState({
    title: '',
    date: '',
    time: '',
    category: '',
    description: '',
    location: 'Main Campus',
    image: ''
  });
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const admin = auth.currentUser;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const previewUrl = URL.createObjectURL(file);
      setFormData({ ...formData, image: previewUrl });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!admin) {
      alert('Please login to create events');
      navigate('/login');
      return;
    }

    if (!formData.title || !formData.date || !formData.description) {
      setError('Please fill out all required fields.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      // Save event to Firestore — it will also update the in-memory cache
      await createEvent(formData, admin.uid);
      alert('Event created successfully!');
      navigate('/admin');
    } catch (error) {
      console.error('Error creating event:', error);
      setError('Failed to create event. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container flex-center">
      <div className="form-card w-100 max-w-lg">
        <h2>Create New Event</h2>
        {error && (
          <div className="error-message">{error}</div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Event Title *</label>
            <input type="text" name="title" value={formData.title} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Event Date *</label>
            <input type="date" name="date" value={formData.date} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Event Time</label>
            <input type="text" name="time" value={formData.time} onChange={handleChange} placeholder="e.g., 10:00 AM - 4:00 PM" />
          </div>
          <div className="form-group">
            <label>Category</label>
            <select name="category" value={formData.category} onChange={handleChange}>
              <option value="">Select a Category</option>
              <option value="Technology">Technology</option>
              <option value="Cultural">Cultural</option>
              <option value="Sports">Sports</option>
              <option value="Academic">Academic</option>
              <option value="Music">Music</option>
              <option value="Business">Business</option>
              <option value="Art">Art</option>
            </select>
          </div>
          <div className="form-group">
            <label>Location</label>
            <input type="text" name="location" value={formData.location} onChange={handleChange} placeholder="e.g., Main Campus, Auditorium" />
          </div>
          <div className="form-group">
            <label>Event Image</label>
            <input type="file" name="image" onChange={handleImageChange} accept="image/*" />
            {formData.image && (
              <div style={{ marginTop: '0.75rem' }}>
                <img
                  src={formData.image}
                  alt="Event preview"
                  style={{ width: '100%', maxHeight: '220px', objectFit: 'cover', borderRadius: '12px', border: '1px solid var(--border)' }}
                />
              </div>
            )}
          </div>
          <div className="form-group">
            <label>Description *</label>
            <textarea name="description" rows="4" value={formData.description} onChange={handleChange} required></textarea>
          </div>
          <Button type="submit" className="w-100" disabled={submitting}>
            {submitting ? 'Creating Event...' : 'Create Event'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;