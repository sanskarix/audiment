'use client';

import { getIdToken } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { normalizeDepartment } from '@/lib/departments';
import {
  calculateAuditScore,
  QuestionType,
  ScoreInputQuestion,
  Severity,
} from '@/lib/scoring';

export const LOCAL_PHOTO_PREFIX = 'local-photo://';
const DB_NAME = 'audiment-offline-v1';
const DB_VERSION = 1;
const STORE_DRAFTS = 'drafts';
const STORE_PHOTOS = 'photos';
const MAX_UPLOAD_BYTES = 950 * 1024; // Stay safely under /api/upload's 1MB limit

export interface OfflineQuestion {
  id: string;
  questionText: string;
  questionType: 'yes_no' | 'rating';
  severity: 'low' | 'medium' | 'critical';
  requiresPhoto: boolean;
  criticalDeadlineHours?: number;
  order: number;
}

export interface OfflineResponse {
  answer: string;
  score: number;
  notes: string;
  photoUrls: string[];
}

export interface OfflineAuditSnapshot {
  id: string;
  locationId: string;
  locationName: string;
  assignedManagerId?: string;
  templateId: string;
  templateTitle?: string;
  templateCategory?: string;
  organizationId: string;
}

export interface PendingSubmission {
  latitude: number;
  longitude: number;
  locationCaptured: boolean;
  submittedAtClient: number;
}

export type DraftSyncStatus =
  | 'draft'
  | 'pending_sync'
  | 'syncing'
  | 'sync_error';

export interface OfflineDraft {
  auditId: string;
  auditorId: string;
  organizationId: string;
  auditSnapshot: OfflineAuditSnapshot;
  questionsSnapshot: OfflineQuestion[];
  responses: Record<string, OfflineResponse>;
  currentIndex: number;
  updatedAt: number;
  syncStatus: DraftSyncStatus;
  needsDraftSync: boolean;
  pendingSubmission: PendingSubmission | null;
  lastError: string | null;
  lastErrorCode: string | null;
}

export type PhotoSyncStatus = 'pending' | 'uploading' | 'uploaded' | 'failed';

export interface QueuedPhoto {
  id: string;
  auditId: string;
  questionId: string;
  auditorId: string;
  blob: Blob;
  mimeType: string;
  createdAt: number;
  status: PhotoSyncStatus;
  remoteUrl: string | null;
  errorMessage: string | null;
  errorCode: string | null;
}

export interface OfflineSyncSummary {
  drafts: OfflineDraft[];
  photos: QueuedPhoto[];
  pendingPhotosCount: number;
  pendingAuditsCount: number;
  draftWithChangesCount: number;
  errorCount: number;
  isSyncing: boolean;
  lastError: string | null;
}

export type OfflineSyncEvent =
  | { type: 'state_changed' }
  | {
      type: 'photo_uploaded';
      auditId: string;
      questionId: string;
      localRef: string;
      remoteUrl: string;
    }
  | { type: 'audit_synced'; auditId: string; wasFinal: boolean };

type Listener = (event: OfflineSyncEvent) => void;

const listeners = new Set<Listener>();
let activeSyncPromise: Promise<void> | null = null;
let syncingFlag = false;

export function isLocalPhotoRef(value: string): boolean {
  return value.startsWith(LOCAL_PHOTO_PREFIX);
}

export function makeLocalPhotoRef(photoId: string): string {
  return `${LOCAL_PHOTO_PREFIX}${photoId}`;
}

export function extractLocalPhotoId(ref: string): string {
  return ref.slice(LOCAL_PHOTO_PREFIX.length);
}

export function subscribeOfflineSync(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function emitEvent(event: OfflineSyncEvent) {
  listeners.forEach((listener) => {
    try {
      listener(event);
    } catch (err) {
      console.error('[OfflineSync] Listener error:', err);
    }
  });
}

export function isOfflineSyncCurrentlyRunning(): boolean {
  return syncingFlag;
}

// ─── IndexedDB Helpers ──────────────────────────────────────────────────────

function isIndexedDbSupported(): boolean {
  return typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
}

function openOfflineDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (!isIndexedDbSupported()) {
      reject(new Error('IndexedDB is not supported in this environment.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_DRAFTS)) {
        const draftStore = database.createObjectStore(STORE_DRAFTS, {
          keyPath: 'auditId',
        });
        draftStore.createIndex('auditorId', 'auditorId', { unique: false });
      }
      if (!database.objectStoreNames.contains(STORE_PHOTOS)) {
        const photoStore = database.createObjectStore(STORE_PHOTOS, {
          keyPath: 'id',
        });
        photoStore.createIndex('auditId', 'auditId', { unique: false });
        photoStore.createIndex('auditorId', 'auditorId', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('Failed to open offline database.'));
  });
}

function idbRequest<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function idbTransactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
  });
}

// ─── Draft Operations ───────────────────────────────────────────────────────

export async function getOfflineDraft(
  auditId: string
): Promise<OfflineDraft | null> {
  if (!isIndexedDbSupported()) return null;
  const database = await openOfflineDb();
  try {
    const tx = database.transaction(STORE_DRAFTS, 'readonly');
    const result = await idbRequest(tx.objectStore(STORE_DRAFTS).get(auditId));
    return (result as OfflineDraft | undefined) ?? null;
  } finally {
    database.close();
  }
}

export async function getOfflineDraftsForAuditor(
  auditorId: string
): Promise<OfflineDraft[]> {
  if (!isIndexedDbSupported()) return [];
  const database = await openOfflineDb();
  try {
    const tx = database.transaction(STORE_DRAFTS, 'readonly');
    const index = tx.objectStore(STORE_DRAFTS).index('auditorId');
    const results = await idbRequest(index.getAll(auditorId));
    return (results as OfflineDraft[]) || [];
  } finally {
    database.close();
  }
}

export async function saveOfflineDraft(draft: OfflineDraft): Promise<void> {
  if (!isIndexedDbSupported()) return;
  const database = await openOfflineDb();
  try {
    const tx = database.transaction(STORE_DRAFTS, 'readwrite');
    tx.objectStore(STORE_DRAFTS).put(draft);
    await idbTransactionDone(tx);
  } finally {
    database.close();
  }
  emitEvent({ type: 'state_changed' });
}

export async function deleteOfflineDraft(auditId: string): Promise<void> {
  if (!isIndexedDbSupported()) return;
  const database = await openOfflineDb();
  try {
    const tx = database.transaction([STORE_DRAFTS, STORE_PHOTOS], 'readwrite');
    tx.objectStore(STORE_DRAFTS).delete(auditId);

    const photoStore = tx.objectStore(STORE_PHOTOS);
    const index = photoStore.index('auditId');
    const photos = (await idbRequest(index.getAll(auditId))) as QueuedPhoto[];
    for (const p of photos) {
      photoStore.delete(p.id);
    }

    await idbTransactionDone(tx);
  } finally {
    database.close();
  }
  emitEvent({ type: 'state_changed' });
}

/**
 * Replaces a `local-photo://<id>` reference with its uploaded Cloudinary URL
 * inside the stored draft without clobbering concurrent answer/note edits.
 */
async function replacePhotoRefInDraft(
  auditId: string,
  localRef: string,
  remoteUrl: string
): Promise<void> {
  if (!isIndexedDbSupported()) return;
  const database = await openOfflineDb();
  try {
    const tx = database.transaction(STORE_DRAFTS, 'readwrite');
    const store = tx.objectStore(STORE_DRAFTS);
    const existing = (await idbRequest(store.get(auditId))) as
      | OfflineDraft
      | undefined;

    if (existing) {
      let changed = false;
      const updatedResponses: Record<string, OfflineResponse> = {};
      for (const [qId, resp] of Object.entries(existing.responses)) {
        if (resp.photoUrls.includes(localRef)) {
          changed = true;
          updatedResponses[qId] = {
            ...resp,
            photoUrls: resp.photoUrls.map((u) =>
              u === localRef ? remoteUrl : u
            ),
          };
        } else {
          updatedResponses[qId] = resp;
        }
      }

      if (changed) {
        store.put({
          ...existing,
          responses: updatedResponses,
          updatedAt: Date.now(),
        });
      }
    }

    await idbTransactionDone(tx);
  } finally {
    database.close();
  }
}

// ─── Photo Queue Operations ─────────────────────────────────────────────────

export async function compressVideoFrameToJpegBlob(
  video: HTMLVideoElement,
  mirrorHorizontal: boolean
): Promise<Blob> {
  const maxDimension = 1440;
  let width = video.videoWidth;
  let height = video.videoHeight;

  if (Math.max(width, height) > maxDimension) {
    const scale = maxDimension / Math.max(width, height);
    width = Math.round(width * scale);
    height = Math.round(height * scale);
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image canvas context.');
  }

  if (mirrorHorizontal) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, width, height);

  const encode = (quality: number): Promise<Blob> =>
    new Promise((resolve, reject) => {
      canvas.toBlob(
        (b) => {
          if (!b) reject(new Error('Canvas produced an empty image blob.'));
          else resolve(b);
        },
        'image/jpeg',
        quality
      );
    });

  for (const quality of [0.85, 0.72, 0.58, 0.45]) {
    const blob = await encode(quality);
    if (blob.size <= MAX_UPLOAD_BYTES) {
      return blob;
    }
  }

  // Fallback: downscale further if still above limit
  const fallbackCanvas = document.createElement('canvas');
  fallbackCanvas.width = Math.round(width * 0.7);
  fallbackCanvas.height = Math.round(height * 0.7);
  const fCtx = fallbackCanvas.getContext('2d');
  if (fCtx) {
    fCtx.drawImage(canvas, 0, 0, fallbackCanvas.width, fallbackCanvas.height);
    const smaller = await new Promise<Blob | null>((resolve) =>
      fallbackCanvas.toBlob((b) => resolve(b), 'image/jpeg', 0.7)
    );
    if (smaller) return smaller;
  }

  return encode(0.45);
}

export async function queuePhotoLocally(params: {
  auditId: string;
  questionId: string;
  auditorId: string;
  blob: Blob;
}): Promise<{ photoId: string; localRef: string }> {
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  const photoId = `photo_${Date.now()}_${randomSuffix}`;
  const record: QueuedPhoto = {
    id: photoId,
    auditId: params.auditId,
    questionId: params.questionId,
    auditorId: params.auditorId,
    blob: params.blob,
    mimeType: params.blob.type || 'image/jpeg',
    createdAt: Date.now(),
    status: 'pending',
    remoteUrl: null,
    errorMessage: null,
    errorCode: null,
  };

  const database = await openOfflineDb();
  try {
    const tx = database.transaction(STORE_PHOTOS, 'readwrite');
    tx.objectStore(STORE_PHOTOS).put(record);
    await idbTransactionDone(tx);
  } finally {
    database.close();
  }

  emitEvent({ type: 'state_changed' });
  return { photoId, localRef: makeLocalPhotoRef(photoId) };
}

export async function getQueuedPhoto(
  photoId: string
): Promise<QueuedPhoto | null> {
  if (!isIndexedDbSupported()) return null;
  const database = await openOfflineDb();
  try {
    const tx = database.transaction(STORE_PHOTOS, 'readonly');
    const result = await idbRequest(tx.objectStore(STORE_PHOTOS).get(photoId));
    return (result as QueuedPhoto | undefined) ?? null;
  } finally {
    database.close();
  }
}

export async function getQueuedPhotosForAuditor(
  auditorId: string
): Promise<QueuedPhoto[]> {
  if (!isIndexedDbSupported()) return [];
  const database = await openOfflineDb();
  try {
    const tx = database.transaction(STORE_PHOTOS, 'readonly');
    const index = tx.objectStore(STORE_PHOTOS).index('auditorId');
    const results = await idbRequest(index.getAll(auditorId));
    return (results as QueuedPhoto[]) || [];
  } finally {
    database.close();
  }
}

export async function removeQueuedPhotoIfLocal(ref: string): Promise<void> {
  if (!isLocalPhotoRef(ref) || !isIndexedDbSupported()) return;
  const photoId = extractLocalPhotoId(ref);
  const database = await openOfflineDb();
  try {
    const tx = database.transaction(STORE_PHOTOS, 'readwrite');
    tx.objectStore(STORE_PHOTOS).delete(photoId);
    await idbTransactionDone(tx);
  } finally {
    database.close();
  }
  emitEvent({ type: 'state_changed' });
}

async function updateQueuedPhoto(photo: QueuedPhoto): Promise<void> {
  if (!isIndexedDbSupported()) return;
  const database = await openOfflineDb();
  try {
    const tx = database.transaction(STORE_PHOTOS, 'readwrite');
    tx.objectStore(STORE_PHOTOS).put(photo);
    await idbTransactionDone(tx);
  } finally {
    database.close();
  }
}

async function deleteQueuedPhoto(photoId: string): Promise<void> {
  if (!isIndexedDbSupported()) return;
  const database = await openOfflineDb();
  try {
    const tx = database.transaction(STORE_PHOTOS, 'readwrite');
    tx.objectStore(STORE_PHOTOS).delete(photoId);
    await idbTransactionDone(tx);
  } finally {
    database.close();
  }
}

// ─── Summary Helper ─────────────────────────────────────────────────────────

export async function getOfflineSyncSummary(
  auditorId: string
): Promise<OfflineSyncSummary> {
  const [drafts, photos] = await Promise.all([
    getOfflineDraftsForAuditor(auditorId),
    getQueuedPhotosForAuditor(auditorId),
  ]);

  const activePhotos = photos.filter((p) => p.status !== 'uploaded');
  const pendingAudits = drafts.filter(
    (d) => d.syncStatus === 'pending_sync' || d.syncStatus === 'syncing'
  );
  const errorDrafts = drafts.filter((d) => d.syncStatus === 'sync_error');
  const errorPhotos = activePhotos.filter(
    (p) => p.status === 'failed' && isHardErrorCode(p.errorCode)
  );
  const draftsWithChanges = drafts.filter(
    (d) => d.syncStatus === 'draft' && d.needsDraftSync
  );

  const firstError =
    errorDrafts[0]?.lastError || errorPhotos[0]?.errorMessage || null;

  return {
    drafts,
    photos: activePhotos,
    pendingPhotosCount: activePhotos.length,
    pendingAuditsCount: pendingAudits.length,
    draftWithChangesCount: draftsWithChanges.length,
    errorCount: errorDrafts.length + errorPhotos.length,
    isSyncing: syncingFlag,
    lastError: firstError,
  };
}

function isHardErrorCode(code: string | null): boolean {
  return (
    code === 'LIMIT_PHOTOS' ||
    code === 'FEATURE_PAID' ||
    code === 'FILE_TOO_LARGE'
  );
}

export function isLikelyNetworkError(err: unknown): boolean {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return true;
  if (!err) return false;
  const message =
    err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  const code = (err as { code?: string })?.code?.toLowerCase() || '';
  return (
    err instanceof TypeError ||
    message.includes('network') ||
    message.includes('failed to fetch') ||
    message.includes('offline') ||
    message.includes('unavailable') ||
    message.includes('timeout') ||
    code === 'unavailable' ||
    code === 'deadline-exceeded'
  );
}

// ─── Shared Firestore Commit + Notifications ────────────────────────────────

async function resolveDepartmentManagerId(params: {
  orgId: string;
  locationId: string;
  department: string;
  fallbackManagerId?: string;
}): Promise<string | undefined> {
  const { orgId, locationId, department, fallbackManagerId } = params;
  if (!department || !orgId || !locationId) return fallbackManagerId;

  try {
    const locSnap = await getDoc(doc(db, 'locations', locationId));
    const locData = locSnap.exists() ? locSnap.data() : null;
    const assignedIds: string[] = Array.isArray(locData?.assignedManagerIds)
      ? locData.assignedManagerIds
      : locData?.assignedManagerId
        ? [locData.assignedManagerId]
        : [];

    if (assignedIds.length === 0) return fallbackManagerId;

    const managersSnap = await getDocs(
      query(
        collection(db, 'users'),
        where('organizationId', '==', orgId),
        where('role', '==', 'MANAGER')
      )
    );

    const matching = managersSnap.docs.find((d) => {
      const data = d.data();
      if (data.isActive === false) return false;
      if (!assignedIds.includes(d.id)) return false;
      const depts: string[] = Array.isArray(data.departments)
        ? data.departments.map((v: string) => normalizeDepartment(v))
        : [];
      return depts.includes(department);
    });

    return matching ? matching.id : fallbackManagerId;
  } catch {
    return fallbackManagerId;
  }
}

export async function commitAuditToFirestore(params: {
  auditId: string;
  uid: string;
  orgId: string;
  auditSnapshot: OfflineAuditSnapshot;
  questions: OfflineQuestion[];
  responses: Record<string, OfflineResponse>;
  isFinal: boolean;
  location?: {
    latitude: number;
    longitude: number;
    locationCaptured: boolean;
  };
}): Promise<void> {
  const {
    auditId,
    uid,
    orgId,
    auditSnapshot,
    questions,
    responses,
    isFinal,
    location,
  } = params;

  const batch = writeBatch(db);

  const scoringInput: ScoreInputQuestion[] = questions.map((q) => ({
    questionId: q.id,
    questionText: q.questionText,
    questionType: q.questionType as QuestionType,
    severity: (q.severity || 'medium') as Severity,
    answer:
      q.questionType === 'yes_no'
        ? responses[q.id]?.answer === 'yes'
          ? 'Yes'
          : responses[q.id]?.answer === 'no'
            ? 'No'
            : null
        : (responses[q.id]?.score ?? null),
  }));

  const scoreResult = calculateAuditScore(scoringInput);

  if (isFinal) {
    console.log(
      'AUDIT SCORING TRACE:',
      JSON.stringify(
        {
          auditId,
          locationName: auditSnapshot.locationName,
          ...scoreResult,
        },
        null,
        2
      )
    );
  }

  const hasAnyCriticalFailure =
    isFinal && scoreResult.trace.some((t) => t.isCriticalFailure);

  let effectiveDepartment = auditSnapshot.templateCategory
    ? normalizeDepartment(auditSnapshot.templateCategory)
    : 'general';

  if (hasAnyCriticalFailure && !auditSnapshot.templateCategory && auditSnapshot.templateId) {
    try {
      const tplSnap = await getDoc(doc(db, 'auditTemplates', auditSnapshot.templateId));
      if (tplSnap.exists() && tplSnap.data()?.category) {
        effectiveDepartment = normalizeDepartment(tplSnap.data().category);
      }
    } catch {
      // Fallback to 'general'
    }
  }

  const routedManagerId = hasAnyCriticalFailure
    ? await resolveDepartmentManagerId({
        orgId: orgId || auditSnapshot.organizationId,
        locationId: auditSnapshot.locationId,
        department: effectiveDepartment,
        fallbackManagerId: auditSnapshot.assignedManagerId,
      })
    : auditSnapshot.assignedManagerId;

  Object.entries(responses).forEach(([qId, r]) => {
    const q = questions.find((question) => question.id === qId);
    if (!q) return;

    const traceItem = scoreResult.trace.find((t) => t.questionId === qId);
    const responseRef = doc(db, 'auditResponses', `${auditId}_${qId}`);
    batch.set(responseRef, {
      auditId,
      organizationId: orgId || auditSnapshot.organizationId,
      questionId: qId,
      questionText: q.questionText,
      questionType: q.questionType,
      answer: r.answer,
      score: r.score,
      severity: q.severity,
      auditorId: uid,
      locationId: auditSnapshot.locationId,
      photoUrls: r.photoUrls.filter((u) => !isLocalPhotoRef(u)),
      notes: r.notes,
      submittedAt: serverTimestamp(),
      isCriticalFailure: traceItem?.isCriticalFailure ?? false,
    });

    if (isFinal && traceItem?.isCriticalFailure) {
      const deadlineHours =
        typeof q.criticalDeadlineHours === 'number' && q.criticalDeadlineHours > 0
          ? q.criticalDeadlineHours
          : 48;
      const caData = {
        auditId,
        questionId: qId,
        questionText: q.questionText,
        locationId: auditSnapshot.locationId,
        locationName: auditSnapshot.locationName,
        organizationId: orgId || auditSnapshot.organizationId,
        assignedManagerId: routedManagerId,
        department: effectiveDepartment,
        description:
          r.notes || `Critical Failure detected: ${q.questionText}`,
        severity: q.severity,
        status: 'open',
        reminderSent: false,
        deadlineHours,
        deadline: Timestamp.fromDate(
          new Date(Date.now() + deadlineHours * 60 * 60 * 1000)
        ),
        createdAt: serverTimestamp(),
      };
      const caRef = doc(collection(db, 'correctiveActions'));
      batch.set(caRef, caData);
    }
  });

  const auditRef = doc(db, 'audits', auditId);
  const updateData: Record<string, any> = {
    updatedAt: serverTimestamp(),
  };

  if (isFinal) {
    updateData.status = 'completed';
    updateData.finalScore = scoreResult.finalScore;
    updateData.scorePercentage = scoreResult.finalScore;
    updateData.grade = scoreResult.grade;
    updateData.hasCriticalFailure = scoreResult.hasCriticalFailure;
    updateData.criticalFailureCount = scoreResult.criticalFailureCount;
    updateData.scoringVersion = scoreResult.scoringVersion;
    updateData.scoringTrace = scoreResult.trace;
    updateData.weightedEarned = scoreResult.weightedEarned;
    updateData.weightedMax = scoreResult.weightedMax;
    updateData.completedAt = serverTimestamp();

    if (location) {
      updateData.latitude = location.latitude;
      updateData.longitude = location.longitude;
      updateData.locationCaptured = location.locationCaptured;
    }
  } else {
    updateData.status = 'in_progress';
  }

  batch.update(auditRef, updateData);
  await batch.commit();

  if (isFinal && updateData.scorePercentage < 60) {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        const idToken = await getIdToken(currentUser);
        fetch('/api/audit/submit-notifications', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            auditId,
            scorePercentage: updateData.scorePercentage,
            locationId: auditSnapshot.locationId,
            locationName: auditSnapshot.locationName,
            assignedManagerId: auditSnapshot.assignedManagerId,
            organizationId: orgId || auditSnapshot.organizationId,
          }),
        })
          .then((res) => {
            if (!res.ok) {
              console.warn(
                '[AuditSubmission] Notification job responded with non-OK status:',
                res.status
              );
            }
          })
          .catch((err) =>
            console.warn(
              '[AuditSubmission] Notification job failed (non-blocking):',
              err
            )
          );
      }
    } catch (notifErr) {
      console.warn(
        '[AuditSubmission] Could not dispatch notification job:',
        notifErr
      );
    }
  }
}

// ─── Photo Upload Worker ────────────────────────────────────────────────────

async function uploadQueuedPhoto(photo: QueuedPhoto): Promise<{
  ok: boolean;
  remoteUrl?: string;
  hardError?: boolean;
  errorMessage?: string;
  errorCode?: string | null;
}> {
  if (!auth.currentUser) {
    return {
      ok: false,
      errorMessage: 'Sign in required before syncing photos.',
      errorCode: 'AUTH_REQUIRED',
    };
  }

  await updateQueuedPhoto({
    ...photo,
    status: 'uploading',
    errorMessage: null,
    errorCode: null,
  });
  emitEvent({ type: 'state_changed' });

  const attemptUpload = async (forceRefreshToken: boolean) => {
    const idToken = await getIdToken(auth.currentUser!, forceRefreshToken);
    const formData = new FormData();
    formData.append('file', photo.blob, `${photo.id}.jpg`);

    return fetch('/api/upload', {
      method: 'POST',
      body: formData,
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
    });
  };

  try {
    let response = await attemptUpload(false);
    if (response.status === 401) {
      response = await attemptUpload(true);
    }

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const code =
        errData.code || (response.status === 413 ? 'FILE_TOO_LARGE' : null);
      const message =
        errData.error || `Upload failed with status ${response.status}`;
      const hardError = response.status === 403 || response.status === 413;

      await updateQueuedPhoto({
        ...photo,
        status: 'failed',
        errorMessage: message,
        errorCode: code,
      });
      emitEvent({ type: 'state_changed' });

      return { ok: false, hardError, errorMessage: message, errorCode: code };
    }

    const data = await response.json();
    const remoteUrl = data.url as string;
    const localRef = makeLocalPhotoRef(photo.id);

    await replacePhotoRefInDraft(photo.auditId, localRef, remoteUrl);
    await deleteQueuedPhoto(photo.id);

    emitEvent({
      type: 'photo_uploaded',
      auditId: photo.auditId,
      questionId: photo.questionId,
      localRef,
      remoteUrl,
    });
    emitEvent({ type: 'state_changed' });

    return { ok: true, remoteUrl };
  } catch (err: any) {
    const message = err?.message || 'Network unavailable';
    await updateQueuedPhoto({
      ...photo,
      status: 'failed',
      errorMessage: message,
      errorCode: 'NETWORK',
    });
    emitEvent({ type: 'state_changed' });
    return { ok: false, errorMessage: message, errorCode: 'NETWORK' };
  }
}

// ─── Main Sync Orchestrator ─────────────────────────────────────────────────

export async function syncAllForAuditor(
  auditorId: string,
  options: { includeHardErrors?: boolean; onlyAuditId?: string } = {}
): Promise<void> {
  if (!isIndexedDbSupported() || !auditorId) return;
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;

  if (activeSyncPromise) {
    return activeSyncPromise;
  }

  activeSyncPromise = (async () => {
    syncingFlag = true;
    emitEvent({ type: 'state_changed' });

    try {
      const allPhotos = await getQueuedPhotosForAuditor(auditorId);
      const photosToUpload = allPhotos.filter((p) => {
        if (options.onlyAuditId && p.auditId !== options.onlyAuditId) {
          return false;
        }
        if (p.status === 'uploaded') return false;
        if (
          p.status === 'failed' &&
          isHardErrorCode(p.errorCode) &&
          !options.includeHardErrors
        ) {
          return false;
        }
        return true;
      });

      const failedAuditIds = new Set<string>();
      const hardErrorByAudit = new Map<
        string,
        { message: string; code: string | null }
      >();

      for (const photo of photosToUpload) {
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          failedAuditIds.add(photo.auditId);
          break;
        }

        const result = await uploadQueuedPhoto(photo);
        if (!result.ok) {
          failedAuditIds.add(photo.auditId);
          if (result.hardError) {
            hardErrorByAudit.set(photo.auditId, {
              message: result.errorMessage || 'Photo upload blocked.',
              code: result.errorCode ?? null,
            });
          }
        }
      }

      // Now sync drafts/submissions whose photos are all resolved
      const drafts = await getOfflineDraftsForAuditor(auditorId);
      for (const draft of drafts) {
        if (options.onlyAuditId && draft.auditId !== options.onlyAuditId) {
          continue;
        }
        if (
          draft.syncStatus === 'sync_error' &&
          isHardErrorCode(draft.lastErrorCode) &&
          !options.includeHardErrors
        ) {
          continue;
        }

        // Record hard photo errors on the draft so UI surfaces them clearly
        const hardPhotoErr = hardErrorByAudit.get(draft.auditId);
        if (hardPhotoErr) {
          await saveOfflineDraft({
            ...draft,
            syncStatus: 'sync_error',
            lastError: hardPhotoErr.message,
            lastErrorCode: hardPhotoErr.code,
          });
          continue;
        }

        if (failedAuditIds.has(draft.auditId)) {
          continue;
        }

        // Re-read fresh draft after photo uploads replaced local-photo:// refs
        const freshDraft = await getOfflineDraft(draft.auditId);
        if (!freshDraft) continue;

        // Check if any local-photo:// refs still exist in responses
        const remainingLocalRefs: string[] = [];
        for (const r of Object.values(freshDraft.responses)) {
          for (const url of r.photoUrls) {
            if (isLocalPhotoRef(url)) {
              remainingLocalRefs.push(url);
            }
          }
        }

        if (remainingLocalRefs.length > 0) {
          // Verify whether those photos actually exist in IndexedDB; if still pending, wait
          const stillExists = await Promise.all(
            remainingLocalRefs.map((ref) =>
              getQueuedPhoto(extractLocalPhotoId(ref))
            )
          );
          if (stillExists.some(Boolean)) {
            continue;
          }
          // Orphaned local-photo refs shouldn't block forever, strip missing refs only if none exist
        }

        const isFinal =
          freshDraft.syncStatus === 'pending_sync' &&
          !!freshDraft.pendingSubmission;

        if (!isFinal && !freshDraft.needsDraftSync) {
          continue;
        }

        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          break;
        }

        try {
          if (isFinal) {
            await saveOfflineDraft({
              ...freshDraft,
              syncStatus: 'syncing',
              lastError: null,
              lastErrorCode: null,
            });
          }

          await commitAuditToFirestore({
            auditId: freshDraft.auditId,
            uid: freshDraft.auditorId,
            orgId: freshDraft.organizationId,
            auditSnapshot: freshDraft.auditSnapshot,
            questions: freshDraft.questionsSnapshot,
            responses: freshDraft.responses,
            isFinal,
            location: freshDraft.pendingSubmission ?? undefined,
          });

          if (isFinal) {
            await deleteOfflineDraft(freshDraft.auditId);
            emitEvent({
              type: 'audit_synced',
              auditId: freshDraft.auditId,
              wasFinal: true,
            });
          } else {
            // Draft synced to Firestore; if no local photos remain, mark needsDraftSync = false
            const latest = await getOfflineDraft(freshDraft.auditId);
            if (latest && latest.updatedAt <= freshDraft.updatedAt) {
              await saveOfflineDraft({
                ...latest,
                syncStatus: 'draft',
                needsDraftSync: false,
                lastError: null,
                lastErrorCode: null,
              });
            }
            emitEvent({
              type: 'audit_synced',
              auditId: freshDraft.auditId,
              wasFinal: false,
            });
          }
        } catch (err: any) {
          console.error(
            `[OfflineSync] Failed to commit audit ${freshDraft.auditId}:`,
            err
          );
          const networkErr = isLikelyNetworkError(err);
          await saveOfflineDraft({
            ...freshDraft,
            syncStatus: isFinal
              ? networkErr
                ? 'pending_sync'
                : 'sync_error'
              : 'draft',
            lastError: networkErr ? null : err?.message || 'Sync failed',
            lastErrorCode: networkErr ? 'NETWORK' : err?.code || 'COMMIT_ERROR',
          });
        }
      }
    } finally {
      syncingFlag = false;
      activeSyncPromise = null;
      emitEvent({ type: 'state_changed' });
    }
  })();

  return activeSyncPromise;
}
