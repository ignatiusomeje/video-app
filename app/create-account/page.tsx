'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { Lock, Mail, Phone, User } from 'lucide-react';
import { ReelLeafLogo } from '@/components/ReelLeafLogo';
import { GoogleIcon } from '@/components/GoogleIcon';
import { useAuth } from '@/components/AppProviders';

export default function CreateAccountPage() {
  const router = useRouter();
  const { signInWithGoogle, setPendingSignup } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const handleGoogleSignUp = async () => {
    setErrorMsg(null);
    setIsGoogleLoading(true);
    const user = await signInWithGoogle();
    setIsGoogleLoading(false);
    if (user) {
      router.push('/subscribe');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters.');
      return;
    }

    setPendingSignup({
      fullName: fullName.trim().slice(0, 100),
      phone: phone.trim().slice(0, 32),
      email: email.trim().slice(0, 150),
      verified: false,
    });
    router.push('/verify-otp');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 md:p-8 bg-light-surface">
      {/* Top Brand Header */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between gap-4">
        <ReelLeafLogo href="/" />
        <span className="px-4 py-1.5 rounded-full bg-light-surface-container-low text-xs font-medium text-light-on-surface-variant whitespace-nowrap shrink-0">
          Step 1 of 3 · Account
        </span>
      </header>

      {/* Centered Sign Up Card */}
      <main className="w-full max-w-md mx-auto my-6">
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="bg-light-surface-container-lowest rounded-2xl p-6 md:p-8 shadow-sm flex flex-col gap-5"
        >
          <header className="flex flex-col gap-1.5 text-center">
            <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-semibold text-light-on-surface text-balance">
              Create your account
            </h1>
            <p className="text-sm text-light-on-surface-variant text-pretty">
              Join ReelLeaf to unlock high-definition video downloads.
            </p>
          </header>

          {/* Google Auth (skips OTP verification) */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              disabled={isGoogleLoading}
              onClick={handleGoogleSignUp}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-2.5 min-h-11 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant text-sm font-semibold hover:bg-light-surface-container-low disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <GoogleIcon />
              <span>{isGoogleLoading ? 'Connecting...' : 'Continue with Google'}</span>
            </button>
            <p className="text-xs font-medium text-light-primary text-center">
              Google sign-up skips email OTP and goes straight to subscription
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-light-outline-variant" />
            <span className="text-xs font-medium text-light-on-surface-variant whitespace-nowrap">
              or register with email
            </span>
            <div className="h-px flex-1 bg-light-outline-variant" />
          </div>

          <form className="flex flex-col gap-3.5" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-light-on-surface">Full name</span>
              <div className="relative flex items-center">
                <User
                  className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Maya Lin"
                  autoComplete="name"
                  className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-4 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-light-on-surface">Phone number</span>
              <div className="relative flex items-center">
                <Phone
                  className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="tel"
                  required
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (415) 555-0194"
                  autoComplete="tel"
                  className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-4 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-light-on-surface">Email address</span>
              <div className="relative flex items-center">
                <Mail
                  className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="email"
                  required
                  inputMode="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="maya@reelleaf.io"
                  autoComplete="email"
                  className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-4 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-light-on-surface">Password</span>
              <div className="relative flex items-center">
                <Lock
                  className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-4 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </div>
            </label>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-light-error">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full mt-1 inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-11 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span>Create account</span>
            </button>
          </form>

          <footer className="text-center pt-1">
            <p className="text-sm text-light-on-surface-variant">
              Already have an account?
              <Link href="/" className="font-semibold text-light-primary hover:underline ml-1">
                Sign in
              </Link>
            </p>
          </footer>
        </motion.article>
      </main>

      <footer className="max-w-7xl w-full mx-auto text-center">
        <p className="text-xs font-medium text-light-on-surface-variant">
          Email sign-ups verify via a 6-digit OTP before subscribing
        </p>
      </footer>
    </div>
  );
}
