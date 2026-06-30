import React, { createContext, useState, useEffect } from 'react';
import { auth } from '../firebase';
import { getUserData, updateUserData } from '../firebase/auth';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (currentUser) => {
      if (currentUser) {
        try {
          // Fetch real data from Firestore
          const userData = await getUserData(currentUser.uid);
          
          if (userData) {
            setUser({
              ...userData,
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: userData.fullName || userData.displayName || currentUser.displayName,
            });
          } else {
            setUser({
              displayName: currentUser.displayName || 'Demo User',
              email: currentUser.email,
              uid: currentUser.uid,
              course: '',
              year: '',
              bio: '',
              role: 'user',
            });
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          setUser({
            displayName: currentUser.displayName || 'Demo User',
            email: currentUser.email,
            uid: currentUser.uid,
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateUser = async (newUserData) => {
    if (user && user.uid) {
      try {
        await updateUserData(user.uid, newUserData);
        setUser(prevUser => ({ ...prevUser, ...newUserData }));
      } catch (error) {
        console.error("Failed to update user:", error);
      }
    } else {
      setUser(prevUser => ({ ...prevUser, ...newUserData }));
    }
  };

  return (
    <UserContext.Provider value={{ user, updateUser, loading }}>
      {children}
    </UserContext.Provider>
  );
};
