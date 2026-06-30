import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from './config';

// Google Auth Provider
const googleProvider = new GoogleAuthProvider();

/**
 * Sign up user with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {object} userData - Additional user data (fullName, studentId, department, role)
 * @returns {Promise} - User credential
 */
export const signUpWithEmail = async (email, password, userData) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update user profile with display name
    await updateProfile(user, {
      displayName: userData.fullName
    });

    // Create user document in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: user.email,
      fullName: userData.fullName,
      studentId: userData.studentId || '',
      department: userData.department,
      role: userData.role || 'student', // Default role is student
      createdAt: new Date(),
      updatedAt: new Date()
    });

    return userCredential;
  } catch (error) {
    console.error('Error signing up with email:', error);
    throw error;
  }
};

/**
 * Sign in user with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise} - User credential
 */
export const signInWithEmail = async (email, password) => {
  try {
    return await signInWithEmailAndPassword(auth, email, password);
  } catch (error) {
    console.error('Error signing in with email:', error);
    throw error;
  }
};

/**
 * Sign in user with Google OAuth
 * @returns {Promise} - User credential
 */
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    // Check if user document exists in Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));

    if (!userDoc.exists()) {
      // Create user document if it doesn't exist
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email: user.email,
        fullName: user.displayName || '',
        studentId: '',
        department: '',
        role: 'student', // Default role for Google sign-in
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    return result;
  } catch (error) {
    console.error('Error signing in with Google:', error);
    throw error;
  }
};

/**
 * Sign out current user
 * @returns {Promise} - Sign out result
 */
export const signOutUser = async () => {
  try {
    return await firebaseSignOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};

/**
 * Get current authenticated user
 * @returns {object|null} - Current user or null
 */
export const getCurrentUser = () => {
  return auth.currentUser;
};

/**
 * Listen to authentication state changes
 * @param {function} callback - Callback function (user) => {}
 * @returns {function} - Unsubscribe function
 */
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Get user role from Firestore
 * @param {string} uid - User ID
 * @returns {Promise<string>} - User role ('student' or 'admin')
 */
export const getUserRole = async (uid) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return userDoc.data().role || 'student';
    }
    return 'student'; // Default role
  } catch (error) {
    console.error('Error getting user role:', error);
    return 'student'; // Default role on error
  }
};

/**
 * Get complete user data from Firestore
 * @param {string} uid - User ID
 * @returns {Promise<object>} - User data or null
 */
export const getUserData = async (uid) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return userDoc.data();
    }
    return null;
  } catch (error) {
    console.error('Error getting user data:', error);
    return null;
  }
};

/**
 * Send password reset email
 * @param {string} email - User email
 * @returns {Promise} - Reset email result
 */
export const sendPasswordReset = async (email) => {
  try {
    return await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

/**
 * Update user data in Firestore
 * @param {string} uid - User ID
 * @param {object} data - Data to update
 * @returns {Promise<boolean>} - Success status
 */
export const updateUserData = async (uid, data) => {
  try {
    await setDoc(doc(db, 'users', uid), {
      ...data,
      updatedAt: new Date()
    }, { merge: true });
    
    // Also update display name in auth profile if it's provided
    if (data.displayName || data.fullName) {
      const user = auth.currentUser;
      if (user && user.uid === uid) {
        await updateProfile(user, {
          displayName: data.displayName || data.fullName
        });
      }
    }
    return true;
  } catch (error) {
    console.error('Error updating user data:', error);
    throw error;
  }
};