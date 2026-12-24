'use client';

import { useState, useEffect } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  Timestamp
} from 'firebase/firestore';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/app-ui/table';
import { Label } from '@/components/app-ui/label';
import { Input } from '@/components/app-ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/app-ui/select';
import { Button } from '@/components/app-ui/button';
import { Card, CardContent } from '@/components/app-ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/app-ui/dropdown-menu';
import {
  CalendarIcon,
  Plus,
  Search,
  Filter,
  ArrowRight,
  FileText,
  Award
} from 'lucide-react';
import { Skeleton } from "@/components/app-ui/skeleton";
import { format, startOfDay, endOfDay } from 'date-fns';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useAuthSync } from '@/components/AuthProvider';

export default function AdminReportsPage() {
  const { isSynced, orgId } = useAuthSync();
  const [reports, setReports] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedLocation, setSelectedLocation] = useState<string>('all');

  useEffect(() => {
    if (!isSynced || !orgId) return;
    let cancelled = false;
    async function fetchLocations() {
      try {
        const locationsSnap = await getDocs(query(
          collection(db, 'locations'),
          where('organizationId', '==', orgId)
        ));
        if (!cancelled) {
          setLocations(locationsSnap.docs.map(d => ({ id: d.id, name: d.data().name })));
        }
      } catch (error) {
        console.error('Error fetching locations:', error);
      }
    }
    fetchLocations();
    return () => { cancelled = true; };
  }, [orgId, isSynced]);

  useEffect(() => {
    if (!isSynced || !orgId) return;
    let cancelled = false;
    async function fetchReports() {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'audits'),
          where('organizationId', '==', orgId),
          where('status', '==', 'completed'),
          orderBy('completedAt', 'desc')
        );

        const snap = await getDocs(q);
        let fetched = snap.docs.map(d => ({ id: d.id, ...d.data() } as any));

        if (selectedLocation !== 'all') {
          fetched = fetched.filter(r => r.locationId === selectedLocation);
        }

        if (!cancelled) {
          setReports(fetched);
        }
      } catch (error) {
        console.error('Error fetching reports:', error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    fetchReports();
    return () => { cancelled = true; };
  }, [orgId, selectedLocation, isSynced]);

  const filteredReports = reports.filter((r) =>
    r.templateTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.locationName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <DashboardShell role="admin">
        <div className="dashboard-page-container">
          <div className="page-header-section">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96 mt-2" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-[40px] w-full" />
            <Skeleton className="h-[400px] w-full rounded-xl" />
          </div>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell role="admin">
      <div className="dashboard-page-container">
        <div className="page-header-section">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-col gap-2">
              <h1 className="page-heading">Reports</h1>
              <p className="body-text text-muted-text">View and manage all completed audit reports.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text group-focus-within:text-primary transition-colors" />
            <Input
              placeholder="Search reports by template or location..."
              className="pl-9 h-9 text-[13px] font-normal bg-background border border-border text-foreground placeholder:text-muted-foreground max-w-md"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className={cn(
                  "h-9 px-3.5 gap-2 font-medium text-[13px] border-border",
                  selectedLocation !== 'all' ? "text-primary border-primary/30 bg-primary/5" : "text-muted-text"
                )}>
                  <Filter className="h-4 w-4" />
                  {selectedLocation === 'all' ? 'Filters' : locations.find(l => l.id === selectedLocation)?.name}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-[12px] font-normal text-muted-foreground px-2 py-1.5">Filter by location</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={selectedLocation} onValueChange={setSelectedLocation}>
                  <DropdownMenuRadioItem value="all" className="text-body cursor-pointer">
                    All locations
                  </DropdownMenuRadioItem>
                  <DropdownMenuSeparator />
                  {locations.map(loc => (
                    <DropdownMenuRadioItem key={loc.id} value={loc.id} className="text-body cursor-pointer">
                      {loc.name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>



        {/* Reports Table */}
        <Card className="standard-card">
          <Table>
            <TableHeader className="standard-table-header">
              <TableRow className="hover:bg-transparent">
                <TableHead className="standard-table-head">Template</TableHead>
                <TableHead className="standard-table-head">Location</TableHead>
                <TableHead className="standard-table-head">Date</TableHead>
                <TableHead className="standard-table-head text-right">Score</TableHead>
                <TableHead className="standard-table-head w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredReports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="standard-table-cell py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <FileText className="h-7 w-7 opacity-40" />
                      <p className="text-[13px]">
                        {reports.length === 0 ? 'No completed audit reports yet.' : 'No matching reports found.'}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredReports.map((report) => (
                  <TableRow
                    key={report.id}
                    className="standard-table-row group"
                  >
                    <TableCell className="standard-table-cell">
                      <Link href={`/dashboard/admin/reports/${report.id}`} className="block">
                        <span className="text-[13px] font-normal text-body group-hover:text-primary transition-colors">{report.templateTitle}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="standard-table-cell">
                      <Link href={`/dashboard/admin/reports/${report.id}`} className="block">
                        <span className="text-[13px] font-normal text-body">{report.locationName}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="standard-table-cell">
                      <Link href={`/dashboard/admin/reports/${report.id}`} className="block">
                        <span className="text-[13px] font-normal text-body">{report.completedAt ? format(report.completedAt.toDate(), 'MMM d, yyyy') : 'N/A'}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="standard-table-cell text-right">
                      {(() => {
                        const scoreVal = typeof report.finalScore === 'number'
                          ? report.finalScore
                          : (typeof report.scorePercentage === 'number' ? report.scorePercentage : null);
                        if (scoreVal === null) {
                          return (
                            <Link href={`/dashboard/admin/reports/${report.id}`} className="block">
                              <span className="text-[13px] font-medium text-muted-foreground tabular-nums"> – </span>
                            </Link>
                          );
                        }
                        const isCrit = Boolean(report.hasCriticalFailure);
                        return (
                          <Link href={`/dashboard/admin/reports/${report.id}`} className="block">
                            <span className={cn(
                              "text-[13px] font-medium tabular-nums",
                              isCrit || scoreVal < 70 ? "text-destructive" : scoreVal >= 85 ? "text-success" : "text-primary"
                            )}>
                              {scoreVal}%
                            </span>
                          </Link>
                        );
                      })()}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      <Link href={`/dashboard/admin/reports/${report.id}`} className="flex items-center justify-end text-muted-foreground group-hover:text-primary transition-colors">
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </DashboardShell>
  );
}
