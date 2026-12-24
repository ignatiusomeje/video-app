'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft, KeyRound, Mail } from 'lucide-react';
import { ReelLeafLogo } from '@/components/ReelLeafLogo';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSent(true);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 md:p-8 bg-light-surface">
      {/* Top Brand Header */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to sign in</span>
        </Link>
        <ReelLeafLogo href="/" />
      </header>

      {/* Centered Reset Card */}
      <main className="w-full max-w-md mx-auto my-8">
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="bg-light-surface-container-lowest rounded-2xl p-6 md:p-8 shadow-sm flex flex-col gap-6 text-center"
        >
          <div className="w-14 h-14 mx-auto rounded-full bg-light-surface-variant text-light-primary inline-flex items-center justify-center">
            <KeyRound className="w-7 h-7" aria-hidden="true" />
          </div>

          <header className="flex flex-col gap-1.5">
            <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-semibold text-light-on-surface text-balance">
              Reset your password
            </h1>
            <p className="text-sm text-light-on-surface-variant text-pretty">
              Enter your account email and we will send a 6-digit recovery code.
            </p>
          </header>

          <form className="flex flex-col gap-4 text-left" onSubmit={handleSubmit}>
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
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (sent) setSent(false);
                  }}
                  placeholder="maya@reelleaf.io"
                  className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant pl-10 pr-4 py-2.5 text-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                />
              </div>
            </label>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-11 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span>Send recovery code</span>
            </button>

            {sent && (
              <div
                role="status"
                className="rounded-xl bg-light-surface-variant p-3 text-center"
              >
                <p className="text-xs font-semibold text-light-primary">
                  Recovery code sent! Check your inbox.
                </p>
              </div>
            )}
          </form>
        </motion.article>
      </main>

      <footer className="max-w-7xl w-full mx-auto text-center">
        <p className="text-xs font-medium text-light-on-surface-variant">
          ReelLeaf Account Security
        </p>
      </footer>
    </div>
  );
}
