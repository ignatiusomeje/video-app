'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Download,
  Film,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { formatTime, VideoDownloadState, VideoItem } from '@/lib/videos';

interface VideoPlayerModalProps {
  video: VideoItem | null;
  downloadState: VideoDownloadState | null;
  onClose: () => void;
  onStartDownload: (id: number) => void;
  onPauseDownload: (id: number) => void;
  onResumeDownload: (id: number) => void;
}

const SPEED_OPTIONS = [1, 1.25, 1.5, 2] as const;

function PlayerDialogContent({
  video,
  downloadState,
  onClose,
  onStartDownload,
  onPauseDownload,
  onResumeDownload,
}: {
  video: VideoItem;
  downloadState: VideoDownloadState | null;
  onClose: () => void;
  onStartDownload: (id: number) => void;
  onPauseDownload: (id: number) => void;
  onResumeDownload: (id: number) => void;
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  const speed = SPEED_OPTIONS[speedIndex];

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.25 * speed;
        if (next >= video.durationSeconds) {
          setIsPlaying(false);
          return video.durationSeconds;
        }
        return next;
      });
    }, 250);

    return () => window.clearInterval(interval);
  }, [isPlaying, speed, video.durationSeconds]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (
        event.key === ' ' &&
        document.activeElement?.tagName !== 'BUTTON' &&
        document.activeElement?.tagName !== 'INPUT'
      ) {
        event.preventDefault();
        setIsPlaying((prev) => {
          if (currentTime >= video.durationSeconds) {
            setCurrentTime(0);
          }
          return !prev;
        });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [video.durationSeconds, currentTime, onClose]);

  const togglePlay = () => {
    if (currentTime >= video.durationSeconds) {
      setCurrentTime(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const skip = (delta: number) => {
    setCurrentTime((prev) =>
      Math.max(0, Math.min(video.durationSeconds, prev + delta))
    );
  };

  const progressPct =
    video.durationSeconds > 0
      ? (currentTime / video.durationSeconds) * 100
      : 0;

  return (
    <motion.div
      key={`player-dialog-${video.id}`}
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: 8 }}
      transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-2xl rounded-3xl bg-[#FFFFFF] text-[#181C1B] p-6 shadow-2xl flex flex-col gap-4"
    >
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-0.5 min-w-0">
          <h2
            id="player-modal-title"
            className="font-headline text-[22px] leading-[28px] font-semibold text-[#181C1B] truncate"
          >
            {video.title}
          </h2>
          <p className="font-mono text-xs font-medium text-[#3F493F] tabular-nums">
            {video.duration} · HD Stream · {video.resolution}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close player"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#F1F4F2] text-[#181C1B] hover:bg-[#E6E9E7] transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C]"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      <div className="aspect-video rounded-2xl bg-[#2D3130] relative overflow-hidden flex items-center justify-center select-none">
        {!imageError ? (
          <Image
            src={video.thumbnail}
            alt={video.title}
            fill
            sizes="(max-width: 768px) 100vw, 672px"
            referrerPolicy="no-referrer"
            onError={() => setImageError(true)}
            className={`object-cover ${
              isPlaying
                ? 'opacity-95 animate-reel-pan'
                : 'opacity-80 animate-reel-pan-paused'
            }`}
          />
        ) : (
          <div
            className={`absolute inset-0 bg-gradient-to-br ${video.accentTone} flex flex-col items-center justify-center gap-2 text-[#EEF1EF]`}
          >
            <Film className="w-10 h-10 opacity-80" aria-hidden="true" />
            <span className="text-sm font-medium">{video.title}</span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#181C1B]/80 via-transparent to-[#181C1B]/15 pointer-events-none"
        />

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause video' : 'Play video'}
          className={`relative z-10 w-16 h-16 rounded-full bg-[#00652C] text-[#FFFFFF] inline-flex items-center justify-center shadow-lg hover:bg-[#15803D] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF] ${
            isPlaying
              ? 'opacity-0 hover:opacity-100 focus:opacity-100'
              : 'opacity-100'
          }`}
        >
          {isPlaying ? (
            <Pause className="w-7 h-7 fill-current" aria-hidden="true" />
          ) : (
            <Play className="w-7 h-7 fill-current ml-1" aria-hidden="true" />
          )}
        </button>

        <div className="absolute bottom-0 inset-x-0 z-20 p-4 flex flex-col gap-2">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-[#EEF1EF] tabular-nums w-11">
              {formatTime(currentTime)}
            </span>
            <div className="relative flex-1 flex items-center h-4">
              <div className="w-full h-1.5 rounded-full bg-[#FFFFFF]/25 overflow-hidden">
                <div
                  className="h-full bg-[#79DB8D] rounded-full"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <input
                type="range"
                min={0}
                max={video.durationSeconds}
                step={1}
                value={Math.floor(currentTime)}
                onChange={(e) => setCurrentTime(Number(e.target.value))}
                aria-label="Seek timeline"
                className="absolute inset-0 w-full opacity-0 cursor-pointer"
              />
            </div>
            <span className="font-mono text-xs text-[#EEF1EF]/80 tabular-nums w-11 text-right">
              {video.duration}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-[#EEF1EF]">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? 'Pause' : 'Play'}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-[#FFFFFF]/15 transition-colors"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => skip(-10)}
                aria-label="Back 10 seconds"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-[#FFFFFF]/15 transition-colors"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => skip(10)}
                aria-label="Forward 10 seconds"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-[#FFFFFF]/15 transition-colors"
              >
                <RotateCw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                aria-label={isMuted ? 'Unmute preview' : 'Mute preview'}
                className="inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-[#FFFFFF]/15 transition-colors"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setSpeedIndex((prev) => (prev + 1) % SPEED_OPTIONS.length)
              }
              className="px-2.5 py-1 rounded-full bg-[#FFFFFF]/15 hover:bg-[#FFFFFF]/25 font-mono text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0"
              aria-label="Change playback speed"
            >
              {speed}x
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
        <div className="flex flex-col gap-1 max-w-md">
          <p className="text-sm text-[#3F493F] leading-relaxed">
            {video.description}
          </p>
          <p className="text-xs text-[#6F7A6E]">
            {video.filmmaker} · {video.location}
          </p>
        </div>

        {downloadState?.status === 'completed' ? (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#F1F4F2] text-[#00652C] text-sm font-semibold whitespace-nowrap shrink-0 self-start sm:self-center">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Saved to device</span>
          </div>
        ) : downloadState?.status === 'downloading' ? (
          <button
            type="button"
            onClick={() => onPauseDownload(video.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#DAE6D7] text-[#00652C] text-sm font-semibold hover:bg-[#E6E9E7] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <Pause className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">
              {downloadState.progress}% · Pause
            </span>
          </button>
        ) : downloadState?.status === 'paused' ? (
          <button
            type="button"
            onClick={() => onResumeDownload(video.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#DAE6D7] text-[#00652C] text-sm font-semibold hover:bg-[#cfe0cc] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span className="tabular-nums">
              Resume ({downloadState.progress}%)
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onStartDownload(video.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00652C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download 4K</span>
          </button>
        )}
      </div>
    </motion.div>
  );
}

export default function VideoPlayerModal({
  video,
  downloadState,
  onClose,
  onStartDownload,
  onPauseDownload,
  onResumeDownload,
}: VideoPlayerModalProps) {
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D3130]/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="player-modal-title"
        >
          <PlayerDialogContent
            key={video.id}
            video={video}
            downloadState={downloadState}
            onClose={onClose}
            onStartDownload={onStartDownload}
            onPauseDownload={onPauseDownload}
            onResumeDownload={onResumeDownload}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
