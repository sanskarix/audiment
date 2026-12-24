'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { format } from 'date-fns';
import { ArrowLeft, Download, Clock } from 'lucide-react';
import { Button } from '@/components/app-ui/button';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/app-ui/dialog';
import { cn } from '@/lib/utils';
import { exportElementToPDF, buildAuditPDFFilename } from '@/lib/pdf-export';

interface AuditReportDocumentProps {
  audit: any;
  responses: any[];
  backHref: string;
  plan?: string | null;
}

function getScoreTone(score: number, hasCriticalFailure = false) {
  if (hasCriticalFailure) return { text: 'text-destructive', badge: 'bg-destructive/10 text-destructive' };
  if (score >= 85) return { text: 'text-success', badge: 'bg-success/10 text-success' };
  if (score >= 70) return { text: 'text-primary', badge: 'bg-primary/10 text-primary' };
  return { text: 'text-destructive', badge: 'bg-destructive/10 text-destructive' };
}

function getGradeLabel(grade?: string, score = 0, hasCriticalFailure = false) {
  if (hasCriticalFailure) return 'Critical fail';
  switch (grade) {
    case 'excellent': return 'Excellent';
    case 'good': return 'Good';
    case 'needs_improvement': return 'Needs improvement';
    case 'critical_fail': return 'Critical fail';
    case 'fail': return 'Fail';
    default:
      if (score >= 90) return 'Excellent';
      if (score >= 75) return 'Good';
      if (score >= 60) return 'Needs improvement';
      return 'Fail';
  }
}

function formatSeverity(sev?: string) {
  const s = String(sev || 'medium').toLowerCase();
  if (s === 'critical') return 'Critical';
  if (s === 'low') return 'Low';
  return 'Medium';
}

export default function AuditReportDocument({
  audit,
  responses,
  backHref,
  plan,
}: AuditReportDocumentProps) {
  const [selectedSeverity, setSelectedSeverity] = useState<'all' | 'critical' | 'medium' | 'low'>('all');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const score = typeof audit.finalScore === 'number'
    ? audit.finalScore
    : (typeof audit.scorePercentage === 'number' ? audit.scorePercentage : 0);

  const sortedResponses = [...responses].sort((a, b) => (a.order || 0) - (b.order || 0));

  const isCritFail = (r: any) => {
    const t = audit.scoringTrace?.find((x: any) => x.questionId === r.questionId);
    if (t) return Boolean(t.isCriticalFailure);
    const a = String(r.answer || '').toLowerCase();
    const isCritical = String(r.severity || '').toLowerCase() === 'critical';
    if (!isCritical) return false;
    if (r.questionType === 'yes_no') return a !== 'yes';
    const hasScore = r.score !== null && r.score !== undefined;
    return hasScore ? r.score < 6 : false;
  };

  const isPassed = (r: any) => {
    const a = String(r.answer || '').toLowerCase();
    if (r.questionType === 'yes_no') return a === 'yes';
    const hasScore = r.score !== null && r.score !== undefined;
    return hasScore && r.score >= 6;
  };

  const isFailed = (r: any) => {
    const a = String(r.answer || '').toLowerCase();
    if (r.questionType === 'yes_no') return a === 'no';
    const hasScore = r.score !== null && r.score !== undefined;
    return hasScore && r.score < 6;
  };

  const passedCount = sortedResponses.filter(isPassed).length;
  const failedCount = sortedResponses.filter(isFailed).length;
  const criticalFailCount = sortedResponses.filter(isCritFail).length;
  const hasCriticalFailure = criticalFailCount > 0 || Boolean(audit.hasCriticalFailure);
  const tone = getScoreTone(score, hasCriticalFailure);
  const gradeLabel = getGradeLabel(audit.grade, score, hasCriticalFailure);

  const orderedFindings = [
    ...sortedResponses.filter(isCritFail),
    ...sortedResponses.filter((r) => !isCritFail(r) && isFailed(r)),
    ...sortedResponses.filter((r) => !isCritFail(r) && !isFailed(r) && isPassed(r)),
    ...sortedResponses.filter((r) => !isCritFail(r) && !isFailed(r) && !isPassed(r)),
  ];

  const filteredFindings = selectedSeverity === 'all'
    ? orderedFindings
    : orderedFindings.filter((r) => String(r.severity || 'medium').toLowerCase() === selectedSeverity);

  const exportToPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    try {
      const filename = buildAuditPDFFilename(audit.locationName, audit.templateTitle);
      await exportElementToPDF(reportRef.current, filename, {
        isFreePlan: !plan || plan.toLowerCase() === 'free',
      });
    } catch (error: any) {
      console.error('PDF export failed:', error);
      alert('Failed to generate PDF: ' + (error?.message || error));
    } finally {
      setIsExporting(false);
    }
  };

  const severityBuckets = (['critical', 'medium', 'low'] as const)
    .map((sev) => {
      const items = sortedResponses.filter((r) => String(r.severity || 'medium').toLowerCase() === sev);
      return {
        key: sev,
        label: sev === 'critical' ? 'Critical' : sev === 'medium' ? 'Medium' : 'Low',
        total: items.length,
        passed: items.filter(isPassed).length,
        failed: items.filter(isFailed).length,
      };
    })
    .filter((b) => b.total > 0);

  const completedDate = audit.completedAt?.toDate
    ? format(audit.completedAt.toDate(), 'MMM d, yyyy')
    : ' – ';

  return (
    <div className="dashboard-page-container">
      {/* Breadcrumb + Export */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 min-w-0">
          <Link
            href={backHref}
            className="h-8 w-8 shrink-0 flex items-center justify-center rounded-[8px] border border-border bg-background text-muted-foreground hover:text-heading hover:bg-muted/40 transition-colors"
            aria-label="Back to reports"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </Link>
          <div className="flex items-center gap-1.5 text-[13px] min-w-0">
            <Link href={backHref} className="text-muted-foreground hover:text-heading transition-colors shrink-0">
              Reports
            </Link>
            <span className="text-muted-foreground/60">/</span>
            <span className="text-heading truncate">{audit.templateTitle}</span>
          </div>
        </div>

        <Button
          onClick={exportToPDF}
          disabled={isExporting}
          variant="outline"
          className="h-9 px-3.5 gap-2 text-[13px] font-medium border-border text-heading shrink-0"
        >
          {isExporting ? <Clock className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
          {isExporting ? 'Exporting…' : 'Export PDF'}
        </Button>
      </div>

      {/* Report body (captured for PDF export) */}
      <div ref={reportRef} className="space-y-6">
        {/* Clean Summary Header Card */}
        <div className="standard-card px-6 md:px-8 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="min-w-0 space-y-2">
            <h1 className="text-[20px] md:text-[22px] font-semibold text-heading tracking-[-0.02em] leading-snug">
              {audit.templateTitle}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] text-muted-foreground">
              <span>{audit.locationName || ' – '}</span>
              <span className="text-border">·</span>
              <span className="tabular-nums">{completedDate}</span>
              <span className="text-border">·</span>
              <span>{audit.assignedAuditorName || 'System'}</span>
            </div>
          </div>

          <div className="sm:text-right shrink-0 space-y-1">
            <div className={cn('text-[34px] font-semibold tabular-nums tracking-[-0.03em] leading-none', tone.text)}>
              {score}%
            </div>
            <p className="text-[12.5px] text-muted-foreground tabular-nums">
              <span className={cn('font-medium', tone.text)}>{gradeLabel}</span>
              <span className="mx-1.5 text-border">·</span>
              {passedCount} passed, {failedCount} failed
            </p>
          </div>
        </div>

        {/* Findings Card */}
        <div className="standard-card overflow-hidden">
          <div className="px-6 md:px-8 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedSeverity('all')}
                className={cn(
                  'h-8 px-3 rounded-[7px] text-[12.5px] font-medium transition-colors cursor-pointer',
                  selectedSeverity === 'all'
                    ? 'bg-muted text-heading'
                    : 'text-muted-foreground hover:text-heading hover:bg-muted/50'
                )}
              >
                All ({sortedResponses.length})
              </button>
              {severityBuckets.map((bucket) => {
                const isSelected = selectedSeverity === bucket.key;
                return (
                  <button
                    key={bucket.key}
                    type="button"
                    onClick={() => setSelectedSeverity(isSelected ? 'all' : bucket.key)}
                    className={cn(
                      'h-8 px-3 rounded-[7px] text-[12.5px] font-medium transition-colors cursor-pointer tabular-nums',
                      isSelected
                        ? 'bg-muted text-heading'
                        : 'text-muted-foreground hover:text-heading hover:bg-muted/50'
                    )}
                  >
                    {bucket.label} ({bucket.passed}/{bucket.total})
                  </button>
                );
              })}
            </div>

            <span className="text-[12px] text-muted-foreground tabular-nums">
              {filteredFindings.length} {filteredFindings.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          <div className="divide-y divide-border">
            {filteredFindings.length === 0 ? (
              <div className="px-6 md:px-8 py-14 text-center text-[13px] text-muted-foreground">
                No findings recorded for this severity.
              </div>
            ) : (
              filteredFindings.map((resp) => {
                const isCrit = isCritFail(resp);
                const a = String(resp.answer || '').toLowerCase();
                const isYes = a === 'yes';
                const isNo = a === 'no';
                const isRating = resp.questionType !== 'yes_no';
                const hasRatingScore = isRating && resp.score !== null && resp.score !== undefined;
                const passed = isPassed(resp);
                const unanswered = !isYes && !isNo && !hasRatingScore;

                const noteText = resp.notes?.trim();
                const isSystemBoilerplate =
                  !noteText ||
                  noteText === 'Verified compliant.' ||
                  noteText.startsWith('Non-compliance logged during inspection:');
                const showUserNote = !isSystemBoilerplate;

                return (
                  <div key={resp.id} className="px-6 md:px-8 py-4.5">
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <span
                          className={cn(
                            'mt-[7px] h-1.5 w-1.5 rounded-full shrink-0',
                            isCrit || (!passed && !unanswered)
                              ? 'bg-destructive'
                              : passed
                                ? 'bg-success'
                                : 'bg-muted-foreground/40'
                          )}
                        />

                        <div className="min-w-0 flex-1 space-y-1">
                          <p className={cn(
                            'text-[13.5px] leading-snug',
                            resp.questionText === ' – ' ? 'text-muted-foreground italic' : 'text-heading font-normal'
                          )}>
                            {resp.questionText}
                          </p>

                          {(isCrit || showUserNote) && (
                            <div className="space-y-1.5 pt-0.5">
                              {isCrit && (
                                <p className="text-[12px] text-destructive font-medium">
                                  Critical failure
                                </p>
                              )}
                              {showUserNote && (
                                <p className="text-[12.5px] text-muted-foreground leading-relaxed pl-3 border-l-2 border-border">
                                  {noteText}
                                </p>
                              )}
                            </div>
                          )}

                          {resp.photoUrls?.length > 0 && (
                            <div className="flex flex-wrap gap-2 pt-2">
                              {resp.photoUrls.map((url: string, pi: number) => (
                                <button
                                  key={pi}
                                  type="button"
                                  onClick={() => setSelectedImage(url)}
                                  className="h-12 w-12 rounded-[6px] overflow-hidden border border-border bg-muted/20 hover:opacity-85 transition-opacity cursor-pointer"
                                >
                                  <Image
                                    src={url}
                                    alt={`Evidence ${pi + 1}`}
                                    width={48}
                                    height={48}
                                    className="h-full w-full object-cover"
                                    unoptimized
                                  />
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0 text-right pt-0.5 flex items-center gap-3">
                        <span className="hidden sm:inline text-[12px] text-muted-foreground">
                          {formatSeverity(resp.severity)}
                        </span>
                        {unanswered ? (
                          <span className="text-[13px] text-muted-foreground w-10 text-right"> – </span>
                        ) : isRating ? (
                          <span className={cn('text-[13px] font-medium tabular-nums w-10 text-right', passed ? 'text-success' : 'text-destructive')}>
                            {resp.score ?? 0}/10
                          </span>
                        ) : (
                          <span className={cn('text-[13px] font-medium w-10 text-right', passed ? 'text-success' : 'text-destructive')}>
                            {isYes ? 'Yes' : 'No'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quiet unboxed footer */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-1 text-[11px] text-muted-foreground">
          <span>Generated {format(new Date(), 'MMM d, yyyy · h:mm a')} · Audiment</span>
          <span className="font-mono">{String(audit.id)}</span>
        </div>
      </div>

      {/* Image lightbox */}
      <Dialog open={!!selectedImage} onOpenChange={(open) => !open && setSelectedImage(null)}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 border-none bg-transparent shadow-none flex items-center justify-center">
          <DialogTitle className="sr-only">Evidence Photo</DialogTitle>
          <DialogDescription className="sr-only">Full-size view of the audit response evidence.</DialogDescription>
          <div className="p-4">
            {selectedImage && (
              <Image
                src={selectedImage}
                alt="Full-size evidence"
                width={1200}
                height={800}
                className="max-w-full max-h-[85vh] object-contain rounded-[10px] border border-border"
                unoptimized
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
