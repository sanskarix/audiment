'use client';

import { useEffect, useState, useMemo } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  limit,
  onSnapshot,
  doc,
  updateDoc
} from 'firebase/firestore';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/app-ui/card';
import {
  BarChart as BarChartIcon,
  CheckCircle2,
  AlertCircle,
  ClipboardList,
  TrendingUp,
  MapPin,
  Clock,
  X
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Progress } from "@/components/app-ui/progress";
import { Button } from "@/components/app-ui/button";
import { startOfMonth } from 'date-fns';
import { cn } from '@/lib/utils';
import { Skeleton } from "@/components/app-ui/skeleton";
import { useAuthSync } from '@/components/AuthProvider';
import { getDepartmentLabel, normalizeDepartment } from '@/lib/departments';

interface DashboardStats {
  totalAuditsThisMonth: number;
  completionRate: number;
  openCorrectiveActions: number;
  locationScores: { name: string; score: number }[];
  departmentScores: { name: string; score: number }[];
}

export default function AdminDashboardPage() {
  const { isSynced, orgId } = useAuthSync();
  const [audits, setAudits] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trendAlerts, setTrendAlerts] = useState<any[]>([]);
  const [openCA, setOpenCA] = useState(0);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isSynced || !orgId) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    
    // 1. Subscribe to Locations
    const qLoc = query(collection(db, 'locations'), where('organizationId', '==', orgId));
    const unsubscribeLocations = onSnapshot(qLoc, (snap) => {
      setLocations(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error('[AdminDashboard] Locations error:', err);
    });

    // 1b. Subscribe to Templates (for department/category fallback on older audits)
    const qTpl = query(collection(db, 'auditTemplates'), where('organizationId', '==', orgId));
    const unsubscribeTemplates = onSnapshot(qTpl, (snap) => {
      setTemplates(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error('[AdminDashboard] Templates error:', err);
    });

    // 2. Subscribe to Audits
    const qAudits = query(collection(db, 'audits'), where('organizationId', '==', orgId));
    const unsubscribeAudits = onSnapshot(qAudits, (snap) => {
      setAudits(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      setLoading(false);
    }, (err) => {
      console.error('[AdminDashboard] Audits error:', err);
      setError('Failed to sync audit data.');
      setLoading(false);
    });

    // 3. Corrective Actions count
    const qCA = query(
      collection(db, 'correctiveActions'),
      where('organizationId', '==', orgId),
      where('status', 'in', ['open', 'in_progress'])
    );
    const unsubscribeCA = onSnapshot(qCA, (snap) => {
      setOpenCA(snap.size);
    });

    // 4. Trend Alerts
    const qTrend = query(
      collection(db, 'notifications'),
      where('organizationId', '==', orgId),
      where('type', '==', 'trend_alert'),
      where('isRead', '==', false)
    );
    const unsubscribeTrend = onSnapshot(qTrend, (snap) => {
      setTrendAlerts(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubscribeLocations();
      unsubscribeTemplates();
      unsubscribeAudits();
      unsubscribeCA();
      unsubscribeTrend();
    };
  }, [isSynced, orgId]);

  // Compute stats whenever audits or locations change
  const stats: DashboardStats = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    
    const thisMonthAudits = audits.filter(a => {
      const auditDate = a.scheduledDate || a.createdAt || a.completedAt;
      if (!auditDate) return false;
      try {
        const date = auditDate.toDate ? auditDate.toDate() : new Date(auditDate);
        return date >= monthStart;
      } catch (e) {
        return false;
      }
    });

    const total = thisMonthAudits.length;
    const completed = thisMonthAudits.filter(a => a.status === 'completed').length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const locMap: Record<string, string> = {};
    locations.forEach(l => { locMap[l.id] = l.name; });

    const tplCatMap: Record<string, string> = {};
    templates.forEach(t => { if (t.id && t.category) tplCatMap[t.id] = t.category; });

    const locationStats: Record<string, { total: number; count: number }> = {};
    const deptStats: Record<string, { total: number; count: number }> = {};
    
    audits.filter(a => a.status === 'completed').forEach(audit => {
      const score = audit.finalScore ?? audit.scorePercentage ?? 0;

      const currentName = locMap[audit.locationId] || audit.locationName;
      if (currentName) {
        if (!locationStats[currentName]) {
          locationStats[currentName] = { total: 0, count: 0 };
        }
        locationStats[currentName].total += score;
        locationStats[currentName].count += 1;
      }

      const rawDept = audit.templateCategory || tplCatMap[audit.templateId] || 'general';
      const deptKey = normalizeDepartment(rawDept);
      if (!deptStats[deptKey]) {
        deptStats[deptKey] = { total: 0, count: 0 };
      }
      deptStats[deptKey].total += score;
      deptStats[deptKey].count += 1;
    });

    const scores = Object.entries(locationStats).map(([name, data]) => ({
      name,
      score: Math.round(data.total / data.count)
    })).sort((a, b) => b.score - a.score);

    const departmentScores = Object.entries(deptStats).map(([key, data]) => ({
      name: getDepartmentLabel(key),
      score: Math.round(data.total / data.count)
    })).sort((a, b) => a.score - b.score);

    return {
      totalAuditsThisMonth: total,
      completionRate: rate,
      openCorrectiveActions: openCA,
      locationScores: scores,
      departmentScores,
    };
  }, [audits, locations, templates, openCA]);

  const handleDismissAlert = async (id: string) => {
    try {
      await updateDoc(doc(db, 'notifications', id), { isRead: true });
    } catch (error) {
      console.error('Error dismissing trend alert:', error);
    }
  };

  if (loading) {
    return (
      <DashboardShell role="admin">
        <div className="dashboard-page-container">
          <div className="page-header-section">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-[32px] w-[250px]" />
              <Skeleton className="h-[18px] w-[350px]" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-[148px] rounded-xl" />
            <Skeleton className="h-[148px] rounded-xl" />
            <Skeleton className="h-[148px] rounded-xl" />
          </div>
          <Skeleton className="h-[460px] w-full rounded-xl mt-6" />
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell role="admin">
      <div className="dashboard-page-container">
        <div className="page-header-section">
          <div className="flex flex-col gap-2">
            <h1 className="page-heading">Overview</h1>
            <p className="body-text text-muted-text">View key metrics and statistics across your branches.</p>
          </div>
        </div>

        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-xl mb-6 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
            <div className="flex-1">
              <h3 className="font-bold text-sm">Action Required</h3>
              <p className="text-xs mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Trend Alert Banners */}
        {trendAlerts.length > 0 && (
          <div className="flex flex-col gap-3 mb-6">
            {trendAlerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between p-4 rounded-xl border bg-warning/5 border-warning/20 text-warning transition-all"
              >
                <div className="flex items-center gap-3">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span className="text-[13px] font-medium">
                    Performance Alert – {alert.locationName || 'Location'} has scored below threshold on 3 consecutive audits.
                  </span>
                </div>
                <div className="flex items-center gap-4">
                  <Link
                    href="/dashboard/admin/reports"
                    className="text-[13px] font-semibold hover:opacity-70 transition-opacity"
                  >
                    View reports
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleDismissAlert(alert.id)}
                    className="hover:bg-warning/10 text-current"
                  >
                    <X className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Stats Grid */}

        <div className="metric-strip grid-cols-1 md:grid-cols-3">
          <div className="metric-cell">
            <span className="metric-label">Audits</span>
            <span className="metric-value">{stats?.totalAuditsThisMonth}</span>
            <span className="metric-note">Published this month</span>
          </div>

          <div className="metric-cell">
            <span className="metric-label">Completion rate</span>
            <span className={cn(
              "metric-value",
              (stats?.totalAuditsThisMonth ?? 0) === 0 ? "text-muted-text" : "text-success"
            )}>
              {(stats?.totalAuditsThisMonth ?? 0) === 0 ? '—' : `${stats?.completionRate}%`}
            </span>
            <div className="flex items-center gap-3 mt-0.5">
              <Progress value={stats?.completionRate} className="h-1 flex-1 bg-muted [&>[data-slot=progress-indicator]]:bg-success" />
              <span className="metric-note shrink-0">Completed</span>
            </div>
          </div>

          <Link
            href="/dashboard/admin/corrective-actions"
            className="metric-cell hover:bg-muted/40 transition-colors cursor-pointer group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="metric-label">Open actions</span>
              <span className="text-[12px] font-medium text-muted-foreground group-hover:text-heading transition-colors">
                View →
              </span>
            </div>
            <span className={cn(
              "metric-value",
              (stats?.openCorrectiveActions ?? 0) > 0 ? "text-destructive" : "text-heading"
            )}>
              {stats?.openCorrectiveActions}
            </span>
            <span className="metric-note">
              {(stats?.openCorrectiveActions ?? 0) > 0 ? "Require resolution" : "All clear"}
            </span>
          </Link>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="standard-card p-6">
            <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="card-section-title">Performance by Location</h3>
                <p className="card-section-subtitle">Average compliance score by location</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-muted-foreground shrink-0">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" />≥85%</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" />70–84%</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-destructive" />&lt;70%</span>
              </div>
            </div>
            <div className="h-[320px] w-full overflow-x-auto no-scrollbar">
              {!isMounted ? (
                <Skeleton className="h-full w-full rounded-lg" />
              ) : (stats?.locationScores?.length ?? 0) === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-muted-text text-center px-6">
                  Complete an audit to see scores by location.
                </div>
              ) : (
                <div
                  className="h-full"
                  style={{ minWidth: Math.max(100, (stats?.locationScores?.length || 0) * 92) > 480 ? `${(stats?.locationScores?.length || 0) * 92}px` : '100%' }}
                >
                  <ResponsiveContainer width="100%" height="100%" minHeight={320}>
                    <BarChart
                      data={[...(stats?.locationScores || [])].sort((a, b) => a.score - b.score)}
                      margin={{ top: 16, right: 16, left: -12, bottom: 28 }}
                      barSize={32}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.12} />
                      <XAxis
                        dataKey="name"
                        interval={0}
                        stroke="var(--muted-text)"
                        fontSize={11}
                        fontWeight={400}
                        tickLine={false}
                        axisLine={false}
                        tick={{ dy: 8 }}
                        tickFormatter={(val: string) => {
                          if (!val) return '';
                          const words = val.split(' - ')[0].trim().split(/\s+/);
                          const label = words[0].length <= 3 && words[1] ? `${words[0]} ${words[1]}` : words[0];
                          return label.length > 12 ? `${label.slice(0, 11)}…` : label;
                        }}
                      />
                      <YAxis
                        stroke="var(--muted-text)"
                        fontSize={11}
                        fontWeight={400}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value}%`}
                        domain={[0, 100]}
                      />
                      <Tooltip
                        cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
                        formatter={(value: any) => [`${value}%`, 'Avg. score']}
                        labelFormatter={(label: any) => String(label)}
                        contentStyle={{
                          backgroundColor: 'var(--popover)',
                          borderRadius: '8px',
                          border: '1px solid var(--border)',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                          fontSize: '12px',
                          fontWeight: '400',
                          color: 'var(--heading)'
                        }}
                      />
                      <Bar dataKey="score" radius={[4, 4, 0, 0]} barSize={32}>
                        {[...(stats?.locationScores || [])].sort((a, b) => a.score - b.score).map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.score >= 85 ? 'oklch(0.6 0.18 150)' : entry.score >= 70 ? 'oklch(0.5 0.134 242.7)' : 'oklch(0.577 0.245 27.3)'}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </Card>

          <Card className="standard-card p-6">
            <div className="mb-6">
              <h3 className="card-section-title">Performance by Department</h3>
              <p className="card-section-subtitle">Lowest-scoring areas shown first</p>
            </div>
            <div className="h-[340px] w-full">
              {stats?.departmentScores.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-muted-text">
                  Complete an audit to see scores by department.
                </div>
              ) : isMounted ? (
                <ResponsiveContainer width="100%" height="100%" minHeight={340}>
                  <BarChart data={stats?.departmentScores} margin={{ top: 20, right: 20, left: 0, bottom: 0 }} barSize={36}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                    <XAxis
                      dataKey="name"
                      stroke="var(--muted-text)"
                      fontSize={11}
                      fontWeight={400}
                      tickLine={false}
                      axisLine={false}
                      tick={{ dy: 8 }}
                    />
                    <YAxis
                      stroke="var(--muted-text)"
                      fontSize={11}
                      fontWeight={400}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value}%`}
                      domain={[0, 100]}
                    />
                    <Tooltip
                      cursor={{ fill: 'var(--muted)', opacity: 0.35 }}
                      formatter={(value: any) => [`${value}%`, 'Avg. score']}
                      contentStyle={{
                        backgroundColor: 'var(--popover)',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                        fontSize: '12px',
                        fontWeight: '400',
                        color: 'var(--heading)'
                      }}
                    />
                    <Bar dataKey="score" radius={[4, 4, 0, 0]} barSize={32}>
                      {stats?.departmentScores.map((entry, index) => (
                        <Cell
                          key={`dept-cell-${index}`}
                          fill={entry.score >= 85 ? 'oklch(0.6 0.18 150)' : entry.score >= 70 ? 'oklch(0.5 0.134 242.7)' : 'oklch(0.577 0.245 27.3)'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Skeleton className="h-full w-full rounded-xl" />
              )}
            </div>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}