import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  User
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from './config';
import { AdminProfile, AdminRole } from '../types/bakery';

const LOCAL_STORAGE_DEMO_USER_KEY = 'unusual_demo_admin_user';

export class EmailNotVerifiedError extends Error {
  email: string;
  constructor(email: string) {
    super(`The email ${email} has not been verified yet. Please click the verification link sent to your inbox before accessing the admin portal.`);
    this.name = 'EmailNotVerifiedError';
    this.email = email;
  }
}

/**
 * Sends a Firebase email verification link to sgtoxic28@gmail.com
 * by validating credentials with Firebase Authentication.
 */
export async function sendOwnerVerificationEmail(email: string, pass: string): Promise<void> {
  if (!isFirebaseConfigured() || !auth) {
    throw new Error('Firebase is not yet configured.');
  }

  // Sanitize email (trim whitespace and normalize to lowercase)
  const sanitizedEmail = email.trim().toLowerCase();

  // Password is preserved exactly as entered (never trimmed or modified)
  const cred = await signInWithEmailAndPassword(auth, sanitizedEmail, pass);
  await sendEmailVerification(cred.user);
  await signOut(auth);
}

/**
 * Sign in using Firebase Authentication or Setup Mode simulation.
 */
export async function signInAdmin(email: string, pass: string): Promise<AdminProfile> {
  // Sanitize email (trim whitespace and normalize to lowercase)
  const sanitizedEmail = email.trim().toLowerCase();

  // If Firebase is configured, authenticate against real Firebase Auth
  if (isFirebaseConfigured() && auth && db) {
    // Password is preserved exactly as entered (never trimmed or modified)
    const cred = await signInWithEmailAndPassword(auth, sanitizedEmail, pass);
    const user = cred.user;
    const cleanEmail = (user.email || sanitizedEmail).toLowerCase().trim();

    // Check email verification status for the primary owner
    if (cleanEmail === 'sgtoxic28@gmail.com' && !user.emailVerified) {
      await signOut(auth);
      throw new EmailNotVerifiedError(cleanEmail);
    }

    // Fetch authorized role from Firestore 'admin_users' collection
    const userDocRef = doc(db, 'admin_users', user.uid);
    let userDoc = await getDoc(userDocRef);

    // Bootstrap initial owner profile for sgtoxic28@gmail.com if not yet written
    if (!userDoc.exists() && cleanEmail === 'sgtoxic28@gmail.com') {
      const initialProfile = {
        email: cleanEmail,
        role: 'owner' as AdminRole,
        displayName: 'Bakery Owner',
        createdAt: new Date().toISOString()
      };
      await setDoc(userDocRef, initialProfile, { merge: true });
      userDoc = await getDoc(userDocRef);
    }

    if (!userDoc.exists()) {
      await signOut(auth);
      throw new Error('Access Denied: This account is not provisioned as an authorized bakery admin in Firestore.');
    }

    const data = userDoc.data();
    return {
      uid: user.uid,
      email: user.email || email,
      role: (data.role as AdminRole) || 'assistant',
      displayName: data.displayName || (data.role === 'owner' ? 'Bakery Owner' : 'Assistant Baker'),
      createdAt: data.createdAt,
    };
  }

  // Setup / Demonstration Mode fallback
  // Allows testing the admin portal immediately before setting up Firebase credentials
  const cleanEmail = email.toLowerCase().trim();
  if (cleanEmail === 'sgtoxic28@gmail.com' || cleanEmail.includes('owner') || cleanEmail.includes('admin')) {
    const profile: AdminProfile = {
      uid: 'owner-sgtoxic28-uid',
      email: cleanEmail,
      role: 'owner',
      displayName: 'Bakery Owner (sgtoxic28)',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(LOCAL_STORAGE_DEMO_USER_KEY, JSON.stringify(profile));
    return profile;
  } else if (cleanEmail.includes('assistant') || cleanEmail.includes('sister') || cleanEmail.includes('staff')) {
    const profile: AdminProfile = {
      uid: 'assistant-sister-uid',
      email: cleanEmail,
      role: 'assistant',
      displayName: 'Bakery Assistant',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(LOCAL_STORAGE_DEMO_USER_KEY, JSON.stringify(profile));
    return profile;
  } else {
    // Default demo owner
    const profile: AdminProfile = {
      uid: 'demo-owner-uid',
      email: email,
      role: 'owner',
      displayName: 'Bakery Owner (Demo)',
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(LOCAL_STORAGE_DEMO_USER_KEY, JSON.stringify(profile));
    return profile;
  }
}

/**
 * Sign out the current admin user.
 */
export async function signOutAdmin(): Promise<void> {
  if (isFirebaseConfigured() && auth) {
    await signOut(auth);
  }
  localStorage.removeItem(LOCAL_STORAGE_DEMO_USER_KEY);
}

/**
 * Listens for authentication state changes and retrieves the admin profile.
 */
export function subscribeAdminAuth(callback: (profile: AdminProfile | null) => void): () => void {
  if (isFirebaseConfigured() && auth && db) {
    return onAuthStateChanged(auth, async (user: User | null) => {
      if (!user) {
        callback(null);
        return;
      }

      try {
        if (!db) {
          callback(null);
          return;
        }
        const userDocRef = doc(db, 'admin_users', user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const data = userDoc.data();
          callback({
            uid: user.uid,
            email: user.email || '',
            role: (data.role as AdminRole) || 'assistant',
            displayName: data.displayName || (data.role === 'owner' ? 'Bakery Owner' : 'Assistant Baker'),
            createdAt: data.createdAt,
          });
        } else {
          callback(null);
        }
      } catch (err) {
        console.error('Failed to retrieve admin profile:', err);
        callback(null);
      }
    });
  }

  // Setup / Demo Mode: Read from localStorage
  const stored = localStorage.getItem(LOCAL_STORAGE_DEMO_USER_KEY);
  if (stored) {
    try {
      callback(JSON.parse(stored));
    } catch {
      callback(null);
    }
  } else {
    callback(null);
  }

  // Return unsubscribe dummy
  return () => {};
}
