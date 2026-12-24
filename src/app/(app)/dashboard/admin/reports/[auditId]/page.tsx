'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import DashboardShell from '@/components/DashboardShell';
import AuditReportDocument from '@/components/AuditReportDocument';
import { calculateAuditScore, ScoreInputQuestion, QuestionType, Severity } from '@/lib/scoring';
import { db } from '@/lib/firebase';
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  orderBy,
  updateDoc,
} from 'firebase/firestore';
import { Clock } from 'lucide-react';
import { useAuthSync } from '@/components/AuthProvider';

export default function AuditReportDetailPage() {
  const { isSynced, orgId, plan } = useAuthSync();
  const { auditId } = useParams();
  const [audit, setAudit] = useState<any>(null);
  const [responses, setResponses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSynced) return;
    async function fetchReportData() {
      try {
        const auditDoc = await getDoc(doc(db, 'audits', auditId as string));
        if (!auditDoc.exists()) return;
        const auditData = { id: auditDoc.id, ...auditDoc.data() } as any;
        if (orgId && auditData.organizationId && auditData.organizationId !== orgId) {
          return;
        }

        let responsesData: any[] = [];
        try {
          const responsesSnap = await getDocs(query(
            collection(db, 'auditResponses'),
            where('auditId', '==', auditId)
          ));
          responsesData = responsesSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as any[];
        } catch (respErr) {
          // Fallback to scoringTrace if auditResponses read is restricted on legacy documents
          if (Array.isArray(auditData.scoringTrace)) {
            responsesData = auditData.scoringTrace.map((t: any, idx: number) => ({
              id: `${auditId}_${t.questionId || idx}`,
              questionId: t.questionId,
              questionText: t.questionText || ' – ',
              questionType: t.questionType || 'yes_no',
              severity: t.severity || 'medium',
              answer: typeof t.rawAnswer === 'string' ? t.rawAnswer.toLowerCase() : null,
              score: typeof t.rawAnswer === 'number' ? t.rawAnswer : null,
              order: idx + 1,
            }));
          } else {
            console.warn('Could not load auditResponses:', respErr);
          }
        }

        let templateQuestions: Record<string, any> = {};
        if (auditData.templateId) {
          try {
            const qSnap = await getDocs(query(
              collection(db, 'auditTemplates', auditData.templateId, 'questions'),
              orderBy('order', 'asc')
            ));
            qSnap.docs.forEach((d) => { templateQuestions[d.id] = { id: d.id, ...d.data() }; });
          } catch (_) { /* template may be deleted */ }
        }

        const enriched = responsesData.map((r: any) => {
          const tq = templateQuestions[r.questionId];
          return {
            ...r,
            questionText: r.questionText || tq?.questionText || ' – ',
            severity: r.severity || tq?.severity || 'medium',
            questionType: r.questionType || tq?.questionType || 'yes_no',
            order: r.order ?? tq?.order ?? 0,
          };
        });

        const scoringInput: ScoreInputQuestion[] = enriched
          .filter((r: any) => {
            const ans = String(r.answer || '').toLowerCase();
            if (r.questionType === 'yes_no') return ans === 'yes' || ans === 'no';
            return r.score !== null && r.score !== undefined;
          })
          .map((r: any) => {
            const ans = String(r.answer || '').toLowerCase();
            return {
              questionId: r.questionId,
              questionText: r.questionText,
              questionType: r.questionType as QuestionType,
              severity: (r.severity || 'medium') as Severity,
              answer: r.questionType === 'yes_no'
                ? (ans === 'yes' ? 'Yes' : 'No')
                : (r.score ?? null),
            };
          });

        if (scoringInput.length > 0) {
          const reScore = calculateAuditScore(scoringInput);
          auditData.finalScore = reScore.finalScore;
          auditData.scorePercentage = reScore.finalScore;
          auditData.grade = reScore.grade;
          auditData.hasCriticalFailure = reScore.hasCriticalFailure;
          auditData.criticalFailureCount = reScore.criticalFailureCount;
          auditData.scoringTrace = reScore.trace;
          auditData.weightedEarned = reScore.weightedEarned;
          auditData.weightedMax = reScore.weightedMax;

          const stored = auditDoc.data();
          const needsSync =
            stored.finalScore !== reScore.finalScore ||
            stored.scorePercentage !== reScore.finalScore ||
            stored.grade !== reScore.grade ||
            Boolean(stored.hasCriticalFailure) !== reScore.hasCriticalFailure ||
            (stored.criticalFailureCount ?? 0) !== reScore.criticalFailureCount ||
            stored.scoringVersion !== reScore.scoringVersion;

          if (needsSync) {
            try {
              await updateDoc(doc(db, 'audits', auditId as string), {
                finalScore: reScore.finalScore,
                scorePercentage: reScore.finalScore,
                grade: reScore.grade,
                hasCriticalFailure: reScore.hasCriticalFailure,
                criticalFailureCount: reScore.criticalFailureCount,
                scoringVersion: reScore.scoringVersion,
                scoringTrace: reScore.trace,
                weightedEarned: reScore.weightedEarned,
                weightedMax: reScore.weightedMax,
              });
            } catch (_) { /* non-critical; ignore permission errors */ }
          }
        }

        if (!auditData.assignedAuditorName && (auditData.assignedAuditorId || auditData.auditorId)) {
          try {
            const audSnap = await getDoc(doc(db, 'users', auditData.assignedAuditorId || auditData.auditorId));
            if (audSnap.exists()) {
              auditData.assignedAuditorName = audSnap.data().name || audSnap.data().email;
            }
          } catch (_) { /* non-critical */ }
        }

        setAudit(auditData);
        setResponses(enriched);
      } catch (error: any) {
        if (error.name === 'AbortError') return;
        console.error('Error fetching report:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchReportData();
  }, [auditId, isSynced, orgId]);

  if (loading) {
    return (
      <DashboardShell role="admin">
        <div className="flex items-center justify-center min-h-[400px]">
          <Clock className="h-5 w-5 animate-spin text-muted-foreground/50" />
        </div>
      </DashboardShell>
    );
  }

  if (!audit) {
    return (
      <DashboardShell role="admin">
        <div className="text-center py-20">
          <p className="text-muted-foreground text-[13px]">Audit report not found.</p>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell role="admin">
      <AuditReportDocument
        audit={audit}
        responses={responses}
        backHref="/dashboard/admin/reports"
        plan={plan}
      />
    </DashboardShell>
  );
}
