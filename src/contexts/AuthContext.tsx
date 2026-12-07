import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  OperationType,
  auth,
  db,
  googleAuthProvider,
  handleFirestoreError,
  testConnection,
} from '../lib/firebase';
import { UserProfile, UserRole } from '../types';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isStaff: boolean;
  isSuperAdmin: boolean;
  signInWithGoogle: () => Promise<UserProfile | null>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const BOOTSTRAP_ADMIN_EMAIL = 'inboxaditya23@gmail.com';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const syncUserProfile = async (user: User): Promise<UserProfile | null> => {
    const userPath = `users/${user.uid}`;
    const userRef = doc(db, 'users', user.uid);
    try {
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data() as UserProfile;
        setProfile(data);
        return data;
      }

      const defaultRole: UserRole =
        user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL ? 'super_admin' : 'student';

      const newProfile: UserProfile = {
        uid: user.uid,
        fullName: user.displayName || user.email?.split('@')[0] || 'User',
        email: user.email || '',
        role: defaultRole,
        createdAt: serverTimestamp(),
      };

      await setDoc(userRef, newProfile);
      setProfile(newProfile);
      return newProfile;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, userPath);
    }
  };

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          await syncUserProfile(user);
        } catch {
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const signInWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleAuthProvider);
    return syncUserProfile(cred.user);
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (firebaseUser) {
      await syncUserProfile(firebaseUser);
    }
  };

  const staffRoles: UserRole[] = [
    'super_admin',
    'admission_manager',
    'content_editor',
    'branch_manager',
    'student_services',
  ];

  const isStaff = Boolean(profile && staffRoles.includes(profile.role));
  const isSuperAdmin = profile?.role === 'super_admin';

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        authReady,
        isStaff,
        isSuperAdmin,
        signInWithGoogle,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
