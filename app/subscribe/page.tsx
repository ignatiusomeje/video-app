'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { ReelLeafLogo } from '@/components/ReelLeafLogo';
import { useAuth } from '@/components/AppProviders';
import type { SubscriptionPlan } from '@/lib/types';

export default function SubscribePlanPage() {
  const router = useRouter();
  const { user, signInWithGoogle, selectSubscriptionPlan } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubscribe = async () => {
    setIsSaving(true);
    try {
      const plan: SubscriptionPlan = selectedPlan;
      if (user) {
        await selectSubscriptionPlan(plan);
        router.push('/dashboard');
      } else {
        const signedIn = await signInWithGoogle(plan);
        if (signedIn) {
          router.push('/dashboard');
        }
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between p-6 md:p-8 bg-light-surface">
      {/* Top Header */}
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between gap-4">
        <ReelLeafLogo href="/" />
        <span className="px-4 py-1.5 rounded-full bg-light-surface-variant text-xs font-medium text-light-primary inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          <span>Account verified</span>
        </span>
      </header>

      {/* Main Subscription Selection */}
      <main className="max-w-4xl w-full mx-auto my-8 flex flex-col gap-8">
        <section className="text-center flex flex-col gap-2 max-w-xl mx-auto">
          <h1 className="font-display text-[30px] leading-[36px] md:text-[40px] md:leading-[46px] tracking-[-0.5px] font-semibold text-light-on-surface text-balance">
            Choose your video pass
          </h1>
          <p className="text-base text-light-on-surface-variant text-pretty">
            Subscribe to unlock instant 4K downloads and offline playback across the entire
            ReelLeaf catalog.
          </p>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {/* Monthly Plan */}
          <motion.article
            whileTap={{ scale: 0.99 }}
            role="button"
            tabIndex={0}
            aria-pressed={selectedPlan === 'monthly'}
            onClick={() => setSelectedPlan('monthly')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedPlan('monthly');
              }
            }}
            className={`bg-light-surface-container-lowest rounded-2xl p-6 border-2 flex flex-col justify-between gap-6 cursor-pointer hover:bg-light-surface-container-low transition-colors h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              selectedPlan === 'monthly'
                ? 'border-light-primary shadow-sm'
                : 'border-light-outline-variant'
            }`}
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-lg font-semibold text-light-on-surface">
                  Monthly Pass
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-light-surface-container-low text-xs font-medium text-light-on-surface-variant whitespace-nowrap shrink-0">
                  Flexible
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span
                  className={`font-display text-[28px] leading-[34px] font-semibold tabular-nums ${
                    selectedPlan === 'monthly' ? 'text-light-primary' : 'text-light-on-surface'
                  }`}
                >
                  $12
                </span>
                <span className="text-sm text-light-on-surface-variant">/ month</span>
              </div>
              <ul className="flex flex-col gap-2.5">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <span className="text-sm text-light-on-surface">
                    Unlimited HD &amp; 4K video downloads
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <span className="text-sm text-light-on-surface">
                    Built-in browser video player
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <span className="text-sm text-light-on-surface">
                    Cancel anytime with one click
                  </span>
                </li>
              </ul>
            </div>
            <div className="pt-3 border-t border-light-surface-container">
              <span
                className={`text-sm font-semibold ${
                  selectedPlan === 'monthly'
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                {selectedPlan === 'monthly'
                  ? 'Selected · Billed monthly'
                  : 'Click to select Monthly Pass'}
              </span>
            </div>
          </motion.article>

          {/* Annual Studio Plan */}
          <motion.article
            whileTap={{ scale: 0.99 }}
            role="button"
            tabIndex={0}
            aria-pressed={selectedPlan === 'annual'}
            onClick={() => setSelectedPlan('annual')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedPlan('annual');
              }
            }}
            className={`bg-light-surface-container-lowest rounded-2xl p-6 border-2 flex flex-col justify-between gap-6 cursor-pointer hover:bg-light-surface-container-low transition-colors h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
              selectedPlan === 'annual'
                ? 'border-light-primary shadow-sm'
                : 'border-light-outline-variant'
            }`}
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-lg font-semibold text-light-on-surface">
                  Annual Studio Pass
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-light-secondary text-light-on-secondary text-xs font-medium whitespace-nowrap shrink-0">
                  Save 31%
                </span>
              </div>
              <div className="flex items-baseline gap-1">
                <span
                  className={`font-display text-[28px] leading-[34px] font-semibold tabular-nums ${
                    selectedPlan === 'annual' ? 'text-light-primary' : 'text-light-on-surface'
                  }`}
                >
                  $99
                </span>
                <span className="text-sm text-light-on-surface-variant">/ year</span>
              </div>
              <ul className="flex flex-col gap-2.5">
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <span className="text-sm text-light-on-surface">Everything in Monthly Pass</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <span className="text-sm text-light-on-surface">
                    Priority high-speed batch downloads
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  <span className="text-sm text-light-on-surface">
                    Early access to new weekly uploads
                  </span>
                </li>
              </ul>
            </div>
            <div className="pt-3 border-t border-light-surface-container">
              <span
                className={`text-sm font-semibold ${
                  selectedPlan === 'annual'
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                {selectedPlan === 'annual'
                  ? 'Selected · Best value'
                  : 'Click to select Annual Studio Pass'}
              </span>
            </div>
          </motion.article>
        </div>

        {/* Subscribe Action Bar */}
        <div className="bg-light-surface-container-lowest rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col gap-1 text-center sm:text-left">
            <span className="font-title text-base font-semibold text-light-on-surface tabular-nums">
              {selectedPlan === 'annual'
                ? 'Annual Studio Pass — $99.00 billed yearly'
                : 'Monthly Pass — $12.00 billed monthly'}
            </span>
            <span className="text-xs font-medium text-light-on-surface-variant">
              Instant access to all downloadable videos right after checkout
            </span>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSubscribe}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 min-h-12 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <span>{isSaving ? 'Activating pass...' : 'Subscribe & go to dashboard'}</span>
          </button>
        </div>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-center">
        <p className="text-xs font-medium text-light-on-surface-variant">
          Secure checkout · 14-day money-back guarantee
        </p>
      </footer>
    </div>
  );
}
