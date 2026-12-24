'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  onSnapshot,
  Timestamp,
  orderBy,
  doc,
  getDoc
} from 'firebase/firestore';
import DashboardShell from '@/components/DashboardShell';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/app-ui/card';
import { Button } from '@/components/app-ui/button';
import { Badge } from '@/components/app-ui/badge';
import {
  CheckSquare,
  Clock,
  MapPin,
  AlertCircle,
  Play,
  CheckCircle2,
  Calendar as CalendarIcon,
  TrendingUp,
  Target,
  FileCheck,
  Search,
  Filter,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { Input } from '@/components/app-ui/input';
import { Skeleton } from "@/components/app-ui/skeleton";
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useAuthSync } from '@/components/AuthProvider';
import { useOfflineSync } from '@/components/OfflineSyncProvider';
import type { OfflineDraft } from '@/lib/offline-sync';
export default function AuditorDashboardPage() {
  const { isSynced, uid, orgId } = useAuthSync();
  const { summary } = useOfflineSync();
  const [audits, setAudits] = useState<any[]>([]);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const draftByAuditId = new Map<string, OfflineDraft>(
    summary.drafts.map((d) => [d.auditId, d])
  );
  const queuedPhotosByAuditId = summary.photos.reduce<Record<string, number>>(
    (acc, photo) => {
      acc[photo.auditId] = (acc[photo.auditId] || 0) + 1;
      return acc;
    },
    {}
  );

  const activeAudits = audits.filter(a => a.status === 'assigned' || a.status === 'in_progress');

  const filteredAudits = activeAudits.filter(a =>
    a.templateTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.locationName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    if (!isSynced || !uid) return;
    const fetchUserData = async () => {
      const d = await getDoc(doc(db, 'users', uid));
      setUserData(d.data());
    };
    fetchUserData();
  }, [uid, isSynced]);

  useEffect(() => {
    if (!isSynced) return;
    if (!uid || !orgId) {
      setLoading(false);
      return;
    }

    console.log('[AuditorDashboard] User info:', { uid, orgId });
    const q = query(
      collection(db, 'audits'),
      where('organizationId', '==', orgId),
      where('assignedAuditorId', '==', uid)
    );
    console.log('Auditor Dashboard - Fetching audits for auditor:', uid, 'in org:', orgId);

    const unsubscribe = onSnapshot(q, (snap) => {
      console.log('Auditor Dashboard - Docs found in snapshot:', snap.size);
      const fetched = snap.docs.map(d => ({ id: d.id, ...d.data() } as any));
      const toDate = (val: any): Date => {
        if (!val) return new Date(0);
        if (typeof val.toDate === 'function') return val.toDate();
        return new Date(val);
      };

      fetched.sort((a, b) => {
        // 1. Deadline (closest first)
        const deadA = toDate(a.deadline).getTime();
        const deadB = toDate(b.deadline).getTime();
        if (deadA !== deadB) return deadA - deadB;

        // 2. Status (Pending/Missed first)
        const statusMap: any = { missed: 0, published: 1, assigned: 1, in_progress: 2, completed: 3 };
        const statusA = statusMap[a.status] ?? 99;
        const statusB = statusMap[b.status] ?? 99;
        return statusA - statusB;
      });
      setAudits(fetched);
      setLoading(false);
    }, (err: any) => {
      if (err.name === 'AbortError') return;
      console.error('[AuditorDashboard] Snapshot error:', err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [uid, orgId, isSynced]);

  const completedAudits = audits.filter(a => a.status === 'completed');
  const missedAudits = audits.filter(a => a.status === 'missed');

  const avgScore = completedAudits.length > 0
    ? Math.round(completedAudits.reduce((acc, curr) => acc + (curr.scorePercentage || 0), 0) / completedAudits.length)
    : 0;

  const getStatusBadge = (status: string) => {
    switch (status) { }
  };

  return (
    <DashboardShell role="auditor">
      <div className="dashboard-page-container px-4 md:px-10">
        <div className="page-header-section">
          <div className="flex flex-col gap-2">
            <h1 className="page-heading">Overview</h1>
            <p className="body-text">Manage your assigned audits and track your performance.</p>
          </div>
        </div>

        {/* Ruled Metric Strip (ref: UI-STRIP-001) */}
        <div className="metric-strip grid-cols-2 divide-y-0 divide-x divide-border mb-6">
          <div className="metric-cell">
            <span className="metric-label">Completed</span>
            <span className="metric-value">{completedAudits.length}</span>
            <span className="metric-note">Finalized audits</span>
          </div>

          <div className="metric-cell">
            <span className="metric-label">Average score</span>
            <span className={cn(
              'metric-value',
              completedAudits.length === 0 ? 'text-muted-text' :
                avgScore >= 85 ? 'text-success' :
                  avgScore >= 70 ? 'text-primary' : 'text-destructive'
            )}>
              {completedAudits.length === 0 ? ' – ' : `${avgScore}%`}
            </span>
            <span className="metric-note">Completed average</span>
          </div>
        </div>

        {/* Active Assignments Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <h3 className="card-section-title">Active audits</h3>
              <p className="card-section-subtitle">Assigned audits pending completion</p>
            </div>
            <Badge variant="secondary" className="status-badge-sm badge-primary tabular-nums">
              {filteredAudits.length} Required
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <div className="search-wrapper">
              <Search className="search-icon" />
              <Input
                placeholder="Search by template or location..."
                className="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline" className="filter-btn shrink-0 hidden md:flex">
              <Filter className="h-4 w-4" />
              Filters
            </Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="standard-card p-5 space-y-3">
                  <Skeleton className="h-2 w-full" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ))}
            </div>
          ) : filteredAudits.length === 0 ? (
            <Card className="standard-card flex items-center justify-center" style={{ minHeight: '220px' }}>
              <CardContent className="flex flex-col items-center text-center p-8">
                <div className="bg-muted/10 p-5 rounded-full mb-4">
                  <FileCheck className="h-10 w-10 opacity-20" />
                </div>
                <p className="text-[13px] font-medium text-muted-text opacity-50">No active audits assigned.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredAudits.map((a) => {
                const parseDate = (d: any): Date | null => {
                  if (!d) return null;
                  if (typeof d.toDate === 'function') {
                    const res = d.toDate();
                    return isNaN(res.getTime()) ? null : res;
                  }
                  if (d instanceof Date) return isNaN(d.getTime()) ? null : d;
                  const res = new Date(d);
                  return isNaN(res.getTime()) ? null : res;
                };

                const scheduledDate = parseDate(a.scheduledDate);
                const deadline = parseDate(a.deadline);
                const isFuture = scheduledDate ? scheduledDate > new Date() : false;
                const isOverdue = deadline ? deadline < new Date() : false;
                const localDraft = draftByAuditId.get(a.id);
                const queuedPhotoCount = queuedPhotosByAuditId[a.id] || 0;
                const isPendingSync =
                  localDraft?.syncStatus === 'pending_sync' ||
                  localDraft?.syncStatus === 'syncing';
                const isSyncError = localDraft?.syncStatus === 'sync_error';
                const hasLocalDraft = localDraft?.syncStatus === 'draft';

                return (
                  <Card key={a.id} className="standard-card hover:border-foreground/20 transition-colors group overflow-hidden">
                    <div className="flex flex-col md:flex-row md:items-center justify-between p-4 md:p-5 gap-4">
                      {/* Left: Title and Location */}
                      <div className="flex-1 space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-[14px] font-semibold text-heading leading-tight group-hover:text-primary transition-colors truncate">
                            {a.templateTitle}
                          </h3>
                          {isPendingSync && (
                            <Badge variant="outline" className="text-[10px] font-semibold border-primary/30 bg-primary/5 text-primary gap-1 px-2 py-0">
                              <RefreshCw className={cn("h-2.5 w-2.5", localDraft?.syncStatus === 'syncing' && "animate-spin")} />
                              {localDraft?.syncStatus === 'syncing' ? 'Syncing…' : 'Waiting to sync'}
                              {queuedPhotoCount > 0 ? ` · ${queuedPhotoCount} photo${queuedPhotoCount === 1 ? '' : 's'}` : ''}
                            </Badge>
                          )}
                          {isSyncError && (
                            <Badge variant="outline" className="text-[10px] font-semibold border-destructive/30 bg-destructive/10 text-destructive gap-1 px-2 py-0">
                              <AlertCircle className="h-2.5 w-2.5" />
                              Sync paused
                            </Badge>
                          )}
                          {hasLocalDraft && (
                            <Badge variant="outline" className="text-[10px] font-semibold border-warning/30 bg-warning/10 text-warning gap-1 px-2 py-0">
                              <Clock className="h-2.5 w-2.5" />
                              Saved on device
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[12px] text-muted-text">
                          <MapPin className="h-3.5 w-3.5 opacity-40 shrink-0" />
                          <span className="truncate">{a.locationName}</span>
                        </div>
                      </div>

                      {/* Middle: Conditional Dates */}
                      <div className="flex items-center gap-8 md:gap-12 shrink-0 border-t md:border-t-0 pt-3 md:pt-0">
                        {isFuture && scheduledDate ? (
                          <div className="flex flex-col gap-0.5 md:items-end">
                            <span className="text-[12px] font-medium text-heading tabular-nums">
                              {format(scheduledDate, 'MMM d, yyyy')}
                            </span>
                          </div>
                        ) : deadline ? (
                          <div className="flex flex-col gap-0.5 md:items-end">
                            <span className={cn("text-[10px] font-medium tracking-tight", isOverdue ? "text-destructive" : "text-muted-text/50")}>
                              Deadline
                            </span>
                            <span className={cn(
                              "text-[12px] font-semibold tabular-nums",
                              isOverdue ? "text-destructive" : "text-heading"
                            )}>
                              {format(deadline, 'MMM d, h:mm a')}
                            </span>
                          </div>
                        ) : null}
                      </div>

                      {/* Right: Actions */}
                      <div className="shrink-0 flex items-center pt-1 md:pt-0">
                        {isFuture ? (
                          <div className="flex items-center gap-2 px-3 py-2 bg-muted/10 rounded-lg opacity-60">
                            <Clock className="h-3.5 w-3.5 text-muted-text" />
                            <span className="text-[11px] font-medium text-muted-text">Locked</span>
                          </div>
                        ) : (
                          <Button size="sm" className="h-9 px-4 font-medium text-[13px]" asChild>
                            <Link href={`/dashboard/auditor/audits/${a.id}`}>
                              {isPendingSync
                                ? 'View sync status'
                                : isSyncError
                                  ? 'Retry sync'
                                  : a.status === 'in_progress' || hasLocalDraft
                                    ? 'Resume'
                                    : 'Start audit'}
                              <ChevronRight className="ml-1.5 h-3.5 w-3.5" />
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
