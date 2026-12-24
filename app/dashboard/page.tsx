'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  BadgeCheck,
  CheckCircle2,
  Download,
  DownloadCloud,
  Film,
  LogOut,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { ReelLeafLogo } from '@/components/ReelLeafLogo';
import { GoogleIcon } from '@/components/GoogleIcon';
import { VideoPlayerModal } from '@/components/VideoPlayerModal';
import { useAuth } from '@/components/AppProviders';
import {
  listUserDownloads,
  listVideos,
  saveUserDownloadProgress,
  seedInitialCatalog,
} from '@/lib/firestoreService';
import { SEED_VIDEOS, type UserDownload, type VideoItem } from '@/lib/types';

type TabKey = 'available' | 'downloads';

const PREVIEW_VIDEOS: VideoItem[] = SEED_VIDEOS.map((item) => ({
  ...item,
  ownerId: 'preview-admin',
}));

const PREVIEW_DOWNLOADS: Record<string, { progress: number; status: 'downloading' | 'completed'; persisted: boolean }> = {
  'kyoto-mist-4k': { progress: 68, status: 'downloading', persisted: false },
  'coastal-drone-4k': { progress: 100, status: 'completed', persisted: false },
};

export default function UserDashboardPage() {
  const router = useRouter();
  const { user, profile, authReady, isAdmin, signInWithGoogle, signOutUser, showToast } = useAuth();
  const [activeTab, setActiveTab] = useState<TabKey>('available');
  const [videos, setVideos] = useState<VideoItem[]>(PREVIEW_VIDEOS);
  const [downloads, setDownloads] = useState<
    Record<string, { progress: number; status: 'downloading' | 'completed'; persisted: boolean }>
  >(PREVIEW_DOWNLOADS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);
  const [playingVideo, setPlayingVideo] = useState<VideoItem | null>(null);
  const timersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach((id) => window.clearInterval(id));
    };
  }, []);

  const fetchData = useCallback(async () => {
    if (!authReady) return;
    if (!user) {
      setVideos(PREVIEW_VIDEOS);
      setDownloads(PREVIEW_DOWNLOADS);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const [remoteVideos, remoteDownloads] = await Promise.all([
        listVideos(false),
        listUserDownloads(user.uid),
      ]);
      setVideos(remoteVideos);
      const nextMap: Record<
        string,
        { progress: number; status: 'downloading' | 'completed'; persisted: boolean }
      > = {};
      Object.entries(remoteDownloads).forEach(([vid, rec]: [string, UserDownload]) => {
        nextMap[vid] = {
          progress: rec.progress,
          status: rec.status,
          persisted: true,
        };
      });
      setDownloads(nextMap);
    } catch (err) {
      console.error('Failed to load subscriber library:', err);
      showToast('Could not load library right now.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [authReady, user, showToast]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void fetchData();
    });
    return () => {
      active = false;
    };
  }, [fetchData]);

  const handleLoadSamples = async () => {
    if (!user || !isAdmin) return;
    setIsSeeding(true);
    try {
      await seedInitialCatalog(user.uid);
      showToast('Loaded 4 sample videos into catalog');
      await fetchData();
    } catch {
      showToast('Could not seed sample videos.', 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  const handleStartDownload = async (video: VideoItem) => {
    const current = downloads[video.id];
    if (current?.status === 'completed') {
      showToast(`"${video.title}" is already saved to your device`);
      return;
    }
    if (timersRef.current[video.id]) {
      return;
    }

    const startPct = current?.progress ?? 0;
    const isExisting = Boolean(current?.persisted);

    setDownloads((prev) => ({
      ...prev,
      [video.id]: {
        progress: Math.max(startPct, 12),
        status: 'downloading',
        persisted: isExisting,
      },
    }));

    if (user) {
      try {
        await saveUserDownloadProgress(
          user.uid,
          video.id,
          Math.max(startPct, 12),
          'downloading',
          isExisting
        );
        setDownloads((prev) => ({
          ...prev,
          [video.id]: {
            ...(prev[video.id] || { progress: Math.max(startPct, 12), status: 'downloading' }),
            persisted: true,
          },
        }));
      } catch (err) {
        console.error('Failed to record download start:', err);
      }
    }

    let pct = Math.max(startPct, 12);
    timersRef.current[video.id] = window.setInterval(() => {
      pct = Math.min(100, pct + 11);
      const completed = pct >= 100;

      setDownloads((prev) => ({
        ...prev,
        [video.id]: {
          progress: pct,
          status: completed ? 'completed' : 'downloading',
          persisted: Boolean(prev[video.id]?.persisted),
        },
      }));

      if (completed) {
        window.clearInterval(timersRef.current[video.id]);
        delete timersRef.current[video.id];
        showToast(`"${video.title}" saved for offline playback`);
        if (user) {
          void saveUserDownloadProgress(user.uid, video.id, 100, 'completed', true).catch((err) =>
            console.error('Failed to save completed download:', err)
          );
        }
      }
    }, 220);
  };

  const handleSignOut = async () => {
    await signOutUser();
    router.push('/');
  };

  const visibleVideos = useMemo(() => {
    if (activeTab === 'downloads') {
      return videos.filter((v) => Boolean(downloads[v.id]));
    }
    return videos;
  }, [videos, downloads, activeTab]);

  const downloadedCount = useMemo(
    () => Object.values(downloads).filter((d) => d.status === 'completed').length,
    [downloads]
  );

  const activeCount = useMemo(
    () => Object.values(downloads).filter((d) => d.status === 'downloading').length,
    [downloads]
  );

  const planLabel =
    profile?.plan === 'monthly'
      ? 'Monthly Pass'
      : profile?.plan === 'annual'
        ? 'Annual Studio Pass'
        : 'Annual Studio Pass';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      {/* App Shell Header */}
      <header className="bg-light-surface-container-lowest border-b border-light-surface-container sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6 md:gap-8 min-w-0">
            <ReelLeafLogo href="/dashboard" />

            <nav aria-label="User navigation" className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('available')}
                aria-current={activeTab === 'available' ? 'page' : undefined}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'available'
                    ? 'bg-light-surface-variant text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                Available videos
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('downloads')}
                aria-current={activeTab === 'downloads' ? 'page' : undefined}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'downloads'
                    ? 'bg-light-surface-variant text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
                }`}
              >
                My downloads
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link
              href="/subscribe"
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-surface-container-low text-light-primary text-xs font-medium hover:bg-light-surface-variant transition-colors whitespace-nowrap shrink-0"
            >
              <BadgeCheck className="w-4 h-4" aria-hidden="true" />
              <span>{planLabel}</span>
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant text-xs font-medium hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Admin</span>
              </Link>
            )}
            {user ? (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0"
              >
                <GoogleIcon className="w-4 h-4" />
                <span>Sign in</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-6 md:px-8 py-8 flex-1 flex flex-col gap-8">
        {/* Mobile Tab Switcher */}
        <div className="flex sm:hidden items-center gap-1.5 bg-light-surface-container-low p-1 rounded-full self-start">
          <button
            type="button"
            onClick={() => setActiveTab('available')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'available'
                ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                : 'text-light-on-surface-variant'
            }`}
          >
            Available videos
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('downloads')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'downloads'
                ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                : 'text-light-on-surface-variant'
            }`}
          >
            My downloads
          </button>
        </div>

        {/* Page Title + Summary */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-semibold text-light-on-surface">
              {activeTab === 'available' ? 'Available for download' : 'My downloads'}
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              {activeTab === 'available'
                ? 'Download high-definition videos to your device or stream a quick preview.'
                : 'Videos saved locally or actively transferring to your device.'}
            </p>
          </div>
          <div className="inline-flex items-center gap-3 bg-light-surface-container-lowest rounded-full px-4 py-2 shadow-sm self-start sm:self-auto">
            <span className="text-xs font-medium text-light-on-surface-variant tabular-nums">
              {videos.length} {videos.length === 1 ? 'video' : 'videos'} in catalog
            </span>
            <span className="w-1 h-1 rounded-full bg-light-outline-variant" aria-hidden="true" />
            <span className="font-mono text-xs text-light-primary tabular-nums">
              {downloadedCount} downloaded · {activeCount} active
            </span>
          </div>
        </section>

        {!user && authReady && (
          <div className="rounded-2xl bg-light-surface-variant/65 px-5 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-sm text-light-on-surface">
              Viewing catalog preview. Sign in with Google to save downloads to your account.
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-primary text-light-on-primary text-xs font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
            >
              <span>Continue with Google</span>
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading ? (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2, 3, 4].map((key) => (
              <div
                key={key}
                className="bg-light-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-4 animate-pulse"
              >
                <div className="aspect-video rounded-xl bg-light-surface-container-high" />
                <div className="h-5 w-48 rounded bg-light-surface-container-high" />
                <div className="h-4 w-32 rounded bg-light-surface-container-low" />
                <div className="h-10 w-full rounded-full bg-light-surface-container-low mt-2" />
              </div>
            ))}
          </section>
        ) : visibleVideos.length === 0 ? (
          <section className="bg-light-surface-container-lowest rounded-2xl p-10 shadow-sm text-center flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-light-surface-variant text-light-primary flex items-center justify-center">
              <Film className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1 max-w-md">
              <h2 className="font-headline text-[22px] font-semibold text-light-on-surface">
                {activeTab === 'downloads'
                  ? 'No downloads saved yet'
                  : 'The video catalog is empty'}
              </h2>
              <p className="text-sm text-light-on-surface-variant">
                {activeTab === 'downloads'
                  ? 'Switch to Available videos to start downloading HD clips to your device.'
                  : isAdmin
                    ? 'Load the 4 starter videos or upload a new clip from the Admin portal.'
                    : 'Check back soon once new videos are published by the catalog admin.'}
              </p>
            </div>
            {activeTab === 'downloads' ? (
              <button
                type="button"
                onClick={() => setActiveTab('available')}
                className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors"
              >
                Browse available videos
              </button>
            ) : isAdmin ? (
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={isSeeding}
                  onClick={() => void handleLoadSamples()}
                  className="px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container disabled:opacity-60 transition-colors"
                >
                  {isSeeding ? 'Loading catalog...' : 'Load sample catalog'}
                </button>
                <Link
                  href="/admin"
                  className="px-6 py-2.5 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high transition-colors"
                >
                  Open admin portal
                </Link>
              </div>
            ) : null}
          </section>
        ) : (
          <section
            aria-label="Downloadable videos"
            className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"
          >
            {visibleVideos.map((video) => {
              const dl = downloads[video.id];
              const isDownloading = dl?.status === 'downloading';
              const isCompleted = dl?.status === 'completed';

              return (
                <motion.article
                  key={video.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-light-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col justify-between gap-4 h-full"
                >
                  <div className="flex flex-col gap-4">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setPlayingVideo(video)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setPlayingVideo(video);
                        }
                      }}
                      className="aspect-video rounded-xl bg-light-surface-container-high relative overflow-hidden group cursor-pointer"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-light-inverse-surface/90 text-light-inverse-on-surface font-mono text-xs tabular-nums">
                        {video.duration}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1">
                      <h2 className="font-title text-lg font-semibold text-light-on-surface">
                        {video.title}
                      </h2>
                      <p className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                        {video.sizeMb} MB · {video.resolution}
                      </p>
                    </div>

                    {dl && (
                      <div className="bg-light-surface-container-low rounded-xl p-3 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-light-primary inline-flex items-center gap-1.5">
                            {isCompleted && (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>{isCompleted ? 'Saved to device' : 'Downloading...'}</span>
                          </span>
                          <span className="font-mono text-xs text-light-primary tabular-nums">
                            {dl.progress}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
                          <div
                            className="h-full bg-light-primary rounded-full transition-[width] duration-200"
                            style={{ width: `${dl.progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <footer className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleStartDownload(video)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold transition-colors whitespace-nowrap ${
                        isCompleted
                          ? 'bg-light-surface-container-low text-light-primary hover:bg-light-surface-container-high'
                          : isDownloading
                            ? 'bg-light-surface-variant text-light-primary hover:bg-light-surface-container-high'
                            : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Downloaded</span>
                        </>
                      ) : isDownloading ? (
                        <>
                          <DownloadCloud className="w-4 h-4" aria-hidden="true" />
                          <span className="tabular-nums">{dl.progress}% · Downloading</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" aria-hidden="true" />
                          <span>Download video</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlayingVideo(video)}
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Play</span>
                    </button>
                  </footer>
                </motion.article>
              );
            })}
          </section>
        )}
      </main>

      <VideoPlayerModal
        video={playingVideo}
        mode="subscriber"
        onClose={() => setPlayingVideo(null)}
      />
    </div>
  );
}
