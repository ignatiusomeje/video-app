'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Eye, EyeOff, Lock, ShieldCheck, User } from 'lucide-react';
import { ReelLeafLogo } from '@/components/ReelLeafLogo';
import { GoogleIcon } from '@/components/GoogleIcon';
import { useAuth } from '@/components/AppProviders';

export default function UserLoginPage() {
  const router = useRouter();
  const { signInWithGoogle, user, profile, authReady } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [providerNote, setProviderNote] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setProviderNote(null);
    setIsSubmitting(true);
    const signedIn = await signInWithGoogle();
    setIsSubmitting(false);
    if (signedIn) {
      if (profile?.planStatus === 'active') {
        router.push('/dashboard');
      } else {
        router.push('/dashboard');
      }
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setProviderNote('Please enter both your username and password.');
      return;
    }
    setProviderNote(
      'This workspace uses Google Sign-In for live authentication. Click "Continue with Google" above to sign in to your ReelLeaf account, or enable Email/Password in your Firebase Console.'
    );
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 md:p-8 bg-light-surface">
      {/* Top Brand Header */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between gap-4">
        <ReelLeafLogo href="/" />
        <div className="flex items-center gap-2 shrink-0">
          {authReady && user && (
            <Link
              href="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-surface-variant text-light-primary text-xs font-semibold hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open library</span>
            </Link>
          )}
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant text-xs font-medium hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Admin portal</span>
          </Link>
        </div>
      </header>

      {/* Centered Auth Card */}
      <main className="w-full max-w-md mx-auto my-8">
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="bg-light-surface-container-lowest rounded-2xl p-6 md:p-8 shadow-sm flex flex-col gap-6"
        >
          <header className="flex flex-col gap-1.5 text-center">
            <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-semibold text-light-on-surface text-balance">
              Welcome back
            </h1>
            <p className="text-sm text-light-on-surface-variant text-pretty">
              Sign in to access your subscribed video library and offline downloads.
            </p>
          </header>

          {/* Google Auth Primary Alternative */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleGoogleSignIn}
            className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-2.5 min-h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant text-sm font-semibold hover:bg-light-surface-container-low disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <GoogleIcon />
            <span>{isSubmitting ? 'Signing in...' : 'Continue with Google'}</span>
          </button>

          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-light-outline-variant" />
            <span className="text-xs font-medium text-light-on-surface-variant whitespace-nowrap">
              or sign in with username
            </span>
            <div className="h-px flex-1 bg-light-outline-variant" />
          </div>

          <form className="flex flex-col gap-4" onSubmit={handleFormSubmit}>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-light-on-surface">Username</span>
              <div className="relative flex items-center">
                <User
                  className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (providerNote) setProviderNote(null);
                  }}
                  placeholder="mayalin"
                  autoComplete="username"
                  className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-4 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors"
                />
              </div>
            </label>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="text-sm font-semibold text-light-on-surface"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-light-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative flex items-center">
                <Lock
                  className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (providerNote) setProviderNote(null);
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-10 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-light-on-surface-variant hover:text-light-on-surface p-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {providerNote && (
              <div
                role="status"
                className="rounded-xl bg-light-surface-variant/70 p-3 text-xs leading-5 text-light-on-surface-variant"
              >
                {providerNote}
              </div>
            )}

            <button
              type="submit"
              className="w-full mt-1 inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-11 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span>Sign in</span>
            </button>
          </form>

          <footer className="text-center pt-1">
            <p className="text-sm text-light-on-surface-variant">
              New to ReelLeaf?
              <Link
                href="/create-account"
                className="font-semibold text-light-primary hover:underline ml-1"
              >
                Create account
              </Link>
            </p>
          </footer>
        </motion.article>
      </main>

      <footer className="max-w-7xl w-full mx-auto text-center">
        <p className="text-xs font-medium text-light-on-surface-variant">
          ReelLeaf Video Vault · Encrypted HD downloads
        </p>
      </footer>
    </div>
  );
}
