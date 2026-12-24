'use client';

import { FormEvent, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Film } from 'lucide-react';

interface SignInViewProps {
  defaultEmail: string;
  onSignIn: (email: string) => void;
}

export default function SignInView({ defaultEmail, onSignIn }: SignInViewProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setError('Enter a valid email address to continue.');
      return;
    }
    setError('');
    onSignIn(trimmed);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF8] flex flex-col items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
        className="w-full max-w-md bg-[#FFFFFF] rounded-3xl p-8 shadow-[0_2px_12px_rgba(24,28,27,0.06)] flex flex-col gap-6"
      >
        <div className="flex flex-col gap-4">
          <div className="inline-flex items-center gap-2.5 text-[#181C1B]">
            <span className="w-9 h-9 rounded-full bg-[#00652C] text-[#FFFFFF] inline-flex items-center justify-center">
              <Film className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-headline text-[22px] leading-[28px] font-semibold">
              ReelLeaf
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] leading-[34px] font-semibold text-[#181C1B]">
              Sign in to your library
            </h1>
            <p className="text-sm text-[#3F493F]">
              Access your Annual Studio Pass catalog and saved offline videos.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="reelleaf-email"
              className="text-sm font-semibold text-[#181C1B]"
            >
              Email address
            </label>
            <input
              id="reelleaf-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              placeholder="studio@reelleaf.org"
              autoComplete="email"
              className="w-full rounded-xl bg-[#F1F4F2] border border-transparent focus:border-[#00652C] focus:bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#181C1B] placeholder:text-[#6F7A6E] outline-none transition-colors"
            />
            {error && (
              <p className="text-xs font-medium text-[#BA1A1A]" role="alert">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#00652C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#15803D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C] focus-visible:ring-offset-2"
          >
            <span>Open video library</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        <p className="text-xs text-[#6F7A6E] text-center">
          Your download progress is preserved on this device.
        </p>
      </motion.div>
    </div>
  );
}
