'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatSecondsToTime, type VideoItem } from '@/lib/types';

interface VideoPlayerModalProps {
  video: VideoItem | null;
  mode: 'subscriber' | 'admin';
  onClose: () => void;
}

const SPEEDS = [1, 1.25, 1.5, 2] as const;

function VideoPlayerDialog({
  video,
  mode,
  onClose,
}: {
  video: VideoItem;
  mode: 'subscriber' | 'admin';
  onClose: () => void;
}) {
  const totalSec = video.durationSec;
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(
    mode === 'admin' ? Math.min(84, Math.floor(video.durationSec * 0.33)) : 0
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const speed = SPEEDS[speedIndex];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setElapsedSec((prev) => (prev + speed >= totalSec ? 0 : prev + speed));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, speed, totalSec]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setElapsedSec(ratio * totalSec);
  };

  const handleToggleFullscreen = async () => {
    if (!viewportRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await viewportRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // fullscreen unsupported in sandboxed iframe
    }
  };

  const progressPct = totalSec > 0 ? Math.min(100, Math.round((elapsedSec / totalSec) * 100)) : 0;

  return (
    <motion.section
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-modal-title"
      initial={{ opacity: 0, scale: 0.97, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: 8 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      onClick={(e) => e.stopPropagation()}
      className="bg-light-surface-container-lowest text-light-on-surface rounded-3xl p-6 md:p-8 shadow-xl max-w-3xl w-full flex flex-col gap-4 my-auto"
    >
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2
              id="player-modal-title"
              className="font-headline text-[22px] leading-[28px] font-semibold text-light-on-surface truncate"
            >
              {video.title}
            </h2>
            {mode === 'admin' && (
              <span className="px-2.5 py-0.5 rounded-full bg-light-surface-variant text-light-primary text-xs font-medium whitespace-nowrap shrink-0">
                Master File
              </span>
            )}
          </div>
          <p className="font-mono text-xs text-light-on-surface-variant tabular-nums">
            {video.duration} · {video.sizeMb} MB · {video.resolution} ·{' '}
            {mode === 'admin' ? `Uploaded ${video.uploadedLabel}` : 'HD Stream Preview'}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video player"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface-variant hover:bg-light-surface-container-high transition-colors shrink-0"
        >
          <X className="w-[18px] h-[18px]" aria-hidden="true" />
        </button>
      </header>

      <div
        ref={viewportRef}
        className="aspect-video rounded-2xl bg-light-inverse-surface relative overflow-hidden flex items-center justify-center"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={video.thumbnailUrl}
          alt={`${video.title} playback frame`}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover transition-transform duration-[1400ms] ease-out ${
            isPlaying ? 'scale-[1.03]' : 'scale-100'
          }`}
        />

        {!isPlaying && (
          <button
            type="button"
            onClick={() => setIsPlaying(true)}
            aria-label="Play video"
            className="absolute w-16 h-16 rounded-full bg-light-primary text-light-on-primary inline-flex items-center justify-center shadow-lg hover:bg-light-primary-container transition-colors"
          >
            <Play className="w-7 h-7 fill-current ml-0.5" aria-hidden="true" />
          </button>
        )}

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-light-inverse-surface/95 via-light-inverse-surface/75 to-transparent px-4 pt-8 pb-3 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-light-inverse-on-surface tabular-nums w-10">
              {formatSecondsToTime(elapsedSec)}
            </span>
            <div
              role="slider"
              aria-label="Video timeline"
              aria-valuemin={0}
              aria-valuemax={totalSec}
              aria-valuenow={Math.floor(elapsedSec)}
              tabIndex={0}
              onClick={handleSeek}
              className="flex-1 h-2 rounded-full bg-light-surface-container-highest/35 cursor-pointer overflow-hidden"
            >
              <div
                className="h-full bg-light-inverse-primary rounded-full transition-[width] duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="font-mono text-xs text-light-inverse-on-surface tabular-nums w-10 text-right">
              {video.duration}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={isPlaying ? 'Pause video' : 'Play video'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-inverse-surface/60 text-light-inverse-on-surface hover:bg-light-surface-container-high/25 transition-colors"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <span className="text-xs font-medium text-light-inverse-on-surface">
                {isPlaying ? 'Playing' : 'Paused'}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSpeedIndex((prev) => (prev + 1) % SPEEDS.length)}
                className="px-2.5 py-1 rounded-full bg-light-surface-container-highest/25 font-mono text-xs text-light-inverse-on-surface hover:bg-light-surface-container-highest/40 transition-colors tabular-nums"
              >
                {speed.toFixed(speed === 1 || speed === 2 ? 1 : 2)}x
              </button>
              <button
                type="button"
                onClick={handleToggleFullscreen}
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-inverse-surface/60 text-light-inverse-on-surface hover:bg-light-surface-container-high/25 transition-colors"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <span className="text-sm text-light-on-surface-variant">
          {mode === 'admin'
            ? 'Visible to active subscribers for HD download'
            : 'Included with your ReelLeaf subscription pass'}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="px-5 py-2 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high transition-colors"
        >
          {mode === 'admin' ? 'Back to catalog' : 'Close preview'}
        </button>
      </footer>
    </motion.section>
  );
}

export function VideoPlayerModal({ video, mode, onClose }: VideoPlayerModalProps) {
  return (
    <AnimatePresence>
      {video && (
        <motion.div
          key="player-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-40 bg-light-inverse-surface/60 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-6 overflow-y-auto"
        >
          <VideoPlayerDialog key={`${video.id}-${mode}`} video={video} mode={mode} onClose={onClose} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
