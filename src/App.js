import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import EventDetails from './pages/EventDetails';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import CreateEvent from './pages/CreateEvent';
import RegisterEvent from './pages/RegisterEvent';
import Attendance from './pages/Attendance';
import Feedback from './pages/Feedback';
import Profile from './pages/user/Profile';
import FirebaseTest from './pages/FirebaseTest';
import ProtectedRoute from './components/ProtectedRoute';
import { onAuthStateChange, getUserRole, signOutUser, getUserData, testFirebaseConnection } from './firebase';
import './index.css';
import FirebaseHealthIndicator from './firebase/FirebaseHealthIndicator';

function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    // Test Firebase connection on app startup
    testFirebaseConnection();

    const unsubscribe = onAuthStateChange(async (currentUser) => {
      // Show a loading state while we resolve Firestore-backed role/user data.
      // Without this, after login the UI can flicker/redirect while `userRole` is still null.
      setLoading(true);
      setUser(currentUser);

      if (currentUser) {
        try {
          const [data, role] = await Promise.all([
            getUserData(currentUser.uid),
            getUserRole(currentUser.uid)
          ]);

          setUserData(data);
          setUserRole(role);
        } catch (error) {
          console.error('Error getting user data:', error);
          setUserRole('student'); // Default to student if error
        }
      } else {
        setUserData(null);
        setUserRole(null);
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOutUser();
      // Auth state change will handle navigation
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  if (loading) {
    return (
      <div className="app">
        <div className="loading-screen">
          <div className="spinner"></div>
          <h2>Loading...</h2>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="app">
        {user && <Navbar user={user} userRole={userRole} userData={userData} onLogout={handleLogout} />}
        <main className="main-content">
          <Routes>
            {/* Debug Route - Firebase Test */}
            <Route path="/firebase-test" element={<FirebaseTest />} />

            {/* Public Routes */}
            {!user && (
              <>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
              </>
            )}

            {/* Student Routes */}
            <Route
              element={
                <ProtectedRoute
                  isAllowed={user && userRole === 'student'}
                  redirectPath={userRole === 'admin' ? '/admin' : '/login'}
                  isLoggedIn={!!user}
                />
              }
            >
              <Route path="/" element={<Home />} />
              <Route path="/event/:id" element={<EventDetails />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/register/:id" element={<RegisterEvent />} />
              <Route path="/feedback/:id" element={<Feedback />} />
            </Route>

            {/* Admin Routes */}
            <Route
              element={
                <ProtectedRoute
                  isAllowed={user && userRole === 'admin'}
                  redirectPath={userRole === 'student' ? '/' : '/login'}
                  isLoggedIn={!!user}
                />
              }
            >
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              <Route path="/admin/create" element={<CreateEvent />} />
              <Route path="/admin/attendance" element={<Attendance />} />
            </Route>

            {/* Default redirect */}
            <Route
              path="*"
              element={
                <Navigate to={user ? (userRole === 'admin' ? '/admin' : '/') : '/login'} replace />
              }
            />
          </Routes>
        </main>
        {user && <Footer />}
        <FirebaseHealthIndicator />
      </div>
    </Router>
  );
}

export default App;

