export type DownloadStatus = 'idle' | 'downloading' | 'paused' | 'completed';

export interface VideoItem {
  id: number;
  title: string;
  duration: string;
  durationSeconds: number;
  sizeMB: number;
  format: string;
  resolution: string;
  location: string;
  filmmaker: string;
  description: string;
  thumbnail: string;
  initialStatus: DownloadStatus;
  initialProgress: number;
  accentTone: string;
}

export interface VideoDownloadState {
  status: DownloadStatus;
  progress: number;
  savedAt?: string;
}

export type DownloadStateMap = Record<number, VideoDownloadState>;

export const VIDEO_CATALOG: VideoItem[] = [
  {
    id: 1,
    title: 'Morning Mist in Kyoto',
    duration: '04:18',
    durationSeconds: 258,
    sizeMB: 428,
    format: '4K MP4',
    resolution: '3840 × 2160 · 24 fps',
    location: 'Arashiyama, Kyoto',
    filmmaker: 'Kenji Takahashi',
    description:
      'Quiet dawn light filtering through cypress and bamboo groves surrounding a cedar pavilion.',
    thumbnail: '/images/thumb_kyoto_mist.jpg',
    initialStatus: 'downloading',
    initialProgress: 68,
    accentTone: 'from-[#183828] via-[#274b38] to-[#0f2218]',
  },
  {
    id: 2,
    title: 'Coastal Drone Study',
    duration: '03:42',
    durationSeconds: 222,
    sizeMB: 312,
    format: '4K MP4',
    resolution: '3840 × 2160 · 30 fps',
    location: 'Faroe Ridge, North Atlantic',
    filmmaker: 'Freja Lindholm',
    description:
      'High-altitude ridge tracking over basalt sea cliffs and cold emerald surf at low morning tide.',
    thumbnail: '/images/thumb_coastal_drone.jpg',
    initialStatus: 'completed',
    initialProgress: 100,
    accentTone: 'from-[#14373c] via-[#1f5359] to-[#0d2226]',
  },
  {
    id: 3,
    title: 'Stoneware Wheel Session',
    duration: '06:15',
    durationSeconds: 375,
    sizeMB: 584,
    format: '4K MP4',
    resolution: '3840 × 2160 · 24 fps',
    location: 'Portland, Oregon',
    filmmaker: 'Hannah Sato',
    description:
      'Close-range daylight study of throwing and trimming a speckled stoneware vessel from wet clay.',
    thumbnail: '/images/thumb_ceramic_studio.jpg',
    initialStatus: 'idle',
    initialProgress: 0,
    accentTone: 'from-[#3a362f] via-[#544d43] to-[#23201b]',
  },
  {
    id: 4,
    title: 'Bernina Valley Crossing',
    duration: '02:54',
    durationSeconds: 174,
    sizeMB: 246,
    format: '4K MP4',
    resolution: '3840 × 2160 · 60 fps',
    location: 'Graubünden, Switzerland',
    filmmaker: 'Lukas Meyer',
    description:
      'A crimson mountain express threading a limestone viaduct above glacial meadows and pine slopes.',
    thumbnail: '/images/thumb_alpine_train.jpg',
    initialStatus: 'idle',
    initialProgress: 0,
    accentTone: 'from-[#223d2d] via-[#345943] to-[#15261c]',
  },
];

export function buildInitialDownloadState(): DownloadStateMap {
  return VIDEO_CATALOG.reduce<DownloadStateMap>((acc, video) => {
    acc[video.id] = {
      status: video.initialStatus,
      progress: video.initialProgress,
      savedAt:
        video.initialStatus === 'completed' ? 'Saved today' : undefined,
    };
    return acc;
  }, {});
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatStorageSize(mb: number): string {
  if (mb >= 1000) {
    return `${(mb / 1000).toFixed(2)} GB`;
  }
  return `${Math.round(mb)} MB`;
}
