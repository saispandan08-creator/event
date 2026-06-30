// Firebase Services
export { app, auth, db, storage } from './config';

// Authentication Functions
export {
  signUpWithEmail,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
  getCurrentUser,
  onAuthStateChange,
  getUserRole,
  getUserData
} from './auth';

// Firestore Functions
export {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  searchEvents,
  getEventsRealtimeListener,
  registerForEvent,
  checkRegistration,
  getEventRegistrations,
  getUserRegistrations,
  getUserRegistrationsWithEvents,
  updateRegistrationCheckIn,
  recordAttendance,
  getAttendanceByEvent,
  verifyQrCode,
  submitFeedback,
  getEventFeedback,
  calculateAverageRating,
  getAllUsers,
  getUserById,
  getAllRegistrations,
  testFirebaseConnection
} from './firestore';

// Storage Functions
export {
  uploadFile,
  deleteFile,
  uploadEventImage,
  deleteEventImage
} from './storage';

export { sendPasswordReset } from './auth';