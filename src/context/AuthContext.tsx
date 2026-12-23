import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAILS,
  db,
  signInWithGooglePopup,
  signOutFirebase,
} from '../lib/firebase';
import {
  getBrowserUserFromToken,
  isBrowserSessionToken,
  loginBrowserUser,
  parseApiJson,
  registerBrowserUser,
  updateBrowserUserPassword,
  updateBrowserUserProfile,
} from '../lib/apiJson';
import type { AppUser } from '../types';

interface AuthContextValue {
  user: AppUser | null;
  authReady: boolean;
  sessionToken: string | null;
  signInWithGoogle: () => Promise<AppUser>;
  loginWithPassword: (identifier: string, password: string) => Promise<AppUser>;
  registerWithPassword: (displayName: string, email: string, password: string) => Promise<AppUser>;
  claimInitialAdmin: (
    identifier: string,
    password: string,
    confirmPassword: string,
    displayName?: string,
  ) => Promise<AppUser>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateProfile: (updates: {
    displayName?: string;
    bio?: string;
    photoUrl?: string;
    notifyNewsletter?: boolean;
    notifyCommentReplies?: boolean;
  }) => Promise<void>;
  logout: () => Promise<void>;
  getAuthHeaderToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const SESSION_STORAGE_KEY = 'nam_session_token';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      return window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  });

  const saveSessionToken = useCallback((token: string | null) => {
    setSessionToken(token);
    if (typeof window === 'undefined') return;
    try {
      if (token) {
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, token);
      } else {
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const syncFirebaseUser = useCallback(async (fbUser: FirebaseUser): Promise<AppUser> => {
    const email = (fbUser.email || '').toLowerCase();
    let role: 'admin' | 'user' =
      fbUser.emailVerified && BOOTSTRAP_ADMIN_EMAILS.includes(email) ? 'admin' : 'user';
    let isActive = true;
    let bio = '';
    let displayName = fbUser.displayName || email.split('@')[0] || 'Member';
    let photoUrl = fbUser.photoURL || '';
    let notifyNewsletter = true;
    let notifyCommentReplies = true;

    try {
      const adminDoc = await getDoc(doc(db, 'admins', fbUser.uid));
      if (adminDoc.exists()) role = 'admin';

      const userRef = doc(db, 'users', fbUser.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const data = userSnap.data();
        displayName = (data['displayName'] as string) || displayName;
        photoUrl = (data['photoUrl'] as string) || photoUrl;
        bio = (data['bio'] as string) || '';
        isActive = data['isActive'] !== false;
        if (data['role'] === 'admin') role = 'admin';
      } else if (fbUser.emailVerified) {
        await setDoc(userRef, {
          uid: fbUser.uid,
          displayName: displayName.slice(0, 100),
          photoUrl: photoUrl.slice(0, 600),
          bio: '',
          role: 'user',
          isActive: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'users', fbUser.uid, 'private', 'info'), {
          email: email.slice(0, 160),
          notifyNewsletter: true,
          notifyCommentReplies: true,
          updatedAt: serverTimestamp(),
        });
      }

      const privSnap = await getDoc(doc(db, 'users', fbUser.uid, 'private', 'info'));
      if (privSnap.exists()) {
        const priv = privSnap.data();
        notifyNewsletter = priv['notifyNewsletter'] !== false;
        notifyCommentReplies = priv['notifyCommentReplies'] !== false;
      }
    } catch (err) {
      console.warn('Profile sync warning:', err);
    }

    return {
      uid: fbUser.uid,
      email,
      displayName,
      photoUrl,
      bio,
      role,
      isActive,
      authSource: 'firebase',
      notifyNewsletter,
      notifyCommentReplies,
    };
  }, []);

  useEffect(() => {
    let active = true;
    const saved =
      typeof window !== 'undefined' ? window.sessionStorage.getItem(SESSION_STORAGE_KEY) : null;
    if (saved) {
      if (isBrowserSessionToken(saved)) {
        const localUser = getBrowserUserFromToken(saved);
        if (localUser) {
          setUser(mapServerUser(localUser as unknown as Record<string, unknown>));
        } else {
          saveSessionToken(null);
        }
        setAuthReady(true);
      } else {
        fetch('/api/auth/me', { headers: { Authorization: `Bearer ${saved}` } })
          .then((res) => parseApiJson<{ user?: Record<string, unknown> }>(res))
          .then((parsed) => {
            if (!active) return;
            if (parsed.ok && parsed.data?.user) {
              setUser(mapServerUser(parsed.data.user));
            } else {
              saveSessionToken(null);
            }
            setAuthReady(true);
          })
          .catch(() => {
            if (active) setAuthReady(true);
          });
      }
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const mapped = await syncFirebaseUser(fbUser);
        setUser(mapped);
      } else {
        setUser((prev) => (prev?.authSource === 'session' ? prev : null));
      }
      if (!saved) {
        setAuthReady(true);
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, [syncFirebaseUser, saveSessionToken]);

  const signInWithGoogle = useCallback(async () => {
    const cred = await signInWithGooglePopup();
    const mapped = await syncFirebaseUser(cred.user);
    saveSessionToken(null);
    setUser(mapped);
    return mapped;
  }, [syncFirebaseUser, saveSessionToken]);

  const mapServerUser = (raw: Record<string, unknown>): AppUser => ({
    uid: String(raw['id'] || ''),
    email: String(raw['email'] || ''),
    displayName: String(raw['displayName'] || 'Member'),
    photoUrl: String(raw['photoUrl'] || ''),
    bio: String(raw['bio'] || ''),
    role: raw['role'] === 'admin' ? 'admin' : 'user',
    isActive: raw['isActive'] !== false,
    mustChangePassword: Boolean(raw['mustChangePassword']),
    authSource: 'session',
    notifyNewsletter: raw['notifyNewsletter'] !== false,
    notifyCommentReplies: raw['notifyCommentReplies'] !== false,
  });

  const loginWithPassword = useCallback(
    async (identifier: string, password: string) => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, email: identifier, password }),
        });
        const parsed = await parseApiJson<{
          token?: string;
          user?: Record<string, unknown>;
          error?: string;
        }>(res);
        if (parsed.isHtmlFallback) {
          const fallback = await loginBrowserUser(identifier, password);
          const mapped = mapServerUser(fallback.user as unknown as Record<string, unknown>);
          saveSessionToken(fallback.token);
          setUser(mapped);
          return mapped;
        }
        if (!parsed.ok || !parsed.data?.token || !parsed.data?.user) {
          throw new Error(parsed.data?.error || parsed.errorMessage || 'Authentication failed.');
        }
        const mapped = mapServerUser(parsed.data.user);
        saveSessionToken(parsed.data.token);
        setUser(mapped);
        return mapped;
      } catch (err) {
        if (err instanceof TypeError) {
          const fallback = await loginBrowserUser(identifier, password);
          const mapped = mapServerUser(fallback.user as unknown as Record<string, unknown>);
          saveSessionToken(fallback.token);
          setUser(mapped);
          return mapped;
        }
        throw err;
      }
    },
    [saveSessionToken],
  );

  const registerWithPassword = useCallback(
    async (displayName: string, email: string, password: string) => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ displayName, email, password }),
        });
        const parsed = await parseApiJson<{
          token?: string;
          user?: Record<string, unknown>;
          error?: string;
        }>(res);
        if (parsed.isHtmlFallback) {
          const fallback = await registerBrowserUser(displayName, email, password);
          const mapped = mapServerUser(fallback.user as unknown as Record<string, unknown>);
          saveSessionToken(fallback.token);
          setUser(mapped);
          return mapped;
        }
        if (!parsed.ok || !parsed.data?.token || !parsed.data?.user) {
          throw new Error(parsed.data?.error || parsed.errorMessage || 'Registration failed.');
        }
        const mapped = mapServerUser(parsed.data.user);
        saveSessionToken(parsed.data.token);
        setUser(mapped);
        return mapped;
      } catch (err) {
        if (err instanceof TypeError) {
          const fallback = await registerBrowserUser(displayName, email, password);
          const mapped = mapServerUser(fallback.user as unknown as Record<string, unknown>);
          saveSessionToken(fallback.token);
          setUser(mapped);
          return mapped;
        }
        throw err;
      }
    },
    [saveSessionToken],
  );

  const claimInitialAdmin = useCallback(
    async (
      identifier: string,
      password: string,
      confirmPassword: string,
      displayName?: string,
    ) => {
      const res = await fetch('/api/auth/claim-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier,
          email: identifier,
          password,
          confirmPassword,
          displayName,
        }),
      });
      const parsed = await parseApiJson<{
        token?: string;
        user?: Record<string, unknown>;
        error?: string;
      }>(res);
      if (parsed.isHtmlFallback) {
        throw new Error(
          'Authentication API server is unavailable. Start the Node.js server to complete initial administrator setup.',
        );
      }
      if (!parsed.ok || !parsed.data?.token || !parsed.data?.user) {
        throw new Error(parsed.data?.error || parsed.errorMessage || 'Admin account setup failed.');
      }
      const mapped = mapServerUser(parsed.data.user);
      saveSessionToken(parsed.data.token);
      setUser(mapped);
      return mapped;
    },
    [saveSessionToken],
  );

  const getAuthHeaderToken = useCallback(async (): Promise<string | null> => {
    if (sessionToken) return sessionToken;
    if (auth.currentUser) {
      return auth.currentUser.getIdToken();
    }
    return null;
  }, [sessionToken]);

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Not authenticated.');
      if (isBrowserSessionToken(token)) {
        const updated = await updateBrowserUserPassword(token, currentPassword, newPassword);
        setUser(mapServerUser(updated as unknown as Record<string, unknown>));
        return;
      }
      try {
        const res = await fetch('/api/auth/change-password', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ currentPassword, newPassword }),
        });
        const parsed = await parseApiJson<{ user?: Record<string, unknown>; error?: string }>(res);
        if (parsed.isHtmlFallback && isBrowserSessionToken(token)) {
          const updated = await updateBrowserUserPassword(token, currentPassword, newPassword);
          setUser(mapServerUser(updated as unknown as Record<string, unknown>));
          return;
        }
        if (!parsed.ok || !parsed.data?.user) {
          throw new Error(parsed.data?.error || parsed.errorMessage || 'Failed to update password.');
        }
        setUser(mapServerUser(parsed.data.user));
      } catch (err) {
        if (err instanceof TypeError && isBrowserSessionToken(token)) {
          const updated = await updateBrowserUserPassword(token, currentPassword, newPassword);
          setUser(mapServerUser(updated as unknown as Record<string, unknown>));
          return;
        }
        throw err;
      }
    },
    [getAuthHeaderToken],
  );

  const updateProfile = useCallback(
    async (updates: {
      displayName?: string;
      bio?: string;
      photoUrl?: string;
      notifyNewsletter?: boolean;
      notifyCommentReplies?: boolean;
    }) => {
      if (!user) throw new Error('Not authenticated.');
      if (user.authSource === 'firebase') {
        await setDoc(
          doc(db, 'users', user.uid),
          {
            uid: user.uid,
            displayName: (updates.displayName ?? user.displayName).slice(0, 100),
            photoUrl: (updates.photoUrl ?? user.photoUrl).slice(0, 600),
            bio: (updates.bio ?? user.bio).slice(0, 400),
            role: user.role,
            isActive: user.isActive,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        ).catch(async () => {
          // Use strict update path when document already exists
          const snap = await getDoc(doc(db, 'users', user.uid));
          if (snap.exists()) {
            const ex = snap.data();
            await setDoc(doc(db, 'users', user.uid), {
              uid: ex['uid'],
              displayName: (updates.displayName ?? user.displayName).slice(0, 100),
              photoUrl: (updates.photoUrl ?? user.photoUrl).slice(0, 600),
              bio: (updates.bio ?? user.bio).slice(0, 400),
              role: ex['role'],
              isActive: ex['isActive'],
              createdAt: ex['createdAt'],
              updatedAt: serverTimestamp(),
            });
          }
        });
        await setDoc(doc(db, 'users', user.uid, 'private', 'info'), {
          email: user.email,
          notifyNewsletter: updates.notifyNewsletter ?? user.notifyNewsletter,
          notifyCommentReplies: updates.notifyCommentReplies ?? user.notifyCommentReplies,
          updatedAt: serverTimestamp(),
        });
        setUser({ ...user, ...updates });
        return;
      }

      const token = await getAuthHeaderToken();
      if (!token) throw new Error('Session expired.');
      if (isBrowserSessionToken(token)) {
        const updated = updateBrowserUserProfile(token, updates);
        setUser(mapServerUser(updated as unknown as Record<string, unknown>));
        return;
      }
      try {
        const res = await fetch('/api/auth/profile', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updates),
        });
        const parsed = await parseApiJson<{ user?: Record<string, unknown>; error?: string }>(res);
        if (parsed.isHtmlFallback) {
          setUser({ ...user, ...updates });
          return;
        }
        if (!parsed.ok || !parsed.data?.user) {
          throw new Error(parsed.data?.error || parsed.errorMessage || 'Failed to update profile.');
        }
        setUser(mapServerUser(parsed.data.user));
      } catch (err) {
        if (err instanceof TypeError) {
          setUser({ ...user, ...updates });
          return;
        }
        throw err;
      }
    },
    [user, getAuthHeaderToken],
  );

  const logout = useCallback(async () => {
    saveSessionToken(null);
    setUser(null);
    if (auth.currentUser) {
      await signOutFirebase();
    }
  }, [saveSessionToken]);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        sessionToken,
        signInWithGoogle,
        loginWithPassword,
        registerWithPassword,
        claimInitialAdmin,
        changePassword,
        updateProfile,
        logout,
        getAuthHeaderToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
