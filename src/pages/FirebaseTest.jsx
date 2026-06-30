import React, { useState, useEffect } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collection, addDoc, getDocs, query, where, doc, setDoc, getDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDu-G_VIhUXUI2DZMXmVFHjJCYCK3RkCOo",
  authDomain: "skill-lab-dd380.firebaseapp.com",
  projectId: "skill-lab-dd380",
  storageBucket: "skill-lab-dd380.firebasestorage.app",
  messagingSenderId: "750987746571",
  appId: "1:750987746571:web:8d2c04a872b8f2d2b3160e"
};

const FirebaseTest = () => {
  const [logs, setLogs] = useState([]);
  const [testEmail, setTestEmail] = useState('test@example.com');
  const [testPassword, setTestPassword] = useState('test123456');

  const addLog = (message, type = 'info') => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { time: timestamp, message, type }]);
    console.log(`[${type.toUpperCase()}] ${message}`);
  };

  const testFirebaseInitialization = async () => {
    try {
      addLog('Testing Firebase Initialization...', 'info');

      const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
      addLog('✅ Firebase app initialized successfully', 'success');

      const auth = getAuth(app);
      addLog('✅ Firebase Auth initialized', 'success');

      const db = getFirestore(app);
      addLog('✅ Firebase Firestore initialized', 'success');

      return { app, auth, db };
    } catch (error) {
      addLog(`❌ Firebase initialization failed: ${error.message}`, 'error');
      throw error;
    }
  };

  const testAuth = async (auth) => {
    try {
      addLog('Testing Firebase Authentication...', 'info');

      // Try to sign in with test credentials
      try {
        const userCredential = await signInWithEmailAndPassword(auth, testEmail, testPassword);
        addLog(`✅ Authentication successful for user: ${userCredential.user.email}`, 'success');
        addLog(`User UID: ${userCredential.user.uid}`, 'info');
        return userCredential.user;
      } catch (authError) {
        if (authError.code === 'auth/user-not-found') {
          addLog('ℹ️ Test user not found (this is expected if first time)', 'info');
          return null;
        } else {
          throw authError;
        }
      }
    } catch (error) {
      addLog(`❌ Authentication test failed: ${error.message}`, 'error');
      addLog(`Error code: ${error.code}`, 'error');
      throw error;
    }
  };

  const testFirestoreRead = async (db) => {
    try {
      addLog('Testing Firestore READ operation...', 'info');

      const testQuery = query(collection(db, 'users'));
      const querySnapshot = await getDocs(testQuery);

      addLog(`✅ Firestore READ successful. Found ${querySnapshot.docs.length} users`, 'success');

      if (querySnapshot.docs.length > 0) {
        querySnapshot.docs.forEach(doc => {
          addLog(`User: ${doc.data().email} (${doc.data().role})`, 'info');
        });
      } else {
        addLog('ℹ️ No users found in Firestore database', 'info');
      }
    } catch (error) {
      addLog(`❌ Firestore READ failed: ${error.message}`, 'error');
      addLog(`Error code: ${error.code}`, 'error');

      if (error.code === 'permission-denied') {
        addLog('🔒 PERMISSION DENIED: Check Firestore security rules in Firebase Console', 'error');
        addLog('📝 Rules should allow authenticated users to read/write', 'error');
      }
      throw error;
    }
  };

  const testFirestoreWrite = async (db, user) => {
    if (!user) {
      addLog('⚠️ Skipping write test - no authenticated user', 'warning');
      return;
    }

    try {
      addLog('Testing Firestore WRITE operation...', 'info');

      // Try to create a test user document
      const testData = {
        uid: user.uid,
        email: user.email,
        fullName: 'Test User',
        role: 'student',
        createdAt: new Date()
      };

      await setDoc(doc(db, 'users', user.uid), testData);
      addLog('✅ Firestore WRITE successful. User document created', 'success');
    } catch (error) {
      addLog(`❌ Firestore WRITE failed: ${error.message}`, 'error');
      addLog(`Error code: ${error.code}`, 'error');

      if (error.code === 'permission-denied') {
        addLog('🔒 PERMISSION DENIED: Check Firestore security rules in Firebase Console', 'error');
        addLog('📝 Rules should allow authenticated users to write', 'error');
      }
      throw error;
    }
  };

  const runAllTests = async () => {
    setLogs([]);
    addLog('🚀 Starting Firebase Connection Test Suite', 'info');
    addLog('=====================================', 'info');

    try {
      // Test 1: Firebase Initialization
      const { app, auth, db } = await testFirebaseInitialization();

      // Test 2: Authentication
      const user = await testAuth(auth);

      // Test 3: Firestore Read
      await testFirestoreRead(db);

      // Test 4: Firestore Write (if authenticated)
      if (user) {
        await testFirestoreWrite(db, user);
      }

      addLog('=====================================', 'info');
      addLog('✅ All tests completed!', 'success');
      addLog('📝 If you see permission errors, check Firestore security rules', 'info');

    } catch (error) {
      addLog('=====================================', 'info');
      addLog('❌ Test suite failed', 'error');
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'monospace' }}>
      <h1>Firebase Connection Test</h1>
      <p style={{ color: '#666' }}>This page will test your Firebase connection and identify any issues.</p>

      <div style={{ margin: '20px 0', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
        <h3>Test Credentials (Optional)</h3>
        <div style={{ marginBottom: '10px' }}>
          <label>Email: </label>
          <input
            type="email"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            style={{ padding: '8px', marginLeft: '10px', width: '300px' }}
          />
        </div>
        <div style={{ marginBottom: '20px' }}>
          <label>Password: </label>
          <input
            type="password"
            value={testPassword}
            onChange={(e) => setTestPassword(e.target.value)}
            style={{ padding: '8px', marginLeft: '10px', width: '300px' }}
          />
        </div>

        <button
          onClick={runAllTests}
          style={{
            padding: '12px 24px',
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px',
            marginRight: '10px'
          }}
        >
          Run All Tests
        </button>

        <button
          onClick={clearLogs}
          style={{
            padding: '12px 24px',
            backgroundColor: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '16px'
          }}
        >
          Clear Logs
        </button>
      </div>

      <div style={{
        backgroundColor: '#1e1e1e',
        color: '#d4d4d4',
        padding: '20px',
        borderRadius: '8px',
        minHeight: '300px',
        maxHeight: '500px',
        overflowY: 'auto',
        fontSize: '14px'
      }}>
        {logs.length === 0 ? (
          <div style={{ color: '#888' }}>Click "Run All Tests" to start...</div>
        ) : (
          logs.map((log, index) => (
            <div
              key={index}
              style={{
                marginBottom: '5px',
                color:
                  log.type === 'success' ? '#4CAF50' :
                  log.type === 'error' ? '#f44336' :
                  log.type === 'warning' ? '#ff9800' : '#d4d4d4'
              }}
            >
              <span style={{ color: '#888' }}>[{log.time}]</span> {log.message}
            </div>
          ))
        )}
      </div>

      <div style={{ marginTop: '20px', padding: '20px', backgroundColor: '#fff3cd', border: '1px solid #ffc107', borderRadius: '8px' }}>
        <h3>🔧 Troubleshooting Tips</h3>
        <ul style={{ marginLeft: '20px' }}>
          <li><strong>Permission Denied:</strong> Go to Firebase Console → Firestore Database → Rules and update to allow authenticated users</li>
          <li><strong>Database Not Found:</strong> Go to Firebase Console → Firestore Database → Create Database (choose Test Mode)</li>
          <li><strong>Auth Issues:</strong> Go to Firebase Console → Authentication → Sign-in method → Enable Email/Password</li>
          <li><strong>Network Issues:</strong> Check your internet connection and firewall settings</li>
        </ul>
      </div>

      <div style={{ marginTop: '20px', padding: '20px', backgroundColor: '#d4edda', border: '1px solid #28a745', borderRadius: '8px' }}>
        <h3>📝 Recommended Firestore Security Rules</h3>
        <pre style={{
          backgroundColor: '#f8f9fa',
          padding: '15px',
          borderRadius: '4px',
          overflowX: 'auto',
          fontSize: '12px'
        }}>
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}`}
        </pre>
        <p style={{ marginTop: '10px' }}>Copy these rules to Firebase Console → Firestore Database → Rules tab</p>
      </div>
    </div>
  );
};

export default FirebaseTest;
