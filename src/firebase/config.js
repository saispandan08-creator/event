import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAIiD7vI0sW63ffeBQZ5YITO_1vYwhJ3aY",
  authDomain: "event-6bc71.firebaseapp.com",
  projectId: "event-6bc71",
  storageBucket: "event-6bc71.firebasestorage.app",
  messagingSenderId: "28810508432",
  appId: "1:28810508432:web:a443bca39e97d010850015",
  measurementId: "G-RX74QGEW62"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

const hasFirebaseConfig = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.storageBucket &&
  firebaseConfig.messagingSenderId &&
  firebaseConfig.appId
);

if (!hasFirebaseConfig) {
  console.error('❌ Firebase config is missing. Add real values to frontend/.env using the REACT_APP_FIREBASE_* variables and restart the dev server.');
} else {
  console.log('✅ Firebase configuration loaded:', {
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain,
    appId: firebaseConfig.appId
  });
}

// Initialize Firebase (prevent duplicate initialization)
let app, auth, db, storage;

try {
  if (!getApps().length) {
    console.log('🔥 Initializing Firebase...');
    app = initializeApp(firebaseConfig);
    console.log('✅ Firebase app initialized successfully');
  } else {
    console.log('♻️  Using existing Firebase app');
    app = getApp();
  }

  auth = getAuth(app);
  console.log('✅ Firebase Auth initialized');

  db = getFirestore(app);
  console.log('✅ Firebase Firestore initialized');

  storage = getStorage(app);
  console.log('✅ Firebase Storage initialized');

} catch (error) {
  console.error('❌ Firebase initialization error:', error);
  throw error;
}

export { app, auth, db, storage };

// Export config for reference
export default firebaseConfig;