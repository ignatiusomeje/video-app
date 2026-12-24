'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { ArrowLeft, MailCheck } from 'lucide-react';
import { useAuth } from '@/components/AppProviders';

export default function VerifyOtpPage() {
  const router = useRouter();
  const { pendingSignup, setPendingSignup, showToast } = useAuth();
  const [digits, setDigits] = useState<string[]>(['4', '8', '2', '', '', '']);
  const [secondsLeft, setSecondsLeft] = useState(42);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const targetEmail = pendingSignup?.email || 'maya@reelleaf.io';

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const handleChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, '').slice(-1);
    setErrorMsg(null);
    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });
    if (cleaned && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      next[i] = pasted[i];
    }
    setDigits(next);
    setErrorMsg(null);
    inputsRef.current[Math.min(5, pasted.length)]?.focus();
  };

  const handleResend = () => {
    if (secondsLeft > 0) return;
    setSecondsLeft(42);
    showToast(`New verification code sent to ${targetEmail}`);
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join('');
    if (code.length < 6) {
      setErrorMsg('Please enter all 6 digits of your verification code.');
      return;
    }
    if (pendingSignup) {
      setPendingSignup({ ...pendingSignup, verified: true });
    }
    showToast('Email verified. Choose your subscription pass.');
    router.push('/subscribe');
  };

  const formattedTime = `00:${String(secondsLeft).padStart(2, '0')}`;

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 md:p-8 bg-light-surface">
      {/* Top Brand Header */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between gap-4">
        <Link
          href="/create-account"
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back</span>
        </Link>
        <span className="px-4 py-1.5 rounded-full bg-light-surface-container-low text-xs font-medium text-light-on-surface-variant whitespace-nowrap shrink-0">
          Step 2 of 3 · Verify email
        </span>
      </header>

      {/* Centered OTP Card */}
      <main className="w-full max-w-md mx-auto my-8">
        <motion.article
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="bg-light-surface-container-lowest rounded-2xl p-6 md:p-8 shadow-sm flex flex-col gap-6 text-center"
        >
          <div className="w-14 h-14 mx-auto rounded-full bg-light-surface-variant text-light-primary inline-flex items-center justify-center">
            <MailCheck className="w-7 h-7" aria-hidden="true" />
          </div>

          <header className="flex flex-col gap-1.5">
            <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-semibold text-light-on-surface text-balance">
              Check your inbox
            </h1>
            <p className="text-sm text-light-on-surface-variant text-pretty">
              We sent a 6-digit verification code to{' '}
              <span className="font-semibold text-light-on-surface">{targetEmail}</span>.
            </p>
          </header>

          <form className="flex flex-col gap-5" onSubmit={handleVerify}>
            <div
              className="flex items-center justify-center gap-2"
              role="group"
              aria-label="6-digit verification code"
            >
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputsRef.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  placeholder="•"
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  onPaste={handlePaste}
                  aria-label={`Digit ${idx + 1}`}
                  className={`w-12 h-14 text-center rounded-xl font-mono text-[22px] font-semibold text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none tabular-nums transition-colors ${
                    digit
                      ? 'bg-light-surface-container-low border border-light-primary focus:bg-light-surface-container-lowest'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant'
                  }`}
                />
              ))}
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-light-error">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-11 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2"
            >
              <span>Verify email &amp; continue</span>
            </button>
          </form>

          <footer className="flex flex-col gap-3 pt-1">
            <p className="text-sm text-light-on-surface-variant tabular-nums">
              Didn&apos;t receive the code?{' '}
              <button
                type="button"
                onClick={handleResend}
                disabled={secondsLeft > 0}
                className="font-semibold text-light-primary hover:underline disabled:opacity-75 disabled:no-underline ml-1"
              >
                {secondsLeft > 0 ? `Resend in ${formattedTime}` : 'Resend code'}
              </button>
            </p>
            <div className="rounded-xl bg-light-surface-container-low p-3">
              <p className="text-xs font-medium text-light-on-surface-variant">
                Signed up with Google? You skip this step automatically.
              </p>
            </div>
          </footer>
        </motion.article>
      </main>

      <footer className="max-w-7xl w-full mx-auto text-center">
        <p className="text-xs font-medium text-light-on-surface-variant">
          Next step: choose a subscription plan to unlock downloads
        </p>
      </footer>
    </div>
  );
}
