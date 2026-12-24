'use client';

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  SEED_VIDEOS,
  SubscriptionPlan,
  UserDownload,
  UserProfile,
  VideoItem,
  VideoStatus,
  parseDurationToSeconds,
  videoInputSchema,
  formatTodayLabel,
} from './types';

export function isQuotaError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return msg.toLowerCase().includes('quota exceeded');
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return snap.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureUserProfile(
  user: User,
  overrides?: { displayName?: string; phone?: string; plan?: SubscriptionPlan }
): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  try {
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }

    const chosenPlan: SubscriptionPlan = overrides?.plan ?? 'none';
    const planStatus: 'inactive' | 'active' = chosenPlan === 'none' ? 'inactive' : 'active';
    const displayName = (
      overrides?.displayName ||
      user.displayName ||
      user.email?.split('@')[0] ||
      'ReelLeaf Member'
    )
      .trim()
      .slice(0, 100);
    const email = (user.email || '').trim().slice(0, 150);
    const phone = (overrides?.phone || '').trim().slice(0, 32);

    const payload = {
      uid: user.uid,
      displayName,
      email,
      ...(phone ? { phone } : {}),
      plan: chosenPlan,
      planStatus,
      emailVerified: Boolean(user.emailVerified),
      authProvider: 'google' as const,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(ref, payload);
    return {
      uid: payload.uid,
      displayName: payload.displayName,
      email: payload.email,
      ...(phone ? { phone } : {}),
      plan: payload.plan,
      planStatus: payload.planStatus,
      emailVerified: payload.emailVerified,
      authProvider: payload.authProvider,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserPlan(uid: string, plan: SubscriptionPlan): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      plan,
      planStatus: plan === 'none' ? 'inactive' : 'active',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listVideos(isAdmin: boolean): Promise<VideoItem[]> {
  const path = 'videos';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(50))
      : query(collection(db, path), where('status', '==', 'published'), limit(50));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({ ...(d.data() as VideoItem), id: d.id }));
    return items.sort((a, b) => {
      const aTime = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      const bTime = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      return bTime - aTime;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function seedInitialCatalog(ownerId: string): Promise<void> {
  const path = 'videos';
  try {
    const batch = writeBatch(db);
    for (const item of SEED_VIDEOS) {
      const ref = doc(db, 'videos', item.id);
      batch.set(ref, {
        ...item,
        ownerId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface CreateVideoInput {
  id: string;
  title: string;
  fileName: string;
  duration: string;
  sizeMb: number;
  resolution: '1080p MP4' | '4K MP4' | '4K MOV';
  thumbnailUrl: string;
  status?: VideoStatus;
}

export async function createVideo(input: CreateVideoInput, ownerId: string): Promise<VideoItem> {
  const parsed = videoInputSchema.parse({
    title: input.title,
    fileName: input.fileName,
    duration: input.duration,
    sizeMb: Math.max(1, Math.round(input.sizeMb)),
    resolution: input.resolution,
    thumbnailUrl: input.thumbnailUrl,
  });

  const durationSec = parseDurationToSeconds(parsed.duration);
  const uploadedLabel = formatTodayLabel();
  const status: VideoStatus = input.status ?? 'published';
  const path = `videos/${input.id}`;

  try {
    const ref = doc(db, 'videos', input.id);
    await setDoc(ref, {
      id: input.id,
      title: parsed.title,
      fileName: parsed.fileName,
      duration: parsed.duration,
      durationSec,
      sizeMb: parsed.sizeMb,
      resolution: parsed.resolution,
      thumbnailUrl: parsed.thumbnailUrl,
      status,
      ownerId,
      uploadedLabel,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: input.id,
      title: parsed.title,
      fileName: parsed.fileName,
      duration: parsed.duration,
      durationSec,
      sizeMb: parsed.sizeMb,
      resolution: parsed.resolution,
      thumbnailUrl: parsed.thumbnailUrl,
      status,
      ownerId,
      uploadedLabel,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateVideoDetails(
  id: string,
  patch: {
    title: string;
    duration: string;
    resolution: '1080p MP4' | '4K MP4' | '4K MOV';
    thumbnailUrl: string;
    fileName: string;
    sizeMb: number;
  }
): Promise<void> {
  const parsed = videoInputSchema.parse({
    title: patch.title,
    fileName: patch.fileName,
    duration: patch.duration,
    sizeMb: Math.max(1, Math.round(patch.sizeMb)),
    resolution: patch.resolution,
    thumbnailUrl: patch.thumbnailUrl,
  });
  const path = `videos/${id}`;
  try {
    await updateDoc(doc(db, 'videos', id), {
      title: parsed.title,
      fileName: parsed.fileName,
      duration: parsed.duration,
      durationSec: parseDurationToSeconds(parsed.duration),
      sizeMb: parsed.sizeMb,
      resolution: parsed.resolution,
      thumbnailUrl: parsed.thumbnailUrl,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteVideoById(id: string): Promise<void> {
  const path = `videos/${id}`;
  try {
    await deleteDoc(doc(db, 'videos', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function listUserDownloads(uid: string): Promise<Record<string, UserDownload>> {
  const path = `users/${uid}/downloads`;
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    const map: Record<string, UserDownload> = {};
    snap.docs.forEach((d) => {
      const data = d.data() as UserDownload;
      map[d.id] = { ...data, videoId: d.id };
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserDownloadProgress(
  uid: string,
  videoId: string,
  progress: number,
  status: 'downloading' | 'completed',
  isExistingRecord: boolean
): Promise<void> {
  const safeProgress = Math.max(0, Math.min(100, Math.round(progress)));
  const path = `users/${uid}/downloads/${videoId}`;
  try {
    const ref = doc(db, 'users', uid, 'downloads', videoId);
    if (!isExistingRecord) {
      await setDoc(ref, {
        videoId,
        userId: uid,
        progress: safeProgress,
        status,
        savedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        progress: safeProgress,
        status,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
