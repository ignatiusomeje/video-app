'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, CloudUpload, X } from 'lucide-react';
import {
  THUMBNAIL_PRESETS,
  slugifyVideoId,
  videoInputSchema,
  type VideoResolution,
} from '@/lib/types';

interface UploadVideoModalProps {
  open: boolean;
  onClose: () => void;
  onPublish: (input: {
    id: string;
    title: string;
    fileName: string;
    duration: string;
    sizeMb: number;
    resolution: VideoResolution;
    thumbnailUrl: string;
  }) => Promise<void>;
}

export function UploadVideoModal({ open, onClose, onPublish }: UploadVideoModalProps) {
  const [title, setTitle] = useState('Nordic Fjord Time-Lapse');
  const [duration, setDuration] = useState('05:12');
  const [fileName, setFileName] = useState('nordic_fjord_4k_master.mp4');
  const [sizeMb, setSizeMb] = useState(472);
  const [resolution, setResolution] = useState<VideoResolution>('4K MP4');
  const [thumbnailUrl, setThumbnailUrl] = useState(THUMBNAIL_PRESETS[0].url);
  const [uploadState, setUploadState] = useState<'uploading' | 'uploaded'>('uploading');
  const [uploadPct, setUploadPct] = useState(64);
  const [isPublishing, setIsPublishing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setErrorMsg(null);
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleClose = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setErrorMsg(null);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name.slice(0, 160));
    const mb = Math.max(1, Math.round(file.size / (1024 * 1024)) || 120);
    setSizeMb(Math.min(50000, mb));
    setUploadState('uploading');
    setUploadPct(10);
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      setUploadPct((prev) => {
        const next = Math.min(100, prev + 18);
        if (next >= 100) {
          if (timerRef.current) window.clearInterval(timerRef.current);
          setUploadState('uploaded');
        }
        return next;
      });
    }, 180);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const parsed = videoInputSchema.safeParse({
      title,
      fileName,
      duration,
      sizeMb,
      resolution,
      thumbnailUrl,
    });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message || 'Please check the video details.');
      return;
    }

    setIsPublishing(true);
    try {
      await onPublish({
        id: slugifyVideoId(parsed.data.title),
        ...parsed.data,
      });
      setTitle('');
      setDuration('03:30');
      setFileName('new_upload_4k_master.mp4');
      setSizeMb(320);
      setUploadPct(64);
      setUploadState('uploading');
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to publish video.');
    } finally {
      setIsPublishing(false);
    }
  };

  const uploadedMb = Math.round((sizeMb * uploadPct) / 100);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="upload-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={handleClose}
          className="fixed inset-0 z-40 bg-light-inverse-surface/55 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-6 overflow-y-auto"
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-modal-title"
            initial={{ opacity: 0, scale: 0.97, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-light-surface-container-lowest text-light-on-surface rounded-3xl p-6 md:p-8 shadow-xl max-w-2xl w-full flex flex-col gap-6 my-auto"
          >
            <header className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <h2
                  id="upload-modal-title"
                  className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface"
                >
                  Upload new video
                </h2>
                <p className="text-sm text-light-on-surface-variant">
                  Enter the video name, duration, and attach your MP4 or MOV master file.
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close upload popup"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container-high transition-colors shrink-0"
              >
                <X className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            </header>

            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              {/* Form Fields: Video Name + Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="sm:col-span-2 flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-light-on-surface">Video name</span>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Morning Mist in Kyoto"
                    className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-2.5 text-sm text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-light-on-surface">
                    Duration (MM:SS)
                  </span>
                  <input
                    type="text"
                    required
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="05:12"
                    className="w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant px-4 py-2.5 font-mono text-sm text-light-on-surface tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 focus:outline-none"
                  />
                </label>
              </div>

              {/* Resolution & Thumbnail Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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

                <div className="sm:col-span-2 flex flex-col gap-1.5">
                  <span className="text-sm font-semibold text-light-on-surface">
                    Preview thumbnail
                  </span>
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
              </div>

              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/*"
                onChange={handleFileChange}
                className="hidden"
              />

              {/* Upload States Switcher */}
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-light-on-surface">
                    Video file upload
                  </span>
                  <div
                    className="inline-flex items-center gap-1 bg-light-surface-container-low p-1 rounded-full"
                    role="tablist"
                    aria-label="Upload state preview"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={uploadState === 'uploading'}
                      onClick={() => {
                        setUploadState('uploading');
                        if (uploadPct >= 100) setUploadPct(64);
                      }}
                      className={`px-3.5 py-1 rounded-full text-xs font-medium transition-colors ${
                        uploadState === 'uploading'
                          ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      Uploading state
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={uploadState === 'uploaded'}
                      onClick={() => {
                        setUploadState('uploaded');
                        setUploadPct(100);
                      }}
                      className={`px-3.5 py-1 rounded-full text-xs font-medium transition-colors ${
                        uploadState === 'uploaded'
                          ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      Uploaded state
                    </button>
                  </div>
                </div>

                {uploadState === 'uploading' ? (
                  <div className="rounded-2xl border-2 border-dashed border-light-secondary bg-light-surface-container-low p-5 flex flex-col gap-3.5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="w-11 h-11 rounded-full bg-light-secondary text-light-on-secondary inline-flex items-center justify-center shrink-0">
                          <CloudUpload className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-title text-sm font-semibold text-light-on-surface truncate">
                            {fileName}
                          </span>
                          <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                            {uploadedMb} MB of {sizeMb} MB ·{' '}
                            <button
                              type="button"
                              onClick={() => fileInputRef.current?.click()}
                              className="text-light-secondary hover:underline font-medium"
                            >
                              choose file
                            </button>
                          </span>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-light-surface-container-lowest font-mono text-xs font-medium text-light-secondary tabular-nums shrink-0">
                        {uploadPct}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden">
                      <div
                        className="h-full bg-light-secondary rounded-full transition-[width] duration-200"
                        style={{ width: `${uploadPct}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="rounded-2xl border-2 border-light-primary bg-light-surface-variant/40 p-5 flex flex-col gap-3.5">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className="w-11 h-11 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-title text-sm font-semibold text-light-on-surface truncate">
                            {fileName}
                          </span>
                          <span className="font-mono text-xs text-light-primary tabular-nums">
                            {sizeMb} MB · Upload complete · Ready to publish
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-1.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant text-xs font-medium hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
                      >
                        Replace file
                      </button>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden">
                      <div className="h-full bg-light-primary rounded-full w-full" />
                    </div>
                  </div>
                )}
              </div>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-light-error">
                  {errorMsg}
                </p>
              )}

              <footer className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-light-surface-container">
                <span className="text-xs font-medium text-light-on-surface-variant">
                  Toggle tabs above to inspect both upload states
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="px-5 py-2.5 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPublishing}
                    className="px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors"
                  >
                    {isPublishing ? 'Publishing...' : 'Publish video'}
                  </button>
                </div>
              </footer>
            </form>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
