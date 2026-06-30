import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordReset } from '../../firebase';
import Button from '../../components/Button';
import { FiMail, FiCheckCircle, FiArrowLeft } from 'react-icons/fi';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await sendPasswordReset(email);
      setIsSubmitted(true);
    } catch (err) {
      console.error('Password reset error:', err);
      if (err.code === 'auth/user-not-found') {
        setError('No user found with this email address.');
      } else {
        setError('Failed to send password reset email. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="auth-container">
        <div className="auth-card" style={{ textAlign: 'center', padding: '3rem' }}>
          <FiCheckCircle style={{ fontSize: '4rem', color: '#48bb78', marginBottom: '1.5rem' }} />
          <h2 style={{ marginBottom: '1rem' }}>Check Your Inbox</h2>
          <p style={{ color: 'var(--secondary)', lineHeight: '1.6' }}>
            A password reset link has been sent to <strong>{email}</strong>. Please follow the instructions in the email to reset your password.
          </p>
          <Link to="/login" className="btn-primary" style={{ marginTop: '2rem', display: 'inline-block' }}>
            Return to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <Link to="/login" className="back-link">
          <FiArrowLeft /> Back to Login
        </Link>
        <div className="auth-header">
          <h2>Forgot Password?</h2>
          <p>No worries, we'll send you reset instructions.</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-with-icon">
              <FiMail />
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>
          </div>
          <Button type="submit" className="w-100" disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
