'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BadgeCheck, HardDrive, Laptop, X } from 'lucide-react';
import { formatStorageSize } from '@/lib/videos';

interface StudioPassModalProps {
  open: boolean;
  onClose: () => void;
  userEmail: string;
  downloadedCount: number;
  totalCatalogCount: number;
  downloadedMB: number;
  totalCatalogMB: number;
}

export default function StudioPassModal({
  open,
  onClose,
  userEmail,
  downloadedCount,
  totalCatalogCount,
  downloadedMB,
  totalCatalogMB,
}: StudioPassModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const storageQuotaMB = 5000;
  const usedPct = Math.min(100, Math.round((downloadedMB / storageQuotaMB) * 100));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="pass-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D3130]/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="studio-pass-title"
        >
          <motion.div
            key="pass-dialog"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-[#FFFFFF] text-[#181C1B] p-6 shadow-2xl flex flex-col gap-5"
          >
            <header className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-[#DAE6D7] text-[#00652C] inline-flex items-center justify-center shrink-0">
                  <BadgeCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2
                    id="studio-pass-title"
                    className="font-headline text-[22px] leading-[28px] font-semibold text-[#181C1B]"
                  >
                    Annual Studio Pass
                  </h2>
                  <p className="text-xs text-[#3F493F]">{userEmail}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close membership details"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F1F4F2] text-[#181C1B] hover:bg-[#E6E9E7] transition-colors shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </header>

            <div className="bg-[#F1F4F2] rounded-2xl p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs font-medium text-[#3F493F]">
                <span className="inline-flex items-center gap-1.5">
                  <HardDrive className="w-4 h-4 text-[#00652C]" aria-hidden="true" />
                  <span>Local device storage</span>
                </span>
                <span className="font-mono text-[#00652C] tabular-nums">
                  {formatStorageSize(downloadedMB)} / {formatStorageSize(storageQuotaMB)}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#E0E3E1] overflow-hidden">
                <div
                  className="h-full bg-[#00652C] rounded-full transition-[width] duration-200"
                  style={{ width: `${Math.max(usedPct, downloadedMB > 0 ? 4 : 0)}%` }}
                />
              </div>
              <p className="text-xs text-[#3F493F] tabular-nums">
                {downloadedCount} of {totalCatalogCount} films saved offline (
                {formatStorageSize(totalCatalogMB)} full catalog)
              </p>
            </div>

            <dl className="divide-y divide-[#EBEFED] text-sm">
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[#3F493F]">Playback quality</dt>
                <dd className="font-mono text-xs font-medium text-[#181C1B]">
                  4K MP4 · Unlimited
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[#3F493F] inline-flex items-center gap-1.5">
                  <Laptop className="w-4 h-4 text-[#6F7A6E]" aria-hidden="true" />
                  <span>Offline devices</span>
                </dt>
                <dd className="font-mono text-xs font-medium text-[#181C1B] tabular-nums">
                  1 of 3 active
                </dd>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <dt className="text-[#3F493F]">Renewal date</dt>
                <dd className="font-mono text-xs font-medium text-[#181C1B] tabular-nums">
                  Nov 14, 2027
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onClose}
              className="w-full px-4 py-2.5 rounded-full bg-[#00652C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#15803D] transition-colors"
            >
              Done
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
