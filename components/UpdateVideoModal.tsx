'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import {
  THUMBNAIL_PRESETS,
  videoInputSchema,
  type VideoItem,
  type VideoResolution,
} from '@/lib/types';

interface UpdateVideoModalProps {
  video: VideoItem | null;
  onClose: () => void;
  onSave: (
    id: string,
    patch: {
      title: string;
      duration: string;
      resolution: VideoResolution;
      thumbnailUrl: string;
      fileName: string;
      sizeMb: number;
    }
  ) => Promise<void>;
}

function UpdateVideoForm({
  video,
  onClose,
  onSave,
}: {
  video: VideoItem;
  onClose: () => void;
  onSave: UpdateVideoModalProps['onSave'];
}) {
  const [title, setTitle] = useState(video.title);
  const [duration, setDuration] = useState(video.duration);
  const [resolution, setResolution] = useState<VideoResolution>(video.resolution);
  const [thumbnailUrl, setThumbnailUrl] = useState(video.thumbnailUrl);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = videoInputSchema.safeParse({
      title,
      fileName: video.fileName,
      duration,
      sizeMb: video.sizeMb,
      resolution,
      thumbnailUrl,
    });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Please check your entries.');
      return;
    }

    setIsSaving(true);
    try {
      await onSave(video.id, parsed.data);
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <motion.section
      role="dialog"
      aria-modal="true"
      aria-labelledby="update-modal-title"
      initial={{ opacity: 0, scale: 0.97, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: 10 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      onClick={(e) => e.stopPropagation()}
      className="bg-light-surface-container-lowest text-light-on-surface rounded-3xl p-6 md:p-8 shadow-xl max-w-lg w-full flex flex-col gap-5 my-auto"
    >
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2
            id="update-modal-title"
            className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface"
          >
            Update video details
          </h2>
          <p className="text-sm text-light-on-surface-variant">
            Edit the title, duration, or preview frame.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close update modal"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container-high transition-colors shrink-0"
        >
          <X className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </header>

      <div className="flex items-center gap-3.5 bg-light-surface-container-low rounded-2xl p-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={thumbnailUrl}
          alt={`${video.title} thumbnail`}
          referrerPolicy="no-referrer"
          className="w-24 aspect-video rounded-xl object-cover shrink-0"
        />
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="font-title text-sm font-semibold text-light-on-surface truncate">
            {video.fileName}
          </span>
          <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
            {video.sizeMb} MB · Uploaded {video.uploadedLabel}
          </span>
        </div>
      </div>

      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-light-on-surface">Video name</span>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-light-on-surface">
              Duration (MM:SS)
            </span>
            <input
              type="text"
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-2.5 font-mono text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-light-on-surface">Format</span>
            <select
              value={resolution}
              onChange={(e) => setResolution(e.target.value as VideoResolution)}
              className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
            >
              <option value="4K MP4">4K MP4</option>
              <option value="1080p MP4">1080p MP4</option>
              <option value="4K MOV">4K MOV</option>
            </select>
          </label>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-light-on-surface">Thumbnail frame</span>
          <div className="grid grid-cols-4 gap-2">
            {THUMBNAIL_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => setThumbnailUrl(preset.url)}
                aria-label={`Select ${preset.label} thumbnail`}
                className={`aspect-video rounded-lg overflow-hidden border-2 transition-colors ${
                  thumbnailUrl === preset.url
                    ? 'border-light-primary'
                    : 'border-transparent hover:border-light-outline-variant'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preset.url}
                  alt={preset.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <p role="alert" className="text-xs font-medium text-light-error">
            {errorMsg}
          </p>
        )}

        <footer className="flex items-center justify-end gap-2 pt-3 border-t border-light-surface-container">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors"
          >
            {isSaving ? 'Saving...' : 'Save changes'}
          </button>
        </footer>
      </form>
    </motion.section>
  );
}

export function UpdateVideoModal({ video, onClose, onSave }: UpdateVideoModalProps) {
  return (
    <AnimatePresence>
      {video && (
        <motion.div
          key="update-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-light-inverse-surface/55 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-6 overflow-y-auto"
        >
          <UpdateVideoForm key={video.id} video={video} onClose={onClose} onSave={onSave} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
