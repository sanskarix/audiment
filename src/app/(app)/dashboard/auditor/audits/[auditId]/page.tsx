'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { db } from '@/lib/firebase';
import {
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  orderBy,
  where,
} from 'firebase/firestore';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/app-ui/alert-dialog";
import { Button } from '@/components/app-ui/button';
import { Label } from '@/components/app-ui/label';
import { Textarea } from '@/components/app-ui/textarea';
import { Badge } from '@/components/app-ui/badge';
import {
  ChevronLeft,
  ChevronRight,
  Camera,
  Loader2,
  X,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  FlipHorizontal,
  MapPin,
  WifiOff,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { Skeleton } from "@/components/app-ui/skeleton";
import { cn } from '@/lib/utils';
import DashboardShell from '@/components/DashboardShell';
import AuditReportDocument from '@/components/AuditReportDocument';
import { useAuthSync } from '@/components/AuthProvider';
import { useOfflineSync } from '@/components/OfflineSyncProvider';
import {
  commitAuditToFirestore,
  compressVideoFrameToJpegBlob,
  deleteOfflineDraft,
  extractLocalPhotoId,
  getOfflineDraft,
  getQueuedPhoto,
  isLikelyNetworkError,
  isLocalPhotoRef,
  OfflineAuditSnapshot,
  OfflineDraft,
  queuePhotoLocally,
  removeQueuedPhotoIfLocal,
  saveOfflineDraft,
  subscribeOfflineSync,
  syncAllForAuditor,
} from '@/lib/offline-sync';

interface Question {
  id: string;
  questionText: string;
  questionType: 'yes_no' | 'rating';
  severity: 'low' | 'medium' | 'critical';
  requiresPhoto: boolean;
  criticalDeadlineHours?: number;
  order: number;
}

interface Response {
  answer: string;
  score: number;
  notes: string;
  photoUrls: string[];
}

export default function AuditExecutionPage() {
  const { isSynced, orgId, uid, plan } = useAuthSync();
  const { isOnline, triggerSync } = useOfflineSync();
  const { auditId } = useParams() as { auditId: string };
  const router = useRouter();

  const [audit, setAudit] = useState<any>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [responses, setResponses] = useState<Record<string, Response>>({});
  const [currentIndex, setCurrentIndex] = useState(0);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [showExitDialog, setShowExitDialog] = useState(false);
  const [showOfflineSubmitDialog, setShowOfflineSubmitDialog] = useState(false);
  const [queuedDraftState, setQueuedDraftState] = useState<OfflineDraft | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [localPhotoPreviews, setLocalPhotoPreviews] = useState<Record<string, string>>({});
  const previewUrlMapRef = useRef<Record<string, string>>({});
  const initialLoadDoneRef = useRef(false);
  const needsDraftSyncRef = useRef(false);

  // Camera popup state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraFacing, setCameraFacing] = useState<'user' | 'environment'>('environment');
  const [capturing, setCapturing] = useState(false);
  const cameraVideoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Geolocation popup state
  const [showLocationErrorDialog, setShowLocationErrorDialog] = useState(false);
  const [showInitialLocationPrompt, setShowInitialLocationPrompt] = useState(false);

  const buildAuditSnapshot = useCallback((auditObj: any): OfflineAuditSnapshot => ({
    id: auditObj.id || auditId,
    locationId: auditObj.locationId || '',
    locationName: auditObj.locationName || '',
    assignedManagerId: auditObj.assignedManagerId,
    templateId: auditObj.templateId || '',
    templateTitle: auditObj.templateTitle,
    templateCategory: auditObj.templateCategory,
    organizationId: orgId || auditObj.organizationId || '',
  }), [auditId, orgId]);

  // Revoke any created object URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(previewUrlMapRef.current).forEach((blobUrl) => {
        URL.revokeObjectURL(blobUrl);
      });
      previewUrlMapRef.current = {};
    };
  }, []);

  // Resolve local-photo:// references to object URLs for thumbnail previews
  useEffect(() => {
    const missingRefs: string[] = [];
    for (const resp of Object.values(responses)) {
      for (const url of resp.photoUrls || []) {
        if (isLocalPhotoRef(url) && !previewUrlMapRef.current[url]) {
          missingRefs.push(url);
        }
      }
    }
    if (missingRefs.length === 0) return;

    let cancelled = false;
    (async () => {
      const additions: Record<string, string> = {};
      for (const ref of missingRefs) {
        try {
          const photo = await getQueuedPhoto(extractLocalPhotoId(ref));
          if (photo && !cancelled) {
            const objectUrl = URL.createObjectURL(photo.blob);
            previewUrlMapRef.current[ref] = objectUrl;
            additions[ref] = objectUrl;
          }
        } catch (err) {
          console.error('[AuditPage] Failed to load local photo preview:', err);
        }
      }
      if (!cancelled && Object.keys(additions).length > 0) {
        setLocalPhotoPreviews((prev) => ({ ...prev, ...additions }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [responses]);

  // Keep UI in sync when background worker finishes uploading a queued photo or submitting an audit
  useEffect(() => {
    if (!auditId) return;
    return subscribeOfflineSync((event) => {
      if (event.type === 'photo_uploaded' && event.auditId === auditId) {
        setResponses((prev) => {
          const existing = prev[event.questionId];
          if (!existing || !existing.photoUrls.includes(event.localRef)) {
            return prev;
          }
          return {
            ...prev,
            [event.questionId]: {
              ...existing,
              photoUrls: existing.photoUrls.map((u) =>
                u === event.localRef ? event.remoteUrl : u
              ),
            },
          };
        });
      } else if (event.type === 'audit_synced' && event.auditId === auditId) {
        if (event.wasFinal) {
          setHasUnsavedChanges(false);
          setQueuedDraftState(null);
          router.push('/dashboard/auditor');
        } else {
          needsDraftSyncRef.current = false;
        }
      } else if (event.type === 'state_changed') {
        getOfflineDraft(auditId).then((d) => {
          if (
            d &&
            (d.syncStatus === 'pending_sync' ||
              d.syncStatus === 'syncing' ||
              d.syncStatus === 'sync_error')
          ) {
            setQueuedDraftState(d);
          }
        }).catch(() => {});
      }
    });
  }, [auditId, router]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  useEffect(() => {
    if (!isSynced || !uid || !auditId) return;

    async function fetchData() {
      let localDraft: OfflineDraft | null = null;
      try {
        localDraft = await getOfflineDraft(auditId);
      } catch (err) {
        console.warn('[AuditPage] Failed to read local draft:', err);
      }

      try {
        const auditSnap = await getDoc(doc(db, 'audits', auditId));
        if (!auditSnap.exists()) {
          router.push('/dashboard/auditor');
          return;
        }
        const auditData = auditSnap.data();

        // BUG 6: Auditor schedule lock
        const now = new Date();
        const sched = typeof auditData.scheduledDate?.toDate === 'function'
          ? auditData.scheduledDate.toDate()
          : (auditData.scheduledDate ? new Date(auditData.scheduledDate) : new Date(0));
        if (now < sched) {
          alert(`Locked until ${sched.toLocaleDateString()}`);
          router.push('/dashboard/auditor');
          return;
        }

        const hydratedAudit = { id: auditSnap.id, ...auditData };
        setAudit(hydratedAudit);

        const qParams = query(
          collection(db, 'auditTemplates', auditData.templateId, 'questions'),
          orderBy('order', 'asc')
        );
        const qSnap = await getDocs(qParams);
        const fetchedQuestions = qSnap.docs.map(d => ({ id: d.id, ...d.data() } as Question));
        setQuestions(fetchedQuestions);

        const rSnap = await getDocs(query(
          collection(db, 'auditResponses'),
          where('auditId', '==', auditId),
          where('auditorId', '==', uid)
        ));
        const existingResponses: Record<string, Response> = {};
        rSnap.forEach(d => {
          const data = d.data();
          existingResponses[data.questionId] = {
            answer: data.answer,
            score: data.score,
            notes: data.notes || '',
            photoUrls: data.photoUrls || []
          };
        });

        if (auditData.status === 'completed' || auditData.status === 'missed') {
          if (localDraft) {
            await deleteOfflineDraft(auditId).catch(() => {});
          }
          setResponses(existingResponses);
          initialLoadDoneRef.current = true;
          return;
        }

        if (localDraft && localDraft.auditorId === uid) {
          if (
            localDraft.syncStatus === 'pending_sync' ||
            localDraft.syncStatus === 'syncing' ||
            localDraft.syncStatus === 'sync_error'
          ) {
            setQueuedDraftState(localDraft);
            setResponses({ ...existingResponses, ...localDraft.responses });
            initialLoadDoneRef.current = true;
            return;
          }

          // Merge local draft over remote responses so no offline edits/photos are lost
          const mergedResponses = { ...existingResponses, ...localDraft.responses };
          setResponses(mergedResponses);
          if (fetchedQuestions.length > 0 && typeof localDraft.currentIndex === 'number') {
            setCurrentIndex(
              Math.max(0, Math.min(localDraft.currentIndex, fetchedQuestions.length - 1))
            );
          }
          needsDraftSyncRef.current = localDraft.needsDraftSync;
        } else {
          setResponses(existingResponses);
        }

        initialLoadDoneRef.current = true;
        setShowInitialLocationPrompt(true);
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        console.error('Fetch error:', err);

        // Fallback to local IndexedDB snapshot when offline & Firestore cache miss occurs
        if (localDraft && localDraft.auditorId === uid && localDraft.questionsSnapshot.length > 0) {
          setAudit(localDraft.auditSnapshot);
          setQuestions(localDraft.questionsSnapshot);
          setResponses(localDraft.responses);
          setCurrentIndex(
            Math.max(0, Math.min(localDraft.currentIndex, localDraft.questionsSnapshot.length - 1))
          );
          needsDraftSyncRef.current = localDraft.needsDraftSync;
          if (
            localDraft.syncStatus === 'pending_sync' ||
            localDraft.syncStatus === 'syncing' ||
            localDraft.syncStatus === 'sync_error'
          ) {
            setQueuedDraftState(localDraft);
          } else {
            setShowInitialLocationPrompt(true);
          }
          initialLoadDoneRef.current = true;
        }
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [uid, auditId, router, isSynced]);

  // Auto-save draft changes locally (debounced) so work survives refreshes/signal drops
  useEffect(() => {
    if (
      !initialLoadDoneRef.current ||
      !uid ||
      !audit ||
      audit.status === 'completed' ||
      queuedDraftState ||
      questions.length === 0
    ) {
      return;
    }

    const timer = window.setTimeout(() => {
      const hasAnyData = Object.keys(responses).length > 0;
      if (!hasAnyData) return;

      saveOfflineDraft({
        auditId,
        auditorId: uid,
        organizationId: orgId || audit.organizationId || '',
        auditSnapshot: buildAuditSnapshot(audit),
        questionsSnapshot: questions,
        responses,
        currentIndex,
        updatedAt: Date.now(),
        syncStatus: 'draft',
        needsDraftSync: needsDraftSyncRef.current,
        pendingSubmission: null,
        lastError: null,
        lastErrorCode: null,
      }).catch((err) => console.warn('[AuditPage] Auto-save draft failed:', err));
    }, 300);

    return () => window.clearTimeout(timer);
  }, [
    responses,
    currentIndex,
    uid,
    orgId,
    audit,
    questions,
    auditId,
    queuedDraftState,
    buildAuditSnapshot,
  ]);

  const currentQuestion = questions[currentIndex];
  const currentResponse = currentQuestion ? (responses[currentQuestion.id] || {
    answer: '',
    score: 0,
    notes: '',
    photoUrls: []
  }) : null;

  const handleAnswer = (answer: string, score: number) => {
    if (!currentQuestion) return;
    setResponses(prev => ({
      ...prev,
      [currentQuestion.id]: {
        ...(prev[currentQuestion.id] || { answer: '', score: 0, notes: '', photoUrls: [] }),
        answer,
        score
      }
    }));
    setHasUnsavedChanges(true);
  };

  const handleNoteChange = (note: string) => {
    if (!currentQuestion) return;
    setResponses(prev => ({
      ...prev,
      [currentQuestion.id]: {
        ...(prev[currentQuestion.id] || { answer: '', score: 0, notes: '', photoUrls: [] }),
        notes: note
      }
    }));
    setHasUnsavedChanges(true);
  };

  const removePhoto = (urlToRemove: string) => {
    if (!currentQuestion) return;
    setResponses(prev => ({
      ...prev,
      [currentQuestion.id]: {
        ...prev[currentQuestion.id]!,
        photoUrls: prev[currentQuestion.id]!.photoUrls.filter(url => url !== urlToRemove)
      }
    }));
    if (isLocalPhotoRef(urlToRemove)) {
      removeQueuedPhotoIfLocal(urlToRemove).catch((err) =>
        console.warn('[AuditPage] Failed to remove local photo:', err)
      );
      if (previewUrlMapRef.current[urlToRemove]) {
        URL.revokeObjectURL(previewUrlMapRef.current[urlToRemove]);
        delete previewUrlMapRef.current[urlToRemove];
      }
    }
    setHasUnsavedChanges(true);
  };

  // --- Camera popup logic ---
  const stopCameraStream = useCallback(() => {
    cameraStreamRef.current?.getTracks().forEach(t => t.stop());
    cameraStreamRef.current = null;
    if (cameraVideoRef.current) {
      cameraVideoRef.current.srcObject = null;
    }
  }, []);

  const cameraVideoCallbackRef = useCallback((videoEl: HTMLVideoElement | null) => {
    // Always keep cameraVideoRef in sync – capturePhoto reads from it
    cameraVideoRef.current = videoEl;
    if (!videoEl) return;
    const attach = async () => {
      try {
        if (!cameraStreamRef.current) {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: cameraFacing }, width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false
          });
          cameraStreamRef.current = stream;
        }
        videoEl.srcObject = cameraStreamRef.current;
        try { await videoEl.play(); } catch (e: any) { if (e.name !== 'AbortError') console.error(e); }
      } catch (err) {
        console.error('Camera error:', err);
        alert('Could not access camera. Please allow camera permissions.');
        setCameraOpen(false);
      }
    };
    attach();
  }, [cameraFacing]);

  const openCamera = () => {
    setCameraFacing('environment');
    setCameraOpen(true);
  };

  const closeCamera = () => {
    stopCameraStream();
    setCameraOpen(false);
  };

  const flipCamera = async () => {
    stopCameraStream();
    setCameraFacing(f => f === 'environment' ? 'user' : 'environment');
    // The cameraVideoCallbackRef will re-fire when the video element remounts due to key change
  };

  const capturePhoto = async () => {
    if (!cameraVideoRef.current || !cameraStreamRef.current || !currentQuestion || !uid || !audit) return;
    setCapturing(true);
    const questionId = currentQuestion.id;
    try {
      const video = cameraVideoRef.current;

      if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
        alert('Camera stream is not fully ready. Please wait a second and try again.');
        setCapturing(false);
        return;
      }

      const blob = await compressVideoFrameToJpegBlob(video, cameraFacing === 'user');
      closeCamera();

      // Store photo locally first so capture never fails offline
      const { localRef } = await queuePhotoLocally({
        auditId,
        questionId,
        auditorId: uid,
        blob,
      });

      const objectUrl = URL.createObjectURL(blob);
      previewUrlMapRef.current[localRef] = objectUrl;
      setLocalPhotoPreviews((prev) => ({ ...prev, [localRef]: objectUrl }));

      const nextResponses: Record<string, Response> = {
        ...responses,
        [questionId]: {
          ...(responses[questionId] || { answer: '', score: 0, notes: '', photoUrls: [] }),
          photoUrls: [...(responses[questionId]?.photoUrls || []), localRef],
        },
      };

      setResponses(nextResponses);
      setHasUnsavedChanges(true);

      // Persist draft immediately alongside the queued photo
      await saveOfflineDraft({
        auditId,
        auditorId: uid,
        organizationId: orgId || audit.organizationId || '',
        auditSnapshot: buildAuditSnapshot(audit),
        questionsSnapshot: questions,
        responses: nextResponses,
        currentIndex,
        updatedAt: Date.now(),
        syncStatus: 'draft',
        needsDraftSync: needsDraftSyncRef.current,
        pendingSubmission: null,
        lastError: null,
        lastErrorCode: null,
      });

      if (typeof navigator === 'undefined' || navigator.onLine) {
        // Upload in the background without blocking the auditor
        syncAllForAuditor(uid, { onlyAuditId: auditId }).catch((err) =>
          console.warn('[AuditPage] Background photo sync deferred:', err)
        );
      }
    } catch (err: any) {
      console.error('Capture error:', err);
      alert(`Photo capture error: ${err.message || 'Unknown error'}`);
    } finally {
      setUploading(null);
      setCapturing(false);
    }
  };

  // Cleanup camera on unmount
  useEffect(() => { return () => { stopCameraStream(); }; }, [stopCameraStream]);

  const getLocation = (): Promise<{ latitude: number; longitude: number; locationCaptured: boolean }> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve({ latitude: 0, longitude: 0, locationCaptured: false });
        return;
      }

      const timeout = setTimeout(() => {
        resolve({ latitude: 0, longitude: 0, locationCaptured: false });
      }, 8000);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          clearTimeout(timeout);
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            locationCaptured: true
          });
        },
        () => {
          clearTimeout(timeout);
          resolve({ latitude: 0, longitude: 0, locationCaptured: false });
        },
        { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
      );
    });
  };

  const showTemporaryStatus = (msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const saveProgress = async (isFinal = false) => {
    console.log(`[AuditSubmission] Starting saveProgress. isFinal: ${isFinal}`);
    if (!uid || !audit) {
      console.warn('[AuditSubmission] Missing uid or audit data', { uid, audit });
      return;
    }
    setSaving(true);

    try {
      const auditSnapshot = buildAuditSnapshot(audit);

      if (isFinal) {
        const location = await getLocation();
        if (!location.locationCaptured) {
          console.warn('[AuditSubmission] Location not captured, aborting final submission.');
          setSaving(false);
          setShowLocationErrorDialog(true);
          return;
        }

        const pendingDraft: OfflineDraft = {
          auditId,
          auditorId: uid,
          organizationId: orgId || audit.organizationId || '',
          auditSnapshot,
          questionsSnapshot: questions,
          responses,
          currentIndex,
          updatedAt: Date.now(),
          syncStatus: 'pending_sync',
          needsDraftSync: true,
          pendingSubmission: {
            latitude: location.latitude,
            longitude: location.longitude,
            locationCaptured: location.locationCaptured,
            submittedAtClient: Date.now(),
          },
          lastError: null,
          lastErrorCode: null,
        };

        await saveOfflineDraft(pendingDraft);
        setHasUnsavedChanges(false);

        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          setQueuedDraftState(pendingDraft);
          setShowOfflineSubmitDialog(true);
          return;
        }

        // Online: run sync immediately so photos upload first, then Firestore batch commits
        await syncAllForAuditor(uid, { onlyAuditId: auditId, includeHardErrors: true });

        const remaining = await getOfflineDraft(auditId);
        if (!remaining) {
          // Fully synced and cleaned up!
          router.push('/dashboard/auditor');
          return;
        }

        if (remaining.syncStatus === 'sync_error') {
          setQueuedDraftState(remaining);
          alert(`Submission paused: ${remaining.lastError || 'Could not upload queued photos.'}`);
          return;
        }

        // Connection dropped during upload – safely queued
        setQueuedDraftState(remaining);
        setShowOfflineSubmitDialog(true);
        return;
      }

      // Non-final draft save
      needsDraftSyncRef.current = true;
      await saveOfflineDraft({
        auditId,
        auditorId: uid,
        organizationId: orgId || audit.organizationId || '',
        auditSnapshot,
        questionsSnapshot: questions,
        responses,
        currentIndex,
        updatedAt: Date.now(),
        syncStatus: 'draft',
        needsDraftSync: true,
        pendingSubmission: null,
        lastError: null,
        lastErrorCode: null,
      });

      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setHasUnsavedChanges(false);
        showTemporaryStatus('Saved on device — will sync when online');
        return;
      }

      await syncAllForAuditor(uid, { onlyAuditId: auditId });
      const afterSync = await getOfflineDraft(auditId);
      const stillHasLocalPhotos = afterSync
        ? Object.values(afterSync.responses).some((r) =>
            r.photoUrls.some((u) => isLocalPhotoRef(u))
          )
        : false;

      if (!stillHasLocalPhotos) {
        const latestResponses = afterSync?.responses || responses;
        await commitAuditToFirestore({
          auditId,
          uid,
          orgId: orgId || audit.organizationId || '',
          auditSnapshot,
          questions,
          responses: latestResponses,
          isFinal: false,
        });
        needsDraftSyncRef.current = false;
        if (afterSync) {
          await saveOfflineDraft({
            ...afterSync,
            needsDraftSync: false,
            lastError: null,
            lastErrorCode: null,
          });
        }
        showTemporaryStatus('Saved');
      } else {
        showTemporaryStatus('Saved on device — photo upload pending');
      }

      setHasUnsavedChanges(false);
    } catch (err: any) {
      if (isLikelyNetworkError(err)) {
        setHasUnsavedChanges(false);
        showTemporaryStatus('Saved on device — will sync when online');
        return;
      }
      console.error('[AuditSubmission] CRITICAL ERROR during submission:', err);
      alert(`Failed to save audit: ${err.message || 'Unknown error'}. Your draft remains safely stored on this device.`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-muted/20">
        <div className="h-20 bg-background border-b border-border/50 flex items-center px-6">
          <Skeleton className="h-6 w-48" />
        </div>
        <div className="flex-1 p-6 md:p-20">
          <div className="max-w-3xl mx-auto space-y-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-64 w-full rounded-xl" />
            <div className="grid grid-cols-2 gap-4">
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (queuedDraftState) {
    const queuedPhotosCount = Object.values(queuedDraftState.responses).reduce(
      (acc, r) => acc + r.photoUrls.filter((u) => isLocalPhotoRef(u)).length,
      0
    );
    const isSyncError = queuedDraftState.syncStatus === 'sync_error';

    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
        <div className="max-w-md w-full rounded-[10px] border border-border bg-card p-6 md:p-8 text-center space-y-5">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-warning/10 text-warning">
            {isOnline ? (
              isSyncError ? <AlertCircle className="h-6 w-6 text-destructive" /> : <RefreshCw className="h-6 w-6 animate-spin text-primary" />
            ) : (
              <WifiOff className="h-6 w-6" />
            )}
          </div>
          <div className="space-y-2">
            <h1 className="text-lg font-bold text-heading">
              {isSyncError
                ? 'Sync Paused'
                : isOnline
                  ? 'Syncing Audit…'
                  : 'Audit Saved Offline'}
            </h1>
            <p className="text-sm text-muted-text leading-relaxed">
              {isSyncError
                ? queuedDraftState.lastError || 'Some queued photos could not be uploaded.'
                : isOnline
                  ? `Uploading ${queuedPhotosCount > 0 ? `${queuedPhotosCount} photo${queuedPhotosCount === 1 ? '' : 's'} and ` : ''}finalizing your audit submission.`
                  : `Your responses${queuedPhotosCount > 0 ? ` and ${queuedPhotosCount} photo${queuedPhotosCount === 1 ? '' : 's'}` : ''} are safely saved on this device and will upload automatically once you're back online.`}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <Button
              variant="outline"
              className="flex-1 h-10 text-xs font-semibold"
              onClick={() => router.push('/dashboard/auditor')}
            >
              Back to Dashboard
            </Button>
            {isOnline && (
              <Button
                className="flex-1 h-10 text-xs font-semibold"
                onClick={() => triggerSync({ includeHardErrors: true, onlyAuditId: auditId })}
              >
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                {isSyncError ? 'Retry Sync' : 'Sync Now'}
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

        if (audit.status === 'completed') {
          const readOnlyResponses = questions.map((q) => {
            const r = responses[q.id];
            return {
              id: `${auditId}_${q.id}`,
              questionId: q.id,
              questionText: q.questionText,
              questionType: q.questionType,
              severity: q.severity,
              order: q.order,
              answer: r?.answer ?? null,
              score: r?.score ?? null,
              notes: r?.notes ?? '',
              photoUrls: r?.photoUrls ?? [],
            };
          });
          return (
            <DashboardShell role="auditor">
              <AuditReportDocument
                audit={audit}
                responses={readOnlyResponses}
                backHref="/dashboard/auditor/history"
                plan={plan}
              />
            </DashboardShell>
          );
        }

        if (audit.status === 'missed') {
          return (
            <div className="flex min-h-screen items-center justify-center bg-background px-6 py-12">
              <div className="max-w-md w-full rounded-[10px] border border-border bg-card p-6 md:p-8 text-center space-y-4">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div className="space-y-1.5">
                  <h1 className="text-[17px] font-semibold text-heading">Audit Missed</h1>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">
                    This audit passed its deadline and can no longer be submitted.
                  </p>
                </div>
                <Button variant="outline" className="w-full h-9 text-[13px]" onClick={() => router.push('/dashboard/auditor')}>
                  Back to Overview
                </Button>
              </div>
            </div>
          );
        }

        if (!currentQuestion) {
    return (
      <div className="flex min-h-[500px] items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <p className="font-semibold text-heading text-lg">No questions found</p>
          <p className="text-muted-text text-sm pb-4">This audit template doesn't contain any questions.</p>
          <Button variant="outline" onClick={() => router.push('/dashboard/auditor')}>
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const pendingLocalPhotosForAudit = Object.values(responses).reduce(
    (acc, r) => acc + r.photoUrls.filter((u) => isLocalPhotoRef(u)).length,
    0
  );

  const progressValue = Math.round(((currentIndex + 1) / questions.length) * 100);
  const isQuestionAnswered = !!currentResponse?.answer;
  const isPhotoRequired = currentQuestion?.requiresPhoto;
  const hasPhoto = (currentResponse?.photoUrls || []).length > 0;
  const canProceed = isQuestionAnswered && (!isPhotoRequired || hasPhoto);

  return (
    <div className="flex min-h-screen flex-col bg-background overflow-x-hidden">
      {/* Header with Progress Bar */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background px-6 py-4">
        <div className="mx-auto max-w-2xl w-full">
          <div className="flex items-center justify-between mb-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (hasUnsavedChanges && isOnline) {
                  setShowExitDialog(true);
                } else {
                  router.push('/dashboard/auditor');
                }
              }}
              className="gap-2 font-medium text-muted-text hover:text-destructive hover:bg-destructive/10 text-xs tracking-tight p-0 h-auto"
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>
            <div className="text-center">
              <p className="text-sm font-semibold text-heading">
                Question {currentIndex + 1} <span className="text-muted-text/40 font-normal">of {questions.length}</span>
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => saveProgress(false)}
              disabled={saving}
              className="h-8 px-3 gap-2 font-medium text-xs border-primary/20 text-primary hover:bg-primary/5 active:scale-95"
            >
              {saving ? <Loader2 className="h-3 w-3 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" />} Save
            </Button>
          </div>
          {(!isOnline || pendingLocalPhotosForAudit > 0 || statusMessage) && (
            <div className="mb-3 flex flex-wrap items-center justify-center gap-2 text-[11px]">
              {!isOnline && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/10 text-warning border border-warning/25 px-2.5 py-0.5 font-medium">
                  <WifiOff className="h-3 w-3" />
                  Offline · Saving on device
                </span>
              )}
              {pendingLocalPhotosForAudit > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 px-2.5 py-0.5 font-medium">
                  <Clock className="h-3 w-3" />
                  {pendingLocalPhotosForAudit} photo{pendingLocalPhotosForAudit === 1 ? '' : 's'} queued
                </span>
              )}
              {statusMessage && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 text-success border border-success/20 px-2.5 py-0.5 font-medium">
                  <CheckCircle2 className="h-3 w-3" />
                  {statusMessage}
                </span>
              )}
            </div>
          )}
          <div className="relative h-1.5 w-full bg-muted rounded-full overflow-hidden">
            <div
              className="absolute top-0 left-0 h-full bg-primary transition-all duration-500 ease-out"
              style={{ width: `${progressValue}%` }}
            />
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center px-6 py-8 max-w-2xl mx-auto w-full">
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Badge
                variant={currentQuestion.severity === 'critical' ? 'destructive' : 'secondary'}
                className={cn(
                  "text-[11px] font-medium capitalize px-2 py-0.5",
                  currentQuestion.severity !== 'critical' && "bg-muted text-muted-text"
                )}
              >
                {currentQuestion.severity}
              </Badge>
              {currentQuestion.requiresPhoto && (
                <Badge variant="outline" className="text-[11px] font-medium text-amber-800 border-amber-200 bg-amber-50 px-2 py-0.5">
                  Photo required
                </Badge>
              )}
            </div>
            <h2 className="text-xl md:text-2xl font-bold text-heading leading-tight mb-6">
              {currentQuestion.questionText}
            </h2>
          </div>

          <div className="space-y-10">
            {/* Question Input */}
            <div>
              {currentQuestion.questionType === 'yes_no' ? (
                <div className="flex gap-3 w-full">
                  <Button
                    variant={currentResponse?.answer === 'yes' ? 'default' : 'outline'}
                    className={cn(
                      "flex-1 h-14 text-lg font-semibold rounded-xl border-2 transition-all",
                      currentResponse?.answer === 'yes'
                        ? "bg-success hover:bg-success/90 text-success-foreground border-success"
                        : "hover:bg-success/5 border-border"
                    )}
                    onClick={() => handleAnswer('yes', 1)}
                  >
                    Yes
                  </Button>
                  <Button
                    variant={currentResponse?.answer === 'no' ? 'default' : 'outline'}
                    className={cn(
                      "flex-1 h-14 text-lg font-semibold rounded-xl border-2 transition-all",
                      currentResponse?.answer === 'no'
                        ? "bg-destructive hover:bg-destructive/90 text-destructive-foreground border-destructive"
                        : "hover:bg-destructive/5 border-border"
                    )}
                    onClick={() => handleAnswer('no', 0)}
                  >
                    No
                  </Button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <Button
                      key={num}
                      variant={currentResponse?.score === num ? 'default' : 'outline'}
                      className={cn(
                        "w-10 h-10 p-0 font-semibold text-sm transition-colors rounded-lg",
                        currentResponse?.score === num
                          ? "bg-primary text-primary-foreground"
                          : "hover:bg-primary/10 hover:border-primary/30 text-muted-text"
                      )}
                      onClick={() => handleAnswer(num.toString(), num)}
                    >
                      {num}
                    </Button>
                  ))}
                </div>
              )}
            </div>

            {/* Photo Attachment Area */}
            <div className="mt-6 pt-6 border-t border-border/50">
              <div className="flex items-center justify-between mb-4">
                <Label className="text-sm font-semibold text-heading flex items-center gap-2">
                  <ImageIcon className="h-4 w-4 opacity-70" /> Photos
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={openCamera}
                  disabled={!!uploading}
                  className="h-9 gap-2 font-semibold text-xs border-primary/20 text-primary hover:bg-primary/5 active:scale-95"
                >
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <Camera className="h-4 w-4 text-primary" />}
                  {uploading ? 'Uploading…' : 'Take Photo'}
                </Button>
              </div>

              {isPhotoRequired && !hasPhoto && (
                <p className="text-xs font-medium text-destructive mb-4">
                  * Evidence photo is required for this question.
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                {currentResponse?.photoUrls.map((url, i) => {
                  const isLocal = isLocalPhotoRef(url);
                  const previewSrc = isLocal ? localPhotoPreviews[url] : url;
                  return (
                    <div key={url || i} className="group relative w-20 h-20 rounded-xl overflow-hidden border border-border/50 bg-muted/30">
                      {previewSrc ? (
                        <Image src={previewSrc} alt="Evidence" width={80} height={80} className="h-full w-full object-cover" unoptimized />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-muted-text/40">
                          <Loader2 className="h-4 w-4 animate-spin" />
                        </div>
                      )}
                      {isLocal && (
                        <span
                          title="Saved on device — waiting to upload"
                          className="absolute left-1 bottom-1 inline-flex items-center gap-0.5 rounded-full bg-black/75 px-1.5 py-0.5 text-[9px] font-semibold text-amber-300"
                        >
                          <Clock className="h-2.5 w-2.5" />
                          Queued
                        </span>
                      )}
                      <button
                        onClick={() => removePhoto(url)}
                        className="absolute right-1 top-1 rounded-full bg-destructive p-1 text-white opacity-90 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Notes Area */}
            <div className="mt-4 space-y-3">
              <Label className="text-sm font-semibold text-heading">Notes</Label>
              <Textarea
                placeholder="Observed discrepancies, context or details..."
                value={currentResponse?.notes || ''}
                onChange={(e) => handleNoteChange(e.target.value)}
                className="min-h-[100px] border-border/50 bg-muted/5 focus:bg-background transition-all rounded-xl text-body text-[14px]"
              />
            </div>
          </div>
        </div>
      </main>

      {/* Footer Navigation */}
      <footer className="sticky bottom-0 z-50 w-full border-t border-border bg-background px-6 py-4">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <Button
            variant="outline"
            size="lg"
            className="flex-1 h-12 font-bold text-sm rounded-xl active:scale-95"
            onClick={() => setCurrentIndex(prev => prev - 1)}
            disabled={currentIndex === 0}
          >
            <ChevronLeft className="mr-2 h-4 w-4" /> Previous
          </Button>

          {currentIndex === questions.length - 1 ? (
            <Button
              size="lg"
              className="flex-1 h-11 font-medium text-[14px] rounded-[8px] bg-primary text-white"
              disabled={!canProceed || saving}
              onClick={() => saveProgress(true)}
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-white" />
                  Submitting…
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Submit Audit
                </>
              )}
            </Button>
          ) : (
            <Button
              size="lg"
              className="flex-1 h-11 font-medium text-[14px] rounded-[8px] bg-primary text-white"
              onClick={() => setCurrentIndex(prev => prev + 1)}
              disabled={!canProceed}
            >
              Next <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          )}
        </div>
      </footer>

      {/* Initial Location Prompt Dialog */}
      <AlertDialog open={showInitialLocationPrompt}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" /> Location Required
            </AlertDialogTitle>
            <AlertDialogDescription>
              To begin and verify this audit accurately, you must allow location access. Your location is captured strictly to verify you are on-site during the audit process.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button className="h-10 text-[13px]" onClick={() => {
              setShowInitialLocationPrompt(false);
              getLocation(); // Trigger browser permission prompt natively
            }}>
              Enable Location
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Submission Location Error Dialog */}
      <AlertDialog open={showLocationErrorDialog} onOpenChange={setShowLocationErrorDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" /> Location Verification Failed
            </AlertDialogTitle>
            <AlertDialogDescription>
              Please explicitly enable location services and check your browser permissions to proceed. We could not safely verify your location, so the audit cannot be finalized.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="h-10 text-[13px]">Close</AlertDialogCancel>
            <Button className="h-10 text-[13px]" onClick={async () => {
              setShowLocationErrorDialog(false);
              await getLocation(); // Fire the prompt before they try to submit again
            }}>
              Try Again
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Offline Submission Confirmation Dialog */}
      <AlertDialog open={showOfflineSubmitDialog} onOpenChange={setShowOfflineSubmitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-heading">
              <CheckCircle2 className="h-5 w-5 text-success" /> Audit Saved Offline
            </AlertDialogTitle>
            <AlertDialogDescription className="text-body">
              Your audit responses{pendingLocalPhotosForAudit > 0 ? ` and ${pendingLocalPhotosForAudit} photo${pendingLocalPhotosForAudit === 1 ? '' : 's'}` : ''} are safely saved on this device. They will upload automatically once your connection returns — just keep or reopen Audiment briefly when online.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => {
                setShowOfflineSubmitDialog(false);
                router.push('/dashboard/auditor');
              }}
              className="bg-primary hover:bg-primary/90 h-10 text-[13px] font-medium"
            >
              Return to Dashboard
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Unsaved Changes Guard Dialog */}
      <AlertDialog open={showExitDialog} onOpenChange={setShowExitDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-semibold text-heading">Sync Progress Before Leaving?</AlertDialogTitle>
            <AlertDialogDescription className="text-body font-normal">
              Your work is auto-saved on this device ({Object.keys(responses).length} questions). Would you like to sync it to the cloud before returning to the dashboard?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2 sm:gap-0">
            <AlertDialogCancel className="font-medium h-10 text-[13px]">Continue Auditing</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setShowExitDialog(false);
                router.push('/dashboard/auditor');
              }}
              className="bg-muted hover:bg-muted/80 text-muted-foreground h-10 text-[13px] font-medium border-0"
            >
              Keep Local & Leave
            </AlertDialogAction>
            <AlertDialogAction
              onClick={() => {
                setShowExitDialog(false);
                saveProgress(false).then(() => router.push('/dashboard/auditor'));
              }}
              className="bg-primary hover:bg-primary/90 h-10 text-[13px] font-medium"
            >
              Sync & Leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ── In-App Camera Modal ─────────────────────────────────── */}
      {cameraOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-black">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-black/80 backdrop-blur-sm">
            <button
              onClick={closeCamera}
              className="h-10 w-10 flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <p className="text-white/80 text-sm font-semibold tracking-wide">Take Photo</p>
            <button
              onClick={flipCamera}
              className="h-10 w-10 flex items-center justify-center rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              <FlipHorizontal className="h-5 w-5" />
            </button>
          </div>

          {/* Viewfinder */}
          <div className="flex-1 relative overflow-hidden bg-black">
            <video
              key={cameraFacing}
              ref={cameraVideoCallbackRef}
              muted
              playsInline
              controls={false}
              className={cn(
                "w-full h-full object-cover",
                cameraFacing === 'user' && "scale-x-[-1]"
              )}
            />
            {/* Corner guides */}
            <div className="absolute inset-8 pointer-events-none">
              <div className="absolute top-0 left-0 h-8 w-8 border-t-2 border-l-2 border-white/60 rounded-tl-sm" />
              <div className="absolute top-0 right-0 h-8 w-8 border-t-2 border-r-2 border-white/60 rounded-tr-sm" />
              <div className="absolute bottom-0 left-0 h-8 w-8 border-b-2 border-l-2 border-white/60 rounded-bl-sm" />
              <div className="absolute bottom-0 right-0 h-8 w-8 border-b-2 border-r-2 border-white/60 rounded-br-sm" />
            </div>
          </div>

          {/* Shutter */}
          <div className="flex items-center justify-center px-4 py-8 bg-black/80 backdrop-blur-sm">
            <button
              onClick={capturePhoto}
              disabled={capturing}
              className="relative h-20 w-20 flex items-center justify-center transition-all active:scale-90 disabled:opacity-50"
            >
              {/* Outer ring */}
              <div className="absolute inset-0 rounded-full border-4 border-white/60" />
              {/* Inner circle */}
              <div className="h-14 w-14 rounded-full bg-white shadow-lg flex items-center justify-center">
                {capturing
                  ? <Loader2 className="h-6 w-6 animate-spin text-black" />
                  : <Camera className="h-6 w-6 text-black" />
                }
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
