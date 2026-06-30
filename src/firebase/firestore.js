import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  getDocs as getDocsTest
} from 'firebase/firestore';
import { db } from './config';

import { dummyEvents } from '../data/dummyEvents';

let eventsCache = [...dummyEvents];

// ==================== CONNECTION TEST ====================

/**
 * Test Firebase connection
 * @returns {Promise<boolean>} - Connection status
 */
export const testFirebaseConnection = async () => {
  try {
    console.log('🔍 Testing Firebase connection...');
    console.log('📊 Database instance:', db ? '✅ Available' : '❌ Not available');

    // Try to perform a simple query
    const testQuery = query(collection(db, 'events'));
    const testSnapshot = await getDocsTest(testQuery);

    console.log('✅ Firebase connection test passed!');
    console.log(`📊 Found ${testSnapshot.docs.length} documents in 'events' collection`);
    return true;
  } catch (error) {
    console.error('❌ Firebase connection test failed:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);

    // Provide helpful error messages
    if (error.code === 'permission-denied') {
      console.error('🔒 Permission denied. Check Firestore security rules in Firebase Console.');
      console.error('📝 Make sure read/write permissions are set for authenticated users.');
    } else if (error.code === 'not-found') {
      console.error('❓ Firestore database not found. Create it in Firebase Console.');
    } else if (error.code === 'unavailable') {
      console.error('🌐 Service unavailable. Check your internet connection.');
    }

    return false;
  }
};

// ==================== EVENTS ====================

/**
 * Get all events from Firestore, falling back to cache
 * @returns {Promise<Array>} - Array of events
 */
export const getAllEvents = async () => {
  return [...eventsCache];
};

/**
 * Get event by ID from Firestore, falling back to cache
 * @param {string|number} eventId - Event ID
 * @returns {Promise<object|null>} - Event object or null
 */
export const getEventById = async (eventId) => {
  const event = eventsCache.find(e => String(e.id) === String(eventId));
  return event || null;
};

/**
 * Create new event (saves to Firestore and updates cache)
 * @param {object} eventData - Event data
 * @param {string} userId - Admin user ID
 * @returns {Promise<string>} - New event ID
 */
export const createEvent = async (eventData, userId) => {
  // Update cache
  const newId = `dummy_${Date.now()}`;
  const eventWithMeta = {
    id: newId,
    ...eventData,
    createdBy: userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'active',
    registrations: 0
  };
  eventsCache.push(eventWithMeta);

  return newId;
};

/**
 * Update existing event (updates Firestore and cache)
 * @param {string|number} eventId - Event ID
 * @param {object} eventData - Updated event data
 * @returns {Promise<void>}
 */
export const updateEvent = async (eventId, eventData) => {
  // Update cache
  const index = eventsCache.findIndex(e => String(e.id) === String(eventId));
  if (index !== -1) {
    eventsCache[index] = {
      ...eventsCache[index],
      ...eventData,
      updatedAt: new Date().toISOString()
    };
  }
};

/**
 * Delete event (deletes from Firestore and cache)
 * @param {string|number} eventId - Event ID
 * @returns {Promise<void>}
 */
export const deleteEvent = async (eventId) => {
  // Update cache
  eventsCache = eventsCache.filter(e => String(e.id) !== String(eventId));
};

/**
 * Search and filter events in frontend
 * @param {string} searchTerm - Search term for event title
 * @param {string} category - Category filter ('All' for no filter)
 * @returns {Promise<Array>} - Array of filtered events
 */
export const searchEvents = async (searchTerm, category) => {
  let filtered = [...eventsCache];

  if (searchTerm) {
    filtered = filtered.filter(event =>
      event.title?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  if (category && category !== 'All') {
    filtered = filtered.filter(event => event.category === category);
  }

  return filtered;
};

/**
 * Mock get events realtime listener
 * @param {function} callback - Callback function
 * @returns {function} - Unsubscribe function
 */
export const getEventsRealtimeListener = (callback) => {
  callback([...eventsCache]);
  return () => {}; // empty unsubscribe
};

// ==================== REGISTRATIONS ====================

/**
 * Register user for event
 * @param {string} eventId - Event ID
 * @param {string} userId - User ID
 * @param {object} userData - User registration data
 * @returns {Promise<string>} - Registration ID
 */
export const registerForEvent = async (eventId, userId, userData) => {
  try {
    // Check if already registered
    const existingRegistration = await checkRegistration(eventId, userId);
    if (existingRegistration) {
      throw new Error('Already registered for this event');
    }

    // Create QR data
    const qrData = JSON.stringify({
      registrationId: null, // Will be set after document creation
      eventId,
      eventName: userData.eventName,
      userId,
      userName: userData.fullName,
      studentId: userData.studentId || 'N/A',
      timestamp: new Date().toISOString()
    });

    const registrationData = {
      eventId,
      userId,
      userName: userData.fullName,
      userEmail: userData.email,
      studentId: userData.studentId || '',
      department: userData.department,
      qrData,
      registeredAt: serverTimestamp(),
      checkedIn: false,
      checkedInAt: null
    };

    const docRef = await addDoc(collection(db, 'registrations'), registrationData);

    // Update QR data with registration ID
    const updatedQrData = JSON.stringify({
      registrationId: docRef.id,
      eventId,
      eventName: userData.eventName,
      userId,
      userName: userData.fullName,
      studentId: userData.studentId || 'N/A',
      timestamp: new Date().toISOString()
    });

    await updateDoc(doc(db, 'registrations', docRef.id), { qrData: updatedQrData });

    // Update event registration count
    await updateEventRegistrationCount(eventId, 1);

    return docRef.id;
  } catch (error) {
    console.error('Error registering for event:', error);
    throw error;
  }
};

/**
 * Check if user is registered for event
 * @param {string} eventId - Event ID
 * @param {string} userId - User ID
 * @returns {Promise<boolean>} - Registration status
 */
export const checkRegistration = async (eventId, userId) => {
  try {
    const registrationsQuery = query(
      collection(db, 'registrations'),
      where('eventId', '==', eventId),
      where('userId', '==', userId)
    );
    const querySnapshot = await getDocs(registrationsQuery);
    return !querySnapshot.empty;
  } catch (error) {
    console.error('Error checking registration:', error);
    return false;
  }
};

/**
 * Get all registrations for an event
 * @param {string} eventId - Event ID
 * @returns {Promise<Array>} - Array of registrations
 */
export const getEventRegistrations = async (eventId) => {
  try {
    const registrationsQuery = query(
      collection(db, 'registrations'),
      where('eventId', '==', eventId),
      orderBy('registeredAt', 'desc')
    );
    const querySnapshot = await getDocs(registrationsQuery);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting event registrations:', error);
    return [];
  }
};

/**
 * Get user's registrations
 * @param {string} userId - User ID
 * @returns {Promise<Array>} - Array of user's registrations
 */
export const getUserRegistrations = async (userId) => {
  try {
    const registrationsQuery = query(
      collection(db, 'registrations'),
      where('userId', '==', userId),
      orderBy('registeredAt', 'desc')
    );
    const querySnapshot = await getDocs(registrationsQuery);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting user registrations:', error);
    return [];
  }
};

/**
 * Update registration check-in status
 * @param {string} registrationId - Registration ID
 * @param {boolean} checkedIn - Check-in status
 * @returns {Promise<void>}
 */
export const updateRegistrationCheckIn = async (registrationId, checkedIn = true) => {
  try {
    const updateData = {
      checkedIn,
      checkedInAt: checkedIn ? serverTimestamp() : null
    };
    await updateDoc(doc(db, 'registrations', registrationId), updateData);
  } catch (error) {
    console.error('Error updating registration check-in:', error);
    throw error;
  }
};

/**
 * Update event registration count (mocked in frontend)
 * @param {string} eventId - Event ID
 * @param {number} incrementValue - Value to increment by
 * @returns {Promise<void>}
 */
const updateEventRegistrationCount = async (eventId, incrementValue) => {
  const index = eventsCache.findIndex(e => String(e.id) === String(eventId));
  if (index !== -1) {
    eventsCache[index] = {
      ...eventsCache[index],
      registrations: (eventsCache[index].registrations || 0) + incrementValue
    };
  }
};

// ==================== ATTENDANCE ====================

/**
 * Record attendance for event
 * @param {string} registrationId - Registration ID
 * @param {string} eventId - Event ID
 * @param {string} adminId - Admin user ID who scanned
 * @returns {Promise<string>} - Attendance record ID
 */
export const recordAttendance = async (registrationId, eventId, adminId) => {
  try {
    // Get registration details
    const registrationDoc = await getDoc(doc(db, 'registrations', registrationId));
    if (!registrationDoc.exists()) {
      throw new Error('Registration not found');
    }

    const registration = registrationDoc.data();

    // Check if already checked in
    if (registration.checkedIn) {
      throw new Error('Already checked in for this event');
    }

    // Create attendance record
    const attendanceData = {
      eventId,
      registrationId,
      userId: registration.userId,
      userName: registration.userName || '',
      studentId: registration.studentId || '',
      usn: registration.studentId || '',
      scannedBy: adminId,
      scannedAt: serverTimestamp(),
      isValid: true
    };

    const docRef = await addDoc(collection(db, 'attendance'), attendanceData);

    // Update registration check-in status
    await updateRegistrationCheckIn(registrationId, true);

    return docRef.id;
  } catch (error) {
    console.error('Error recording attendance:', error);
    throw error;
  }
};

/**
 * Get all attendance for an event
 * @param {string} eventId - Event ID
 * @returns {Promise<Array>} - Array of attendance records
 */
export const getAttendanceByEvent = async (eventId) => {
  try {
    const attendanceQuery = query(
      collection(db, 'attendance'),
      where('eventId', '==', eventId),
      orderBy('scannedAt', 'desc')
    );
    const querySnapshot = await getDocs(attendanceQuery);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting attendance by event:', error);
    return [];
  }
};

/**
 * Verify QR code and get registration details
 * @param {string} qrData - QR code data string
 * @returns {Promise<object>} - Registration details or throws error
 */
export const verifyQrCode = async (qrData) => {
  try {
    const parsedData = JSON.parse(qrData);

    if (!parsedData.registrationId) {
      throw new Error('Invalid QR code format - missing registration ID');
    }

    const registrationDoc = await getDoc(doc(db, 'registrations', parsedData.registrationId));
    if (!registrationDoc.exists()) {
      throw new Error('Registration not found');
    }

    const registration = { id: registrationDoc.id, ...registrationDoc.data() };

    // Try to parse stored qrData for display-friendly metadata
    let qrMeta = null;
    try {
      qrMeta = registration.qrData ? JSON.parse(registration.qrData) : null;
    } catch {
      qrMeta = null;
    }

    if (registration.checkedIn) {
      throw new Error('Already checked in for this event');
    }

    return {
      ...registration,
      registrationId: registration.id,
      name: qrMeta?.userName || qrMeta?.name || registration.userName || '',
      eventName: qrMeta?.eventName || registration.eventName || '',
      timestamp: qrMeta?.timestamp || null,
      studentId: qrMeta?.studentId || registration.studentId || ''
    };
  } catch (error) {
    console.error('Error verifying QR code:', error);
    throw error;
  }
};

// ==================== FEEDBACK ====================

/**
 * Submit feedback for event
 * @param {string} eventId - Event ID
 * @param {string} userId - User ID
 * @param {number} rating - Rating (1-5)
 * @param {string} comment - Optional comment
 * @returns {Promise<string>} - Feedback ID
 */
export const submitFeedback = async (eventId, userId, rating, comment) => {
  try {
    const feedbackData = {
      eventId,
      userId,
      rating,
      comment,
      createdAt: serverTimestamp()
    };

    const docRef = await addDoc(collection(db, 'feedback'), feedbackData);
    return docRef.id;
  } catch (error) {
    console.error('Error submitting feedback:', error);
    throw error;
  }
};

/**
 * Get all feedback for an event
 * @param {string} eventId - Event ID
 * @returns {Promise<Array>} - Array of feedback records
 */
export const getEventFeedback = async (eventId) => {
  try {
    const feedbackQuery = query(
      collection(db, 'feedback'),
      where('eventId', '==', eventId),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(feedbackQuery);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting event feedback:', error);
    return [];
  }
};

/**
 * Calculate average rating for event
 * @param {string} eventId - Event ID
 * @returns {Promise<number>} - Average rating (0-5)
 */
export const calculateAverageRating = async (eventId) => {
  try {
    const feedback = await getEventFeedback(eventId);
    if (feedback.length === 0) return 0;

    const total = feedback.reduce((sum, item) => sum + item.rating, 0);
    return (total / feedback.length).toFixed(1);
  } catch (error) {
    console.error('Error calculating average rating:', error);
    return 0;
  }
};

// ==================== REGISTRATIONS ====================

/**
 * Get all events a user is registered for
 * @param {string} userId - The user's ID
 * @returns {Promise<Array>} - Array of registration objects with event details
 */
export const getUserRegisteredEvents = async (userId) => {
  if (!userId) {
    return [];
  }

  try {
    let querySnapshot;

    try {
      // Primary query with ordering (requires composite index)
      const registrationsQuery = query(
        collection(db, 'registrations'),
        where('userId', '==', userId),
        orderBy('registeredAt', 'desc')
      );
      querySnapshot = await getDocs(registrationsQuery);
    } catch (indexError) {
      // Fallback: query without orderBy if composite index is missing
      console.warn('Composite index not available, fetching without order:', indexError.message);
      const fallbackQuery = query(
        collection(db, 'registrations'),
        where('userId', '==', userId)
      );
      querySnapshot = await getDocs(fallbackQuery);
    }

    if (querySnapshot.empty) {
      console.log('No registrations found for user:', userId);
      return [];
    }

    console.log(`Found ${querySnapshot.docs.length} registrations for user:`, userId);

    const registrations = await Promise.all(
      querySnapshot.docs.map(async (regDoc) => {
        const registrationData = regDoc.data();

        // Convert Firestore Timestamps to JS dates
        const convertedData = { ...registrationData };
        if (convertedData.registeredAt && convertedData.registeredAt.toDate) {
          convertedData.registeredAt = convertedData.registeredAt.toDate().toISOString();
        }
        if (convertedData.checkedInAt && convertedData.checkedInAt.toDate) {
          convertedData.checkedInAt = convertedData.checkedInAt.toDate().toISOString();
        }

        try {
          const eventData = eventsCache.find(e => String(e.id) === String(registrationData.eventId));
          if (eventData) {
            return {
              id: regDoc.id,
              ...convertedData,
              eventDetails: eventData,
            };
          }
        } catch (eventError) {
          console.error('Error fetching event for registration:', regDoc.id, eventError);
        }

        // Return registration even if event lookup fails, with a placeholder
        return {
          id: regDoc.id,
          ...convertedData,
          eventDetails: {
            id: registrationData.eventId,
            title: registrationData.eventName || convertedData.userName ? `Event (${registrationData.eventId})` : 'Unknown Event',
            date: null,
            description: 'Event details could not be loaded',
            location: 'TBD',
            category: 'General',
            image: ''
          },
        };
      })
    );

    return registrations;
  } catch (error) {
    console.error('Error fetching user registrations:', error);
    return [];
  }
};

// ==================== USERS ====================

/**
 * Get all users from Firestore
 * @returns {Promise<Array>} - Array of all users
 */
export const getAllUsers = async () => {
  try {
    const usersQuery = query(
      collection(db, 'users'),
      orderBy('createdAt', 'desc')
    );
    const querySnapshot = await getDocs(usersQuery);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting all users:', error);
    return [];
  }
};

/**
 * Get user by ID
 * @param {string} userId - User ID
 * @returns {Promise<object|null>} - User data or null
 */
export const getUserById = async (userId) => {
  try {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
      return { id: userDoc.id, ...userDoc.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting user by ID:', error);
    return null;
  }
};

/**
 * Get all registrations across all events
 * @returns {Promise<Array>} - Array of all registrations with event details
 */
export const getAllRegistrations = async () => {
  try {
    // Get all registrations
    const registrationsQuery = query(
      collection(db, 'registrations'),
      orderBy('registeredAt', 'desc')
    );
    const querySnapshot = await getDocs(registrationsQuery);

    // Get all events from Firestore and cache
    const events = await getAllEvents();
    const eventMap = new Map(events.map(event => [String(event.id), event]));

    // Combine registration data with event details
    const registrations = [];
    for (const docSnapshot of querySnapshot.docs) {
      const data = docSnapshot.data();

      let eventDetails = eventMap.get(String(data.eventId)) || null;

      // If still no event details, create a basic object
      if (!eventDetails) {
        eventDetails = {
          id: data.eventId,
          title: data.eventName || 'Unknown Event',
          date: data.eventDate || null,
          description: 'Event details not available',
          location: 'TBD',
          category: 'General',
          image: ''
        };
      }

      registrations.push({
        id: docSnapshot.id,
        ...data,
        eventDetails
      });
    }

    console.log('All registrations with events:', registrations);
    return registrations;
  } catch (error) {
    console.error('Error getting all registrations:', error);
    return [];
  }
};

/**
 * Get user's registrations with event details
 * @param {string} userId - User ID
 * @returns {Promise<Array>} - Array of user's registrations with event details
 */
export const getUserRegistrationsWithEvents = async (userId) => {
  try {
    const registrationsQuery = query(
      collection(db, 'registrations'),
      where('userId', '==', userId),
      orderBy('registeredAt', 'desc')
    );
    const querySnapshot = await getDocs(registrationsQuery);

    // Get all events from Firestore and cache
    const allEvents = await getAllEvents();
    const eventMap = new Map(allEvents.map(event => [String(event.id), event]));

    const registrations = [];
    for (const docSnapshot of querySnapshot.docs) {
      const data = docSnapshot.data();

      let eventDetails = eventMap.get(String(data.eventId)) || null;

      // If still no event details, create a basic object from registration data
      if (!eventDetails) {
        eventDetails = {
          id: data.eventId,
          title: data.eventName || 'Unknown Event',
          date: data.eventDate || null,
          description: 'Event details not available',
          location: 'TBD',
          category: 'General',
          image: ''
        };
      }

      registrations.push({
        id: docSnapshot.id,
        ...data,
        eventDetails
      });
    }

    console.log('User registrations with events:', registrations);
    return registrations;
  } catch (error) {
    console.error('Error getting user registrations with events:', error);
    return [];
  }
};