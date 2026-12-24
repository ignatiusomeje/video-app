import { z } from 'zod';

export type SubscriptionPlan = 'none' | 'monthly' | 'annual';
export type PlanStatus = 'inactive' | 'active';
export type VideoResolution = '1080p MP4' | '4K MP4' | '4K MOV';
export type VideoStatus = 'published' | 'uploading' | 'archived';
export type DownloadStatus = 'downloading' | 'completed';

export const ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
export const DURATION_REGEX = /^\d{2}:\d{2}$/;
export const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const THUMBNAIL_URL_REGEX = /^(\/images\/[a-zA-Z0-9_\-./]+|https:\/\/.+)$/;

export const BOOTSTRAP_ADMIN_EMAIL = 'mrexcel153@gmail.com';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  plan: SubscriptionPlan;
  planStatus: PlanStatus;
  emailVerified: boolean;
  authProvider: 'google' | 'password';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface VideoItem {
  id: string;
  title: string;
  fileName: string;
  duration: string;
  durationSec: number;
  sizeMb: number;
  resolution: VideoResolution;
  thumbnailUrl: string;
  status: VideoStatus;
  ownerId: string;
  uploadedLabel: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserDownload {
  videoId: string;
  userId: string;
  progress: number;
  status: DownloadStatus;
  savedAt?: unknown;
  updatedAt?: unknown;
}

export const videoInputSchema = z.object({
  title: z.string().trim().min(1, 'Video name is required').max(120, 'Max 120 characters'),
  fileName: z.string().trim().min(1, 'File name is required').max(160, 'Max 160 characters'),
  duration: z
    .string()
    .trim()
    .regex(DURATION_REGEX, 'Use MM:SS format (e.g., 05:12)'),
  sizeMb: z.number().finite().min(1).max(50000),
  resolution: z.enum(['1080p MP4', '4K MP4', '4K MOV']),
  thumbnailUrl: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .regex(THUMBNAIL_URL_REGEX, 'Thumbnail must be a local /images/ path or HTTPS URL'),
});

export function parseDurationToSeconds(duration: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(duration.trim());
  if (!match) return 180;
  const mins = Number.parseInt(match[1], 10);
  const secs = Number.parseInt(match[2], 10);
  return Math.max(1, Math.min(86400, mins * 60 + secs));
}

export function formatSecondsToTime(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const m = String(Math.floor(clamped / 60)).padStart(2, '0');
  const s = String(clamped % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function slugifyVideoId(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 8);
  return `${base || 'video'}-${suffix}`.slice(0, 128);
}

export function formatTotalSize(videos: VideoItem[]): string {
  const totalMb = videos.reduce((sum, v) => sum + (Number.isFinite(v.sizeMb) ? v.sizeMb : 0), 0);
  if (totalMb >= 1000) {
    return `${(totalMb / 1024).toFixed(2)} GB total`;
  }
  return `${Math.round(totalMb)} MB total`;
}

export function formatTodayLabel(): string {
  return new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export const THUMBNAIL_PRESETS = [
  { label: 'Kyoto Mist', url: '/images/thumb_kyoto_mist.jpg' },
  { label: 'Coastal Drone', url: '/images/thumb_coastal_drone.jpg' },
  { label: 'Ceramic Studio', url: '/images/thumb_ceramic_studio.jpg' },
  { label: 'Alpine Train', url: '/images/thumb_alpine_train.jpg' },
];

export const SEED_VIDEOS: Omit<VideoItem, 'ownerId' | 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'kyoto-mist-4k',
    title: 'Morning Mist in Kyoto',
    fileName: 'kyoto_mist_4k_master.mp4',
    duration: '04:18',
    durationSec: 258,
    sizeMb: 428,
    resolution: '4K MP4',
    thumbnailUrl: '/images/thumb_kyoto_mist.jpg',
    status: 'published',
    uploadedLabel: 'Dec 22, 2026',
  },
  {
    id: 'coastal-drone-4k',
    title: 'Coastal Drone Study',
    fileName: 'coastal_drone_4k_master.mp4',
    duration: '03:42',
    durationSec: 222,
    sizeMb: 312,
    resolution: '4K MP4',
    thumbnailUrl: '/images/thumb_coastal_drone.jpg',
    status: 'published',
    uploadedLabel: 'Dec 20, 2026',
  },
  {
    id: 'stoneware-wheel-4k',
    title: 'Stoneware Wheel Session',
    fileName: 'stoneware_wheel_4k_master.mp4',
    duration: '06:15',
    durationSec: 375,
    sizeMb: 584,
    resolution: '4K MP4',
    thumbnailUrl: '/images/thumb_ceramic_studio.jpg',
    status: 'published',
    uploadedLabel: 'Dec 18, 2026',
  },
  {
    id: 'bernina-valley-4k',
    title: 'Bernina Valley Crossing',
    fileName: 'bernina_valley_4k_master.mp4',
    duration: '02:54',
    durationSec: 174,
    sizeMb: 246,
    resolution: '4K MP4',
    thumbnailUrl: '/images/thumb_alpine_train.jpg',
    status: 'published',
    uploadedLabel: 'Dec 15, 2026',
  },
];
