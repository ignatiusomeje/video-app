'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { auth, googleProvider } from '@/lib/firebase';
import {
  checkIsAdmin,
  ensureUserProfile,
  getUserProfile,
  updateUserPlan,
} from '@/lib/firestoreService';
import type { SubscriptionPlan, UserProfile } from '@/lib/types';
import { ErrorBoundary } from './ErrorBoundary';

export interface PendingSignupData {
  fullName: string;
  phone: string;
  email: string;
  verified?: boolean;
}

interface ToastState {
  id: number;
  message: string;
  variant: 'success' | 'error';
}

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  pendingSignup: PendingSignupData | null;
  setPendingSignup: (data: PendingSignupData | null) => void;
  signInWithGoogle: (planOverride?: SubscriptionPlan) => Promise<User | null>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  selectSubscriptionPlan: (plan: SubscriptionPlan) => Promise<void>;
  showToast: (message: string, variant?: 'success' | 'error') => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PENDING_SIGNUP_KEY = 'reelleaf_pending_signup';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [pendingSignup, setPendingSignupState] = useState<PendingSignupData | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, variant: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, message, variant });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => (prev?.id === toast.id ? null : prev));
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    try {
      const raw = window.sessionStorage.getItem(PENDING_SIGNUP_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as PendingSignupData;
        queueMicrotask(() => {
          if (!cancelled) setPendingSignupState(parsed);
        });
      }
    } catch {
      // ignore storage errors
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const setPendingSignup = useCallback((data: PendingSignupData | null) => {
    setPendingSignupState(data);
    if (typeof window !== 'undefined') {
      try {
        if (data) {
          window.sessionStorage.setItem(PENDING_SIGNUP_KEY, JSON.stringify(data));
        } else {
          window.sessionStorage.removeItem(PENDING_SIGNUP_KEY);
        }
      } catch {
        // ignore storage errors
      }
    }
  }, []);

  const loadUserMeta = useCallback(async (firebaseUser: User | null) => {
    if (!firebaseUser) {
      setProfile(null);
      setIsAdmin(false);
      return;
    }
    try {
      const [adminFlag, existingProfile] = await Promise.all([
        checkIsAdmin(firebaseUser),
        getUserProfile(firebaseUser.uid),
      ]);
      setIsAdmin(adminFlag);
      if (existingProfile) {
        setProfile(existingProfile);
      } else {
        const created = await ensureUserProfile(firebaseUser);
        setProfile(created);
      }
    } catch (err) {
      console.error('Failed to load user profile:', err);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      await loadUserMeta(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadUserMeta]);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    await loadUserMeta(user);
  }, [user, loadUserMeta]);

  const signInWithGoogle = useCallback(
    async (planOverride?: SubscriptionPlan): Promise<User | null> => {
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        const signedInUser = cred.user;
        const createdProfile = await ensureUserProfile(signedInUser, {
          displayName: pendingSignup?.fullName || undefined,
          phone: pendingSignup?.phone || undefined,
          plan: planOverride,
        });
        if (planOverride && createdProfile.plan !== planOverride) {
          await updateUserPlan(signedInUser.uid, planOverride);
          createdProfile.plan = planOverride;
          createdProfile.planStatus = planOverride === 'none' ? 'inactive' : 'active';
        }
        const adminFlag = await checkIsAdmin(signedInUser);
        setUser(signedInUser);
        setProfile(createdProfile);
        setIsAdmin(adminFlag);
        showToast(`Signed in as ${signedInUser.displayName || signedInUser.email}`);
        return signedInUser;
      } catch (err) {
        const code = (err as { code?: string })?.code;
        if (code === 'auth/popup-closed-by-user') {
          return null;
        }
        showToast('Sign-in was canceled or blocked. Please try again.', 'error');
        return null;
      }
    },
    [pendingSignup, showToast]
  );

  const selectSubscriptionPlan = useCallback(
    async (plan: SubscriptionPlan) => {
      if (!user) return;
      await updateUserPlan(user.uid, plan);
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              plan,
              planStatus: plan === 'none' ? 'inactive' : 'active',
            }
          : prev
      );
      showToast(
        plan === 'annual' ? 'Annual Studio Pass activated' : 'Monthly Pass activated'
      );
    },
    [user, showToast]
  );

  const signOutUser = useCallback(async () => {
    try {
      await signOut(auth);
      setUser(null);
      setProfile(null);
      setIsAdmin(false);
      showToast('Signed out of ReelLeaf');
    } catch {
      showToast('Could not sign out. Please try again.', 'error');
    }
  }, [showToast]);

  return (
    <ErrorBoundary>
      <AuthContext.Provider
        value={{
          user,
          profile,
          authReady,
          isAdmin,
          pendingSignup,
          setPendingSignup,
          signInWithGoogle,
          signOutUser,
          refreshProfile,
          selectSubscriptionPlan,
          showToast,
        }}
      >
        {children}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed bottom-6 right-6 z-50 inline-flex items-center gap-2.5 px-4 py-3 rounded-full shadow-lg text-sm font-medium transition-all ${
              toast.variant === 'error'
                ? 'bg-light-error text-light-on-error'
                : 'bg-light-inverse-surface text-light-inverse-on-surface'
            }`}
          >
            {toast.variant === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-light-inverse-primary" aria-hidden="true" />
            )}
            <span>{toast.message}</span>
          </div>
        )}
      </AuthContext.Provider>
    </ErrorBoundary>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AppProviders');
  }
  return ctx;
}
