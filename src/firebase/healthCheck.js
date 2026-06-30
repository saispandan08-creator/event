import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './config';

export const useFirebaseHealthCheck = () => {
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const checkFirebaseConnection = async () => {
      try {
        // Attempt to read a non-existent document.
        // This is a low-cost way to verify that we can reach Firestore.
        // We don't care about the result, only that the request doesn't fail.
        await getDoc(doc(db, '_health-check', 'status'));
        setIsFirebaseConnected(true);
      } catch (e) {
        // If it fails, there's a problem with the connection or permissions.
        console.error('Firebase health check failed:', e);
        setError(e.message);
        setIsFirebaseConnected(false);
      }
    };

    checkFirebaseConnection();
  }, []);

  return { isFirebaseConnected, error };
};
