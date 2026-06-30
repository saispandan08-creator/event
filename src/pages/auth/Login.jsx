import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaUser, FaLock, FaArrowRight, FaGoogle, FaGithub } from 'react-icons/fa';
import { signInWithEmail, signInWithGoogle, getUserRole, getUserData } from '../firebase';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);
    const [shake, setShake] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            console.log('🔐 Attempting email login...');
            console.log('📧 Email:', email);

            // Step 1: Authenticate with Firebase Auth
            const userCredential = await signInWithEmail(email, password);
            console.log('✅ Authentication successful:', userCredential.user);

            // Step 2: Check if user document exists in Firestore
            console.log('📊 Checking user document in Firestore...');
            const userData = await getUserData(userCredential.user.uid);
            console.log('👤 User data:', userData);

            if (!userData) {
                console.error('❌ User document not found in Firestore!');
                setError('Account not properly configured. Please contact support or sign up again.');
                return;
            }

            // Step 3: Get user role
            console.log('🔑 Fetching user role...');
            const role = await getUserRole(userCredential.user.uid);
            console.log('🎭 User role:', role);

            // Step 4: Navigate based on role
            if (role === 'admin') {
                console.log('👨‍💼 Redirecting to admin dashboard');
                navigate('/admin');
            } else {
                console.log('👨‍🎓 Redirecting to student dashboard');
                navigate('/');
            }
        } catch (error) {
            console.error('❌ Login error:', error);
            console.error('Error code:', error.code);
            console.error('Error message:', error.message);
            setShake(true);
            setTimeout(() => setShake(false), 500);

            // Handle specific Firebase auth errors
            switch (error.code) {
                case 'auth/user-not-found':
                    setError('No account found with this email address');
                    break;
                case 'auth/wrong-password':
                    setError('Incorrect password');
                    break;
                case 'auth/invalid-email':
                    setError('Invalid email address');
                    break;
                case 'auth/too-many-requests':
                    setError('Too many attempts. Please try again later');
                    break;
                case 'permission-denied':
                    setError('Permission denied. Check Firestore security rules in Firebase Console.');
                    break;
                case 'not-found':
                    setError('Firestore database not found. Create it in Firebase Console.');
                    break;
                default:
                    setError(`Login failed: ${error.message || 'Please try again'}`);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleSignIn = async () => {
        setIsGoogleLoading(true);
        setError('');

        try {
            console.log('🔍 Attempting Google login...');

            // Step 1: Authenticate with Google
            const result = await signInWithGoogle();
            console.log('✅ Google authentication successful:', result.user);

            // Step 2: Check if user document exists in Firestore
            console.log('📊 Checking user document in Firestore...');
            const userData = await getUserData(result.user.uid);
            console.log('👤 User data:', userData);

            if (!userData) {
                console.error('❌ User document not found in Firestore!');
                setError('Account not properly configured. Please contact support or sign up again.');
                return;
            }

            // Step 3: Get user role
            console.log('🔑 Fetching user role...');
            const role = await getUserRole(result.user.uid);
            console.log('🎭 User role:', role);

            // Step 4: Navigate based on role
            if (role === 'admin') {
                console.log('👨‍💼 Redirecting to admin dashboard');
                navigate('/admin');
            } else {
                console.log('👨‍🎓 Redirecting to student dashboard');
                navigate('/');
            }
        } catch (error) {
            console.error('❌ Google sign-in error:', error);
            console.error('Error code:', error.code);
            console.error('Error message:', error.message);
            setError(`Google sign-in failed: ${error.message || 'Please try again'}`);
        } finally {
            setIsGoogleLoading(false);
        }
    };

    const togglePassword = () => setShowPassword(!showPassword);

    return (
        <div className="auth-container">
            <div className="auth-wrapper">
                <div className="auth-content">
                    <div className="auth-header">
                        <div className="auth-icon-wrapper">
                            <FaUser className="auth-icon" />
                        </div>
                        <h2>Welcome Back!</h2>
                        <p>Login to access amazing campus events</p>
                    </div>

                    {error && (
                        <div className="error-message">
                            <span>{error}</span>
                        </div>
                    )}

                    <form className={`auth-form ${shake ? 'shake' : ''}`} onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Email Address</label>
                            <div className="input-group">
                                <span className="input-icon"><FaUser /></span>
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    required
                                    className="auth-input"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <div className="input-group">
                                <span className="input-icon"><FaLock /></span>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    required
                                    className="auth-input"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={togglePassword}
                                >
                                    {showPassword ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                        </div>

                        <div className="form-options">
                            <label className="checkbox-container">
                                <input type="checkbox" />
                                <span>Remember me</span>
                            </label>
                            <Link to="/forgot-password" className="forgot-link">
                                Forgot Password?
                            </Link>
                        </div>

                        <button type="submit" className={`btn-primary auth-btn ${isLoading ? 'loading' : ''}`} disabled={isLoading}>
                            {isLoading ? (
                                <span className="btn-text">Logging in...</span>
                            ) : (
                                <span className="btn-text">
                                    Login <FaArrowRight className="btn-arrow" />
                                </span>
                            )}
                            {isLoading && <div className="btn-loader"></div>}
                        </button>
                    </form>

                    <div className="divider">
                        <span>Or continue with</span>
                    </div>

                    <div className="social-login">
                        <button
                            className="social-btn google"
                            type="button"
                            onClick={handleGoogleSignIn}
                            disabled={isGoogleLoading}
                        >
                            {isGoogleLoading ? (
                                <span className="btn-text">Signing in with Google...</span>
                            ) : (
                                <>
                                    <FaGoogle className="social-icon" />
                                    Google
                                </>
                            )}
                        </button>
                    </div>

                    <p className="auth-link">
                        Don't have an account? <Link to="/signup" className="auth-highlight">Sign up here</Link>
                    </p>
                </div>

                <div className="auth-sidebar">
                    <div className="sidebar-content">
                        <h3>Join Our Community</h3>
                        <ul className="benefits-list">
                            <li>🎉 Access to 50+ campus events</li>
                            <li>👥 Connect with 1000+ students</li>
                            <li>🏆 Win prizes and certificates</li>
                            <li>📈 Grow your professional network</li>
                        </ul>
                        <div className="auth-decoration">
                            <div className="decoration-circle"></div>
                            <div className="decoration-circle"></div>
                            <div className="decoration-circle"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;