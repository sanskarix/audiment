'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useAuthSync } from '@/components/AuthProvider';
import {
  getOfflineSyncSummary,
  OfflineSyncSummary,
  subscribeOfflineSync,
  syncAllForAuditor,
} from '@/lib/offline-sync';

interface OfflineSyncContextValue {
  isOnline: boolean;
  summary: OfflineSyncSummary;
  triggerSync: (options?: {
    includeHardErrors?: boolean;
    onlyAuditId?: string;
  }) => Promise<void>;
  refreshSummary: () => Promise<void>;
}

const EMPTY_SUMMARY: OfflineSyncSummary = {
  drafts: [],
  photos: [],
  pendingPhotosCount: 0,
  pendingAuditsCount: 0,
  draftWithChangesCount: 0,
  errorCount: 0,
  isSyncing: false,
  lastError: null,
};

const OfflineSyncContext = createContext<OfflineSyncContextValue>({
  isOnline: true,
  summary: EMPTY_SUMMARY,
  triggerSync: async () => {},
  refreshSummary: async () => {},
});

export function OfflineSyncProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isSynced, uid } = useAuthSync();
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [summary, setSummary] = useState<OfflineSyncSummary>(EMPTY_SUMMARY);
  const summaryRef = useRef<OfflineSyncSummary>(EMPTY_SUMMARY);

  const refreshSummary = useCallback(async () => {
    if (!uid) {
      summaryRef.current = EMPTY_SUMMARY;
      setSummary(EMPTY_SUMMARY);
      return;
    }
    try {
      const next = await getOfflineSyncSummary(uid);
      summaryRef.current = next;
      setSummary(next);
    } catch (err) {
      console.error('[OfflineSyncProvider] Failed to refresh summary:', err);
    }
  }, [uid]);

  const triggerSync = useCallback(
    async (options?: { includeHardErrors?: boolean; onlyAuditId?: string }) => {
      if (!uid) return;
      await syncAllForAuditor(uid, options);
      await refreshSummary();
    },
    [uid, refreshSummary]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      setIsOnline(true);
      if (uid && isSynced) {
        syncAllForAuditor(uid).catch((err) =>
          console.warn('[OfflineSync] Online sync error:', err)
        );
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    const handleVisibilityOrFocus = () => {
      const online = navigator.onLine;
      setIsOnline(online);
      if (
        online &&
        uid &&
        isSynced &&
        document.visibilityState !== 'hidden'
      ) {
        const s = summaryRef.current;
        if (
          s.pendingPhotosCount > 0 ||
          s.pendingAuditsCount > 0 ||
          s.draftWithChangesCount > 0
        ) {
          syncAllForAuditor(uid).catch((err) =>
            console.warn('[OfflineSync] Focus sync error:', err)
          );
        }
      }
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [uid, isSynced]);

  useEffect(() => {
    if (!isSynced || !uid) {
      setSummary(EMPTY_SUMMARY);
      return;
    }

    refreshSummary();
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      syncAllForAuditor(uid).catch((err) =>
        console.warn('[OfflineSync] Initial sync error:', err)
      );
    }

    const unsubscribe = subscribeOfflineSync(() => {
      refreshSummary();
    });

    const intervalId = window.setInterval(() => {
      if (!navigator.onLine) return;
      const s = summaryRef.current;
      if (
        s.pendingPhotosCount > 0 ||
        s.pendingAuditsCount > 0 ||
        s.draftWithChangesCount > 0
      ) {
        syncAllForAuditor(uid).catch((err) =>
          console.warn('[OfflineSync] Periodic sync error:', err)
        );
      }
    }, 20000);

    return () => {
      unsubscribe();
      window.clearInterval(intervalId);
    };
  }, [isSynced, uid, refreshSummary]);

  const value = useMemo(
    () => ({
      isOnline,
      summary,
      triggerSync,
      refreshSummary,
    }),
    [isOnline, summary, triggerSync, refreshSummary]
  );

  return (
    <OfflineSyncContext.Provider value={value}>
      {children}
    </OfflineSyncContext.Provider>
  );
}

export const useOfflineSync = () => useContext(OfflineSyncContext);
