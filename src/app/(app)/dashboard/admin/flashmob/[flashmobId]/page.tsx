'use client';

import Link from 'next/link';
import DashboardShell from '@/components/DashboardShell';
import { Button } from '@/components/app-ui/button';
import { Card, CardContent } from '@/components/app-ui/card';
import { Lock } from 'lucide-react';

export default function FlashmobAuditDetailsPage() {
  return (
    <DashboardShell role="admin">
      <div className="dashboard-page-container flex items-center justify-center min-h-[60vh]">
        <Card className="standard-card max-w-md w-full">
          <CardContent className="p-8 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted/40 text-muted-text">
              <Lock className="h-5 w-5" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-lg font-semibold text-heading">Custom Feature</h1>
              <p className="text-sm text-muted-text leading-relaxed">
                This verification workflow is available on request only. Please contact support if you need it enabled for your workspace.
              </p>
            </div>
            <Button asChild variant="outline" className="h-9 text-xs font-medium">
              <Link href="/dashboard/admin">Back to Overview</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
