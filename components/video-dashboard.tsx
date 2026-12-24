'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BadgeCheck,
  CheckCircle2,
  Download,
  Film,
  FolderDown,
  LogOut,
  Pause,
} from 'lucide-react';
import {
  buildInitialDownloadState,
  DownloadStateMap,
  formatStorageSize,
  VIDEO_CATALOG,
  VideoItem,
} from '@/lib/videos';
import VideoCard from '@/components/video-card';
import VideoPlayerModal from '@/components/video-player-modal';
import StudioPassModal from '@/components/studio-pass-modal';
import SignInView from '@/components/sign-in-view';

type ActiveTab = 'available' | 'downloads';
type DownloadsFilter = 'all' | 'active' | 'saved';

const STORAGE_KEY_DOWNLOADS = 'reelleaf_downloads_v1';
const STORAGE_KEY_USER = 'reelleaf_user_v1';
const DEFAULT_USER_EMAIL = 'member@reelleaf.org';

export default function VideoDashboard() {
  const [downloads, setDownloads] = useState<DownloadStateMap>(() =>
    buildInitialDownloadState()
  );
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('available');
  const [downloadsFilter, setDownloadsFilter] = useState<DownloadsFilter>('all');
  const [selectedVideoId, setSelectedVideoId] = useState<number | null>(null);
  const [passModalOpen, setPassModalOpen] = useState(false);
  const [isSignedIn, setIsSignedIn] = useState(true);
  const [userEmail, setUserEmail] = useState(DEFAULT_USER_EMAIL);
  const [toast, setToast] = useState<string | null>(null);

  const userStartedIds = useRef<Set<number>>(new Set());
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Load persisted download states and user email on mount
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedDownloads = window.localStorage.getItem(STORAGE_KEY_DOWNLOADS);
        if (savedDownloads) {
          const parsed = JSON.parse(savedDownloads) as DownloadStateMap;
          const base = buildInitialDownloadState();
          for (const video of VIDEO_CATALOG) {
            const entry = parsed[video.id];
            if (
              entry &&
              typeof entry.progress === 'number' &&
              (entry.status === 'idle' ||
                entry.status === 'downloading' ||
                entry.status === 'paused' ||
                entry.status === 'completed')
            ) {
              base[video.id] = {
                status: entry.status,
                progress: Math.max(0, Math.min(100, Math.round(entry.progress))),
                savedAt: entry.savedAt,
              };
            }
          }
          setDownloads(base);
        }

        const savedUser = window.localStorage.getItem(STORAGE_KEY_USER);
        if (savedUser) {
          const parsedUser = JSON.parse(savedUser) as {
            email?: string;
            signedIn?: boolean;
          };
          if (typeof parsedUser.email === 'string' && parsedUser.email.trim()) {
            setUserEmail(parsedUser.email);
          }
          if (typeof parsedUser.signedIn === 'boolean') {
            setIsSignedIn(parsedUser.signedIn);
          }
        }
      } catch {
        // Ignore storage access errors
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Persist download states safely
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY_DOWNLOADS,
        JSON.stringify(downloads)
      );
    } catch {
      // Ignore storage write errors
    }
  }, [downloads, hydrated]);

  // Persist session state safely
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY_USER,
        JSON.stringify({ email: userEmail, signedIn: isSignedIn })
      );
    } catch {
      // Ignore storage write errors
    }
  }, [userEmail, isSignedIn, hydrated]);

  const hasActiveDownloads = useMemo(
    () =>
      Object.values(downloads).some((entry) => entry.status === 'downloading'),
    [downloads]
  );

  // Advance any active downloads smoothly
  useEffect(() => {
    if (!hydrated || !hasActiveDownloads) return;

    const timer = window.setInterval(() => {
      const completedTitles: string[] = [];

      setDownloads((prev) => {
        let changed = false;
        const next: DownloadStateMap = { ...prev };

        for (const video of VIDEO_CATALOG) {
          const current = prev[video.id];
          if (!current || current.status !== 'downloading') continue;

          const step = userStartedIds.current.has(video.id) ? 4 : 1;
          const updatedProgress = Math.min(100, current.progress + step);

          if (updatedProgress !== current.progress) {
            changed = true;
            if (updatedProgress >= 100) {
              completedTitles.push(video.title);
              next[video.id] = {
                status: 'completed',
                progress: 100,
                savedAt: 'Saved just now',
              };
            } else {
              next[video.id] = {
                ...current,
                progress: updatedProgress,
              };
            }
          }
        }

        return changed ? next : prev;
      });

      if (completedTitles.length > 0) {
        showToast(
          completedTitles.length === 1
            ? `Saved "${completedTitles[0]}" to device`
            : `Saved ${completedTitles.length} videos to device`
        );
      }
    }, 900);

    return () => window.clearInterval(timer);
  }, [hydrated, hasActiveDownloads, showToast]);

  const handleStartDownload = useCallback(
    (id: number) => {
      userStartedIds.current.add(id);
      setDownloads((prev) => ({
        ...prev,
        [id]: {
          status: 'downloading',
          progress:
            prev[id]?.status === 'paused' ? prev[id].progress : Math.max(4, prev[id]?.progress ?? 0),
        },
      }));
    },
    []
  );

  const handlePauseDownload = useCallback((id: number) => {
    setDownloads((prev) => {
      const current = prev[id];
      if (!current || current.status !== 'downloading') return prev;
      return {
        ...prev,
        [id]: {
          ...current,
          status: 'paused',
        },
      };
    });
  }, []);

  const handleResumeDownload = useCallback(
    (id: number) => {
      userStartedIds.current.add(id);
      setDownloads((prev) => {
        const current = prev[id];
        if (!current) return prev;
        return {
          ...prev,
          [id]: {
            ...current,
            status: 'downloading',
          },
        };
      });
    },
    []
  );

  const handleRemoveDownload = useCallback(
    (id: number) => {
      const video = VIDEO_CATALOG.find((item) => item.id === id);
      userStartedIds.current.delete(id);
      setDownloads((prev) => ({
        ...prev,
        [id]: {
          status: 'idle',
          progress: 0,
        },
      }));
      if (video) {
        showToast(`Removed local copy of "${video.title}"`);
      }
    },
    [showToast]
  );

  const handleDownloadAll = useCallback(() => {
    setDownloads((prev) => {
      const next: DownloadStateMap = { ...prev };
      for (const video of VIDEO_CATALOG) {
        if (next[video.id]?.status === 'idle' || next[video.id]?.status === 'paused') {
          userStartedIds.current.add(video.id);
          next[video.id] = {
            status: 'downloading',
            progress: Math.max(4, next[video.id]?.progress ?? 0),
          };
        }
      }
      return next;
    });
    showToast('Queued remaining catalog videos');
  }, [showToast]);

  const handlePauseAll = useCallback(() => {
    setDownloads((prev) => {
      const next: DownloadStateMap = { ...prev };
      for (const video of VIDEO_CATALOG) {
        if (next[video.id]?.status === 'downloading') {
          next[video.id] = { ...next[video.id], status: 'paused' };
        }
      }
      return next;
    });
    showToast('Paused active downloads');
  }, [showToast]);

  const handlePlay = useCallback((video: VideoItem) => {
    setSelectedVideoId(video.id);
  }, []);

  const stats = useMemo(() => {
    let downloadedCount = 0;
    let activeCount = 0;
    let pausedCount = 0;
    let downloadedMB = 0;
    let totalCatalogMB = 0;

    for (const video of VIDEO_CATALOG) {
      totalCatalogMB += video.sizeMB;
      const entry = downloads[video.id];
      if (!entry) continue;
      if (entry.status === 'completed') {
        downloadedCount += 1;
        downloadedMB += video.sizeMB;
      } else if (entry.status === 'downloading') {
        activeCount += 1;
      } else if (entry.status === 'paused') {
        pausedCount += 1;
      }
    }

    const idleCount =
      VIDEO_CATALOG.length - downloadedCount - activeCount - pausedCount;

    return {
      totalCount: VIDEO_CATALOG.length,
      downloadedCount,
      activeCount,
      pausedCount,
      idleCount,
      downloadedMB,
      totalCatalogMB,
    };
  }, [downloads]);

  const filteredVideos = useMemo(() => {
    if (activeTab === 'available') return VIDEO_CATALOG;

    return VIDEO_CATALOG.filter((video) => {
      const status = downloads[video.id]?.status ?? 'idle';
      if (downloadsFilter === 'saved') return status === 'completed';
      if (downloadsFilter === 'active') {
        return status === 'downloading' || status === 'paused';
      }
      return status !== 'idle';
    });
  }, [activeTab, downloads, downloadsFilter]);

  const selectedVideo = useMemo(
    () => VIDEO_CATALOG.find((item) => item.id === selectedVideoId) ?? null,
    [selectedVideoId]
  );

  if (!isSignedIn) {
    return (
      <SignInView
        defaultEmail={userEmail}
        onSignIn={(email) => {
          setUserEmail(email);
          setIsSignedIn(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF8] text-[#181C1B]">
      {/* App Shell Header */}
      <header className="bg-[#FFFFFF] border-b border-[#EBEFED] sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('available')}
              className="inline-flex items-center gap-2 text-[#181C1B] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C] rounded-full pr-1"
            >
              <span className="w-9 h-9 rounded-full bg-[#00652C] text-[#FFFFFF] inline-flex items-center justify-center shrink-0">
                <Film className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-headline text-[22px] leading-[28px] font-semibold text-[#181C1B]">
                ReelLeaf
              </span>
            </button>

            <nav
              aria-label="User navigation"
              className="hidden sm:flex items-center gap-2"
            >
              <button
                type="button"
                aria-current={activeTab === 'available' ? 'page' : undefined}
                onClick={() => setActiveTab('available')}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C] ${
                  activeTab === 'available'
                    ? 'bg-[#DAE6D7] text-[#00652C]'
                    : 'text-[#3F493F] hover:bg-[#F1F4F2]'
                }`}
              >
                Available videos
              </button>
              <button
                type="button"
                aria-current={activeTab === 'downloads' ? 'page' : undefined}
                onClick={() => setActiveTab('downloads')}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C] ${
                  activeTab === 'downloads'
                    ? 'bg-[#DAE6D7] text-[#00652C]'
                    : 'text-[#3F493F] hover:bg-[#F1F4F2]'
                }`}
              >
                My downloads
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setPassModalOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F1F4F2] text-[#00652C] text-xs font-medium hover:bg-[#DAE6D7] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C]"
            >
              <BadgeCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Annual Studio Pass</span>
            </button>

            <button
              type="button"
              onClick={() => setIsSignedIn(false)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F1F4F2] text-[#181C1B] text-sm font-semibold hover:bg-[#E6E9E7] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00652C]"
            >
              <LogOut className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-6 md:px-8 py-8 flex-1 flex flex-col gap-8">
        {/* Mobile Tab Switcher */}
        <nav
          aria-label="Mobile navigation"
          className="flex sm:hidden items-center gap-2 p-1 bg-[#EBEFED] rounded-full self-start"
        >
          <button
            type="button"
            aria-current={activeTab === 'available' ? 'page' : undefined}
            onClick={() => setActiveTab('available')}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'available'
                ? 'bg-[#FFFFFF] text-[#00652C] shadow-xs'
                : 'text-[#3F493F]'
            }`}
          >
            Available videos
          </button>
          <button
            type="button"
            aria-current={activeTab === 'downloads' ? 'page' : undefined}
            onClick={() => setActiveTab('downloads')}
            className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'downloads'
                ? 'bg-[#FFFFFF] text-[#00652C] shadow-xs'
                : 'text-[#3F493F]'
            }`}
          >
            My downloads
          </button>
        </nav>

        {/* Page Title + Summary */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-semibold text-[#181C1B]">
              {activeTab === 'available'
                ? 'Available for download'
                : 'My downloads'}
            </h1>
            <p className="text-sm text-[#3F493F]">
              {activeTab === 'available'
                ? 'Download high-definition videos to your device or stream a quick preview.'
                : 'Manage saved offline videos and control active transfers.'}
            </p>
          </div>

          <div className="inline-flex items-center gap-3 bg-[#FFFFFF] rounded-full px-4 py-2 shadow-[0_1px_3px_rgba(24,28,27,0.06)] self-start sm:self-auto whitespace-nowrap shrink-0">
            <span className="text-xs font-medium text-[#3F493F] tabular-nums">
              {activeTab === 'available'
                ? `${stats.totalCount} videos in catalog`
                : `${formatStorageSize(stats.downloadedMB)} stored offline`}
            </span>
            <span
              className="w-1 h-1 rounded-full bg-[#BECABC] shrink-0"
              aria-hidden="true"
            />
            <span className="font-mono text-xs font-medium text-[#00652C] tabular-nums">
              {stats.downloadedCount} downloaded ·{' '}
              {stats.activeCount + stats.pausedCount} active
            </span>
          </div>
        </section>

        {/* Filter & Bulk Controls in My downloads tab */}
        {activeTab === 'downloads' && (
          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div
              className="inline-flex items-center gap-1 p-1 bg-[#EBEFED] rounded-full self-start"
              role="group"
              aria-label="Filter downloads"
            >
              {(
                [
                  { id: 'all', label: 'All items' },
                  { id: 'active', label: 'Active' },
                  { id: 'saved', label: 'Saved' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setDownloadsFilter(option.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    downloadsFilter === option.id
                      ? 'bg-[#FFFFFF] text-[#00652C] shadow-xs'
                      : 'text-[#3F493F] hover:text-[#181C1B]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {stats.activeCount > 0 && (
                <button
                  type="button"
                  onClick={handlePauseAll}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#F1F4F2] text-[#181C1B] text-xs font-semibold hover:bg-[#E6E9E7] transition-colors whitespace-nowrap shrink-0"
                >
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pause active</span>
                </button>
              )}
              {stats.idleCount + stats.pausedCount > 0 && (
                <button
                  type="button"
                  onClick={handleDownloadAll}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#00652C] text-[#FFFFFF] text-xs font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Download remaining</span>
                </button>
              )}
            </div>
          </section>
        )}

        {/* Video Grid */}
        {filteredVideos.length > 0 ? (
          <motion.section
            key={`${activeTab}-${downloadsFilter}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            aria-label={
              activeTab === 'available'
                ? 'Downloadable videos'
                : 'Downloaded and active videos'
            }
            className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch"
          >
            {filteredVideos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                state={
                  downloads[video.id] ?? {
                    status: video.initialStatus,
                    progress: video.initialProgress,
                  }
                }
                onStartDownload={handleStartDownload}
                onPauseDownload={handlePauseDownload}
                onResumeDownload={handleResumeDownload}
                onRemoveDownload={handleRemoveDownload}
                onPlay={handlePlay}
                showExtendedMeta={activeTab === 'downloads'}
              />
            ))}
          </motion.section>
        ) : (
          <section className="bg-[#FFFFFF] rounded-2xl p-10 shadow-[0_1px_3px_rgba(24,28,27,0.06)] flex flex-col items-center justify-center text-center gap-4">
            <span className="w-12 h-12 rounded-full bg-[#F1F4F2] text-[#00652C] inline-flex items-center justify-center">
              <FolderDown className="w-6 h-6" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1 max-w-sm">
              <h2 className="font-headline text-[22px] leading-[28px] font-semibold text-[#181C1B]">
                No videos here yet
              </h2>
              <p className="text-sm text-[#3F493F]">
                {downloadsFilter === 'active'
                  ? 'You have no downloads in progress right now.'
                  : downloadsFilter === 'saved'
                    ? 'Save any film from the catalog to watch it offline.'
                    : 'Start downloading films from the catalog to keep them on this device.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('available')}
              className="px-5 py-2 rounded-full bg-[#00652C] text-[#FFFFFF] text-sm font-semibold hover:bg-[#15803D] transition-colors"
            >
              Browse available videos
            </button>
          </section>
        )}
      </main>

      {/* Modals */}
      <VideoPlayerModal
        video={selectedVideo}
        downloadState={selectedVideo ? downloads[selectedVideo.id] ?? null : null}
        onClose={() => setSelectedVideoId(null)}
        onStartDownload={handleStartDownload}
        onPauseDownload={handlePauseDownload}
        onResumeDownload={handleResumeDownload}
      />

      <StudioPassModal
        open={passModalOpen}
        onClose={() => setPassModalOpen(false)}
        userEmail={userEmail}
        downloadedCount={stats.downloadedCount}
        totalCatalogCount={stats.totalCount}
        downloadedMB={stats.downloadedMB}
        totalCatalogMB={stats.totalCatalogMB}
      />

      {/* Non-blocking feedback toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="status-toast"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#2D3130] text-[#EEF1EF] text-sm font-medium shadow-lg whitespace-nowrap"
          >
            <CheckCircle2
              className="w-4 h-4 text-[#79DB8D] shrink-0"
              aria-hidden="true"
            />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
