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
  doc,
  getDoc,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/app-ui/dropdown-menu';
import { Badge } from '@/components/app-ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/app-ui/card';
import { Filter, MapPin, ArrowRight, CheckSquare, Search } from 'lucide-react';
import { Skeleton } from "@/components/app-ui/skeleton";
import { format } from 'date-fns';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useAuthSync } from '@/components/AuthProvider';

export default function ManagerReportsPage() {
  const { isSynced, uid, orgId } = useAuthSync();
  const [reports, setReports] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Filters
  const [selectedLocation, setSelectedLocation] = useState<string>('all');


  const fetchReports = async (ids?: string[], orgIdFetched?: string) => {
    setLoading(true);
    try {
      const activeIds = ids || locations.map(l => l.id);
      const organizationId = orgIdFetched || orgId;
      if (!organizationId) {
        setReports([]);
        return;
      }

      let q = query(
        collection(db, 'audits'),
        where('organizationId', '==', organizationId),
        where('status', '==', 'completed'),
        orderBy('completedAt', 'desc')
      );

      const snap = await getDocs(q);
      let fetched = snap.docs.map(d => ({ id: d.id, ...d.data() } as any));

      if (activeIds.length > 0) {
        const activeSet = new Set(activeIds);
        fetched = fetched.filter(r => activeSet.has(r.locationId));
      } else {
        fetched = [];
      }

      if (selectedLocation !== 'all') {
        fetched = fetched.filter(r => r.locationId === selectedLocation);
      }

      setReports(fetched);
    } catch (error) {
      console.error("[ManagerReports] Error fetching reports:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isSynced) return;
    if (!uid || !orgId) {
      setLoading(false);
      return;
    }

    async function fetchInitialData() {
      try {
        // Robust Fetch for Location IDs
        let locationIds: string[] = [];
        
        // Strategy 1: Check User Document
        const userRef = doc(db, 'users', uid!);
        const userSnap = await getDoc(userRef);
        const userData = userSnap.data();
        
        if (userData?.assignedLocationIds || userData?.assignedLocations) {
          locationIds = userData?.assignedLocationIds || userData?.assignedLocations || [];
          console.log('Manager Reports - Found locations in user doc:', locationIds);
        }
        
        // Strategy 2: Fallback to Locations Collection Query
        if (locationIds.length === 0) {
          const snap1 = await getDocs(query(
            collection(db, 'locations'),
            where('organizationId', '==', orgId!),
            where('assignedManagerIds', 'array-contains', uid!)
          )).catch(() => ({ docs: [] }));
          const snap2 = await getDocs(query(
            collection(db, 'locations'),
            where('organizationId', '==', orgId!),
            where('managerIds', 'array-contains', uid!)
          )).catch(() => ({ docs: [] }));
          const snap3 = await getDocs(query(
            collection(db, 'locations'),
            where('organizationId', '==', orgId!),
            where('assignedManagerId', '==', uid!)
          )).catch(() => ({ docs: [] }));
          const snap4 = await getDocs(query(
            collection(db, 'locations'),
            where('organizationId', '==', orgId!),
            where('managerId', '==', uid!)
          )).catch(() => ({ docs: [] }));
          
          const foundIds = new Set<string>();
          snap1.docs.forEach((d: any) => foundIds.add(d.id));
          snap2.docs.forEach((d: any) => foundIds.add(d.id));
          snap3.docs.forEach((d: any) => foundIds.add(d.id));
          snap4.docs.forEach((d: any) => foundIds.add(d.id));
          locationIds = Array.from(foundIds);

          if (locationIds.length === 0) {
            const allLocs = await getDocs(query(
              collection(db, 'locations'),
              where('organizationId', '==', orgId!)
            )).catch(() => ({ docs: [] }));
            locationIds = allLocs.docs.map((d: any) => d.id);
          }
          console.log('Manager Reports - Found locations via collection query:', locationIds);
        }

        if (locationIds.length === 0) {
           setReports([]);
           setLocations([]);
           setLoading(false);
           return;
        }

        const locationsCollSnap = await getDocs(query(
          collection(db, 'locations'),
          where('organizationId', '==', orgId!)
        ));
        
        const locationSet = new Set(locationIds);
        const locs = locationsCollSnap.docs
          .filter(d => locationSet.has(d.id))
          .map(d => ({ id: d.id, name: d.data().name }));

        setLocations(locs);
        await fetchReports(locs.map(l => l.id), orgId!);
      } catch (error) {
        console.error('[ManagerReports] Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchInitialData();
  }, [uid, orgId, isSynced]);

  useEffect(() => {
    if (locations.length > 0) fetchReports();
  }, [selectedLocation]);

  if (loading) {
    return (
      <DashboardShell role="manager">
        <div className="dashboard-page-container">
          <div className="page-header-section">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96 mt-2" />
          </div>
          <Skeleton className="h-[120px] w-full rounded-xl mb-6" />
          <div className="border border-border/40 rounded-xl overflow-hidden">
            <Skeleton className="h-12 w-full rounded-none" />
            <Skeleton className="h-96 w-full rounded-none mt-2" />
          </div>
        </div>
      </DashboardShell>
    );
  }

  const filteredReports = reports.filter((r) =>
    r.templateTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.locationName?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardShell role="manager">
      <div className="dashboard-page-container">
        <div className="page-header-section">
          <div className="flex flex-col gap-2">
            <h1 className="page-heading">Reports</h1>
            <p className="body-text">View and manage all completed audit reports.</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text group-focus-within:text-primary transition-colors" />
            <Input
              placeholder="Search reports by template or location..."
              className="pl-9 h-9 bg-background text-[13px] border border-border max-w-md"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className={cn(
                  "h-9 px-3.5 gap-2 font-medium text-[13px] border-border",
                  selectedLocation !== 'all' ? "text-primary border-primary/20 bg-primary/5" : "text-muted-text"
                )}>
                  <Filter className="h-4 w-4" />
                  {selectedLocation === 'all' ? 'Filters' : locations.find(l => l.id === selectedLocation)?.name}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-[12px] font-normal text-muted-foreground px-2 py-1.5">Filter by location</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={selectedLocation} onValueChange={setSelectedLocation}>
                  <DropdownMenuRadioItem value="all" className="text-body cursor-pointer">
                    All Locations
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
              {loading ? (
                [1, 2, 3, 4, 5].map(i => (
                  <TableRow key={i} className="animate-pulse">
                    <TableCell colSpan={5} className="h-16 bg-muted/5" />
                  </TableRow>
                ))
              ) : filteredReports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="standard-table-cell py-16 text-center">
                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                      <CheckSquare className="h-7 w-7 opacity-40" />
                      <p className="text-[13px]">
                        {reports.length === 0
                          ? (locations.length === 0 ? "No locations assigned." : "No completed reports.")
                          : "No matching reports found."}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredReports.map((report) => (
                  <TableRow
                    key={report.id}
                    className="standard-table-row group cursor-pointer"
                  >
                    <TableCell className="standard-table-cell">
                      <Link href={`/dashboard/manager/reports/${report.id}`} className="block">
                        <span className="text-[13px] font-normal text-body group-hover:text-primary transition-colors">{report.templateTitle}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="standard-table-cell">
                      <Link href={`/dashboard/manager/reports/${report.id}`} className="block">
                        <span className="text-[13px] font-normal text-body">{report.locationName}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="standard-table-cell">
                      <Link href={`/dashboard/manager/reports/${report.id}`} className="block">
                        <span className="text-[13px] font-normal text-muted-text">{report.completedAt ? format(report.completedAt.toDate(), 'MMM d, yyyy') : 'N/A'}</span>
                      </Link>
                    </TableCell>
                    <TableCell className="standard-table-cell text-right">
                      {(() => {
                        const scoreVal = typeof report.finalScore === 'number'
                          ? report.finalScore
                          : (typeof report.scorePercentage === 'number' ? report.scorePercentage : null);
                        if (scoreVal === null) {
                          return (
                            <Link href={`/dashboard/manager/reports/${report.id}`} className="block">
                              <span className="text-[13px] font-medium text-muted-foreground tabular-nums">—</span>
                            </Link>
                          );
                        }
                        const isCrit = Boolean(report.hasCriticalFailure);
                        return (
                          <Link href={`/dashboard/manager/reports/${report.id}`} className="block">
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
                    <TableCell className="standard-table-cell">
                      <Link href={`/dashboard/manager/reports/${report.id}`} className="flex items-center justify-end text-muted-foreground group-hover:text-primary transition-colors">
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
