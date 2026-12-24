'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2 } from 'lucide-react';
import type { VideoItem } from '@/lib/types';

interface DeleteVideoModalProps {
  video: VideoItem | null;
  onClose: () => void;
  onConfirm: (id: string) => Promise<void>;
}

export function DeleteVideoModal({ video, onClose, onConfirm }: DeleteVideoModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!video) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [video, onClose]);

  const handleConfirm = async () => {
    if (!video) return;
    setIsDeleting(true);
    try {
      await onConfirm(video.id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          key="delete-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-light-inverse-surface/55 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-6 overflow-y-auto"
        >
          <motion.section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-light-surface-container-lowest text-light-on-surface rounded-3xl p-6 md:p-8 shadow-xl max-w-md w-full flex flex-col gap-4 my-auto"
          >
            <div className="w-12 h-12 rounded-full bg-light-error-container text-light-on-error-container inline-flex items-center justify-center">
              <Trash2 className="w-5 h-5" aria-hidden="true" />
            </div>

            <header className="flex flex-col gap-1.5">
              <h2
                id="delete-modal-title"
                className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface text-balance"
              >
                Delete &ldquo;{video.title}&rdquo;?
              </h2>
              <p className="text-sm text-light-on-surface-variant text-pretty">
                This permanently removes the video from the admin catalog. Subscribers will no
                longer be able to stream or download it.
              </p>
            </header>

            <footer className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirm()}
                className="px-5 py-2.5 rounded-full bg-light-error text-light-on-error text-sm font-semibold hover:bg-light-error/90 disabled:opacity-60 transition-colors"
              >
                {isDeleting ? 'Deleting...' : 'Delete video'}
              </button>
            </footer>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
