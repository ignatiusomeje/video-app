'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  CheckCircle2,
  Download,
  DownloadCloud,
  Film,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { VideoDownloadState, VideoItem } from '@/lib/videos';

interface VideoCardProps {
  video: VideoItem;
  state: VideoDownloadState;
  onStartDownload: (id: number) => void;
  onPauseDownload: (id: number) => void;
  onResumeDownload: (id: number) => void;
  onRemoveDownload: (id: number) => void;
  onPlay: (video: VideoItem) => void;
  showExtendedMeta?: boolean;
}

export default function VideoCard({
  video,
  state,
  onStartDownload,
  onPauseDownload,
  onResumeDownload,
  onRemoveDownload,
  onPlay,
  showExtendedMeta = false,
}: VideoCardProps) {
  const [imageError, setImageError] = useState(false);

  const isDownloading = state.status === 'downloading';
  const isPaused = state.status === 'paused';
  const isCompleted = state.status === 'completed';
  const showProgressBox = isDownloading || isPaused || isCompleted;

  const downloadedMB = Math.round((video.sizeMB * state.progress) / 100);

  return (
    <article className="bg-[#FFFFFF] rounded-2xl p-4 shadow-[0_1px_3px_rgba(24,28,27,0.06),0_1px_2px_rgba(24,28,27,0.04)] flex flex-col justify-between gap-4 h-full transition-shadow duration-150 hover:shadow-[0_4px_14px_rgba(24,28,27,0.08)]">
      <div className="flex flex-col gap-4">
        <button
          type="button"
          onClick={() => onPlay(video)}
          aria-label={`Preview ${video.title}`}
          className="group relative aspect-video w-full rounded-xl bg-[#E6E9E7] overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C] focus-visible:ring-offset-2"
        >
          {!imageError ? (
            <Image
              src={video.thumbnail}
              alt={video.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div
              className={`absolute inset-0 bg-gradient-to-br ${video.accentTone} flex flex-col items-center justify-center gap-2 text-[#EEF1EF]`}
            >
              <Film className="w-8 h-8 opacity-80" aria-hidden="true" />
              <span className="text-xs font-medium opacity-85 px-4 text-center">
                {video.title}
              </span>
            </div>
          )}

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[#181C1B]/0 group-hover:bg-[#181C1B]/25 transition-colors duration-200 flex items-center justify-center"
          >
            <span className="w-12 h-12 rounded-full bg-[#FFFFFF]/90 text-[#00652C] flex items-center justify-center opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200 shadow-md">
              <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
            </span>
          </div>

          <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-[#2D3130] text-[#EEF1EF] font-mono text-xs font-medium tabular-nums">
            {video.duration}
          </span>
        </button>

        <div className="flex flex-col gap-1">
          <h2 className="text-[18px] leading-[24px] font-semibold text-[#181C1B]">
            {video.title}
          </h2>
          <p className="font-mono text-xs font-medium text-[#3F493F] tabular-nums">
            {video.sizeMB} MB · {video.format}
            {showExtendedMeta && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="font-body font-normal">{video.location}</span>
              </>
            )}
          </p>
        </div>

        {showProgressBox && (
          <div className="bg-[#F1F4F2] rounded-xl p-2.5 flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span
                className={`text-xs font-medium inline-flex items-center gap-1.5 ${
                  isPaused ? 'text-[#9B4500]' : 'text-[#00652C]'
                }`}
              >
                {isCompleted && (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                {isCompleted
                  ? 'Saved to device'
                  : isPaused
                    ? `Paused · ${downloadedMB} of ${video.sizeMB} MB`
                    : 'Downloading...'}
              </span>
              <span
                className={`font-mono text-xs font-medium tabular-nums ${
                  isPaused ? 'text-[#9B4500]' : 'text-[#00652C]'
                }`}
              >
                {state.progress}%
              </span>
            </div>
            <div
              className="w-full h-2 rounded-full bg-[#E0E3E1] overflow-hidden"
              role="progressbar"
              aria-valuenow={state.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Download progress for ${video.title}`}
            >
              <div
                className={`h-full rounded-full transition-[width] duration-200 ease-out ${
                  isPaused ? 'bg-[#9B4500]' : 'bg-[#00652C]'
                }`}
                style={{ width: `${state.progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <footer className="flex items-center justify-between gap-2 pt-1">
        {isDownloading ? (
          <button
            type="button"
            onClick={() => onPauseDownload(video.id)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#DAE6D7] text-[#00652C] text-sm font-semibold hover:bg-[#E6E9E7] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C] focus-visible:ring-offset-2"
          >
            <DownloadCloud className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">{state.progress}% · Pause</span>
          </button>
        ) : isPaused ? (
          <div className="flex-1 flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => onResumeDownload(video.id)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#DAE6D7] text-[#00652C] text-sm font-semibold hover:bg-[#cfe0cc] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C] focus-visible:ring-offset-2"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">Resume ({state.progress}%)</span>
            </button>
            <button
              type="button"
              onClick={() => onRemoveDownload(video.id)}
              aria-label={`Cancel download for ${video.title}`}
              title="Cancel download"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F1F4F2] text-[#3F493F] hover:bg-[#FFDAD6] hover:text-[#93000A] transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C] focus-visible:ring-offset-2"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ) : isCompleted ? (
          <div className="flex-1 flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => onRemoveDownload(video.id)}
              className="group/dl flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#F1F4F2] text-[#00652C] text-sm font-semibold hover:bg-[#E6E9E7] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C] focus-visible:ring-offset-2"
              title="Remove local copy from device"
            >
              <CheckCircle2
                className="w-4 h-4 shrink-0 group-hover/dl:hidden"
                aria-hidden="true"
              />
              <Trash2
                className="w-4 h-4 shrink-0 hidden group-hover/dl:block text-[#93000A]"
                aria-hidden="true"
              />
              <span className="group-hover/dl:hidden">Downloaded</span>
              <span className="hidden group-hover/dl:inline text-[#93000A]">
                Remove copy
              </span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onStartDownload(video.id)}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#00652C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#15803D] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C] focus-visible:ring-offset-2"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Download video</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onPlay(video)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#F1F4F2] text-[#181C1B] text-sm font-semibold hover:bg-[#E6E9E7] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C] focus-visible:ring-offset-2"
        >
          <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Play</span>
        </button>
      </footer>
    </article>
  );
}
