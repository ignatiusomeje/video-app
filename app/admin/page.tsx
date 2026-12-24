'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  CloudUpload,
  Film,
  Pencil,
  Play,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { ReelLeafLogo } from '@/components/ReelLeafLogo';
import { GoogleIcon } from '@/components/GoogleIcon';
import { VideoPlayerModal } from '@/components/VideoPlayerModal';
import { UploadVideoModal } from '@/components/UploadVideoModal';
import { UpdateVideoModal } from '@/components/UpdateVideoModal';
import { DeleteVideoModal } from '@/components/DeleteVideoModal';
import { useAuth } from '@/components/AppProviders';
import {
  createVideo,
  deleteVideoById,
  listVideos,
  seedInitialCatalog,
  updateVideoDetails,
} from '@/lib/firestoreService';
import {
  SEED_VIDEOS,
  formatTotalSize,
  type VideoItem,
  type VideoResolution,
} from '@/lib/types';

const PREVIEW_CATALOG: VideoItem[] = SEED_VIDEOS.map((item) => ({
  ...item,
  ownerId: 'preview-admin',
}));

export default function AdminDashboardPage() {
  const { user, authReady, isAdmin, signInWithGoogle, showToast } = useAuth();
  const [videos, setVideos] = useState<VideoItem[]>(PREVIEW_CATALOG);
  const [isLoading, setIsLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [playingVideo, setPlayingVideo] = useState<VideoItem | null>(null);
  const [editingVideo, setEditingVideo] = useState<VideoItem | null>(null);
  const [deletingVideo, setDeletingVideo] = useState<VideoItem | null>(null);

  const canWriteCloud = Boolean(user && isAdmin);

  const loadCatalog = useCallback(async () => {
    if (!authReady) return;
    if (!user) {
      setVideos(PREVIEW_CATALOG);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const remote = await listVideos(isAdmin);
      setVideos(remote);
    } catch (err) {
      console.error('Failed to load admin catalog:', err);
      showToast('Unable to load video catalog from Firestore.', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [authReady, user, isAdmin, showToast]);

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) void loadCatalog();
    });
    return () => {
      active = false;
    };
  }, [loadCatalog]);

  const handleLoadSamples = async () => {
    if (!canWriteCloud || !user) return;
    setIsSeeding(true);
    try {
      await seedInitialCatalog(user.uid);
      showToast('Seeded 4 starter videos into Firestore');
      await loadCatalog();
    } catch {
      showToast('Could not load starter catalog.', 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  const handlePublishVideo = async (input: {
    id: string;
    title: string;
    fileName: string;
    duration: string;
    sizeMb: number;
    resolution: VideoResolution;
    thumbnailUrl: string;
  }) => {
    if (canWriteCloud && user) {
      const created = await createVideo(input, user.uid);
      setVideos((prev) => [created, ...prev]);
      showToast(`Published "${created.title}" to catalog`);
    } else {
      const localItem: VideoItem = {
        ...input,
        durationSec: 300,
        status: 'published',
        ownerId: 'preview-admin',
        uploadedLabel: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      };
      setVideos((prev) => [localItem, ...prev]);
      showToast(`Added "${localItem.title}" to preview (sign in as admin to persist)`);
    }
  };

  const handleUpdateVideo = async (
    id: string,
    patch: {
      title: string;
      duration: string;
      resolution: VideoResolution;
      thumbnailUrl: string;
      fileName: string;
      sizeMb: number;
    }
  ) => {
    if (canWriteCloud) {
      await updateVideoDetails(id, patch);
      setVideos((prev) =>
        prev.map((v) => (v.id === id ? { ...v, ...patch } : v))
      );
      showToast(`Updated "${patch.title}"`);
    } else {
      setVideos((prev) =>
        prev.map((v) => (v.id === id ? { ...v, ...patch } : v))
      );
      showToast(`Updated "${patch.title}" in preview`);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    const target = videos.find((v) => v.id === id);
    if (canWriteCloud) {
      await deleteVideoById(id);
    }
    setVideos((prev) => prev.filter((v) => v.id !== id));
    showToast(
      target ? `Deleted "${target.title}" from catalog` : 'Deleted video from catalog'
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface">
      {/* Admin Shell Header */}
      <header className="bg-light-surface-container-lowest border-b border-light-surface-container sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 md:gap-8 min-w-0">
            <ReelLeafLogo href="/admin" badge="Admin" />

            <nav aria-label="Admin navigation" className="hidden sm:flex items-center gap-1.5">
              <Link
                href="/admin"
                aria-current="page"
                className="px-4 py-1.5 rounded-full bg-light-surface-variant text-light-primary text-sm font-semibold whitespace-nowrap shrink-0"
              >
                Uploaded videos
              </Link>
              <Link
                href="/dashboard"
                className="px-4 py-1.5 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Subscriber view
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 min-h-11 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap shrink-0"
            >
              <CloudUpload className="w-4 h-4" aria-hidden="true" />
              <span>Upload video</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Admin Content */}
      <main className="max-w-7xl w-full mx-auto px-6 md:px-8 py-8 flex-1 flex flex-col gap-6">
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-[28px] leading-[34px] tracking-[-0.25px] font-semibold text-light-on-surface">
              Admin video catalog
            </h1>
            <p className="text-sm text-light-on-surface-variant">
              Manage all uploaded videos—play previews, update details, or remove items from
              subscriber access.
            </p>
          </div>
          <div className="inline-flex items-center gap-4 bg-light-surface-container-lowest rounded-full px-4 py-2 shadow-sm self-start sm:self-auto">
            <span className="font-mono text-xs text-light-on-surface-variant tabular-nums whitespace-nowrap">
              {videos.length} {videos.length === 1 ? 'video' : 'videos'} · {formatTotalSize(videos)}
            </span>
          </div>
        </section>

        {/* Auth / Role status banner when not signed in as Admin */}
        {authReady && !user && (
          <div className="rounded-2xl bg-light-surface-variant/65 px-5 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-sm text-light-on-surface">
              Previewing admin catalog. Sign in with your verified admin Google account to save
              changes permanently.
            </p>
            <button
              type="button"
              onClick={() => void signInWithGoogle()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface text-xs font-semibold hover:bg-light-surface-container-low transition-colors whitespace-nowrap shrink-0"
            >
              <GoogleIcon className="w-4 h-4" />
              <span>Admin sign in</span>
            </button>
          </div>
        )}

        {authReady && user && !isAdmin && (
          <div className="rounded-2xl bg-light-error-container px-5 py-3.5 flex items-center gap-3 text-light-on-error-container">
            <ShieldAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
            <p className="text-sm font-medium">
              Signed in as {user.email}. Changes are restricted to verified admin accounts.
            </p>
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading ? (
          <div className="flex flex-col gap-2">
            {[1, 2, 3, 4].map((key) => (
              <div
                key={key}
                className="h-24 rounded-2xl bg-light-surface-container-lowest p-4 shadow-sm animate-pulse flex items-center gap-4"
              >
                <div className="w-32 aspect-video rounded-xl bg-light-surface-container-high shrink-0" />
                <div className="flex flex-col gap-2 flex-1">
                  <div className="h-4 w-48 rounded bg-light-surface-container-high" />
                  <div className="h-3 w-64 rounded bg-light-surface-container-low" />
                </div>
              </div>
            ))}
          </div>
        ) : videos.length === 0 ? (
          <section className="bg-light-surface-container-lowest rounded-2xl p-10 shadow-sm text-center flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-light-surface-variant text-light-primary flex items-center justify-center">
              <Film className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1 max-w-md">
              <h2 className="font-headline text-[22px] font-semibold text-light-on-surface">
                No videos uploaded yet
              </h2>
              <p className="text-sm text-light-on-surface-variant">
                Upload your first HD master file or load the 4 starter films into Firestore.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {canWriteCloud && (
                <button
                  type="button"
                  disabled={isSeeding}
                  onClick={() => void handleLoadSamples()}
                  className="px-6 py-2.5 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high disabled:opacity-60 transition-colors"
                >
                  {isSeeding ? 'Loading samples...' : 'Load sample catalog'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary text-sm font-semibold hover:bg-light-primary-container transition-colors"
              >
                <CloudUpload className="w-4 h-4" aria-hidden="true" />
                <span>Upload first video</span>
              </button>
            </div>
          </section>
        ) : (
          <ul className="flex flex-col gap-2.5" aria-label="Uploaded videos">
            {videos.map((video) => (
              <motion.li
                key={video.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-light-surface-container-lowest rounded-2xl p-4 shadow-sm"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-32 aspect-video rounded-xl bg-light-surface-container-high overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="font-title text-base font-semibold text-light-on-surface truncate">
                      {video.title}
                    </span>
                    <span className="font-mono text-xs text-light-on-surface-variant tabular-nums">
                      {video.duration} · {video.sizeMb} MB · Uploaded {video.uploadedLabel}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPlayingVideo(video)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-10 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>Play</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingVideo(video)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-10 rounded-full bg-light-surface-container-low text-light-on-surface text-sm font-semibold hover:bg-light-surface-container-high transition-colors whitespace-nowrap shrink-0"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                    <span>Update</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeletingVideo(video)}
                    aria-label={`Delete ${video.title}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-10 rounded-full bg-light-error-container text-light-on-error-container text-sm font-semibold hover:bg-light-error hover:text-light-on-error transition-colors whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </motion.li>
            ))}
          </ul>
        )}
      </main>

      {/* Modals */}
      <UploadVideoModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onPublish={handlePublishVideo}
      />
      <UpdateVideoModal
        video={editingVideo}
        onClose={() => setEditingVideo(null)}
        onSave={handleUpdateVideo}
      />
      <DeleteVideoModal
        video={deletingVideo}
        onClose={() => setDeletingVideo(null)}
        onConfirm={handleDeleteVideo}
      />
      <VideoPlayerModal
        video={playingVideo}
        mode="admin"
        onClose={() => setPlayingVideo(null)}
      />
    </div>
  );
}
