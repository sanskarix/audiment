import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { FieldValue, Timestamp } from 'firebase-admin/firestore';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(request: Request) {
  // Check for authorization (e.g. Vercel Cron Secret)
  const authHeader = request.headers.get('authorization');
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const now = Timestamp.now();
  const summary: any = {
    auditsProcessed: 0,
    missedAudits: 0,
    caRemindersSent: 0
  };

  try {
    // 1. Check for Missed Audits
    // Audits that are not completed or missed and the deadline has passed
    const auditsRef = adminDb.collection('audits');
    const missedAuditsQuery = auditsRef
      .where('status', 'in', ['published', 'assigned', 'in_progress'])
      .where('deadline', '<', now);
    
    const missedAuditsSnap = await missedAuditsQuery.get();
    summary.auditsProcessed = missedAuditsSnap.size;

    // Cache org notification settings so we only read once per org
    const orgSettingsCache = new Map<string, { missedAuditAlert: boolean; correctiveOverdueAlert: boolean }>();
    const getOrgNotifSettings = async (orgId: string) => {
      if (!orgId) return { missedAuditAlert: true, correctiveOverdueAlert: true };
      const cached = orgSettingsCache.get(orgId);
      if (cached) return cached;
      try {
        const snap = await adminDb.collection('organizations').doc(orgId).get();
        const ns = snap.data()?.notificationSettings || {};
        const result = {
          missedAuditAlert: ns.missedAuditAlert !== false,
          correctiveOverdueAlert: ns.correctiveOverdueAlert !== false,
        };
        orgSettingsCache.set(orgId, result);
        return result;
      } catch {
        const fallback = { missedAuditAlert: true, correctiveOverdueAlert: true };
        orgSettingsCache.set(orgId, fallback);
        return fallback;
      }
    };

    for (const doc of missedAuditsSnap.docs) {
      try {
        const audit = doc.data();
        const auditId = doc.id;

        // Update audit status
        await doc.ref.update({
          status: 'missed',
          updatedAt: FieldValue.serverTimestamp()
        });
        summary.missedAudits++;

        const settings = await getOrgNotifSettings(audit.organizationId);
        if (!settings.missedAuditAlert) continue;

        // Notify Manager, Assigned Auditor & Admins
        const adminsSnap = await adminDb.collection('users')
          .where('organizationId', '==', audit.organizationId)
          .where('role', '==', 'ADMIN')
          .get();

        const adminIds = adminsSnap.docs.map(d => d.id);
        const recipientIds = new Set<string>([
          ...(audit.assignedManagerId ? [audit.assignedManagerId] : []),
          ...(audit.assignedAuditorId ? [audit.assignedAuditorId] : []),
          ...adminIds,
        ]);

        for (const recipientId of Array.from(recipientIds)) {
          if (!recipientId) continue;
          const recipientDoc = await adminDb.collection('users').doc(recipientId).get();
          const recipientRole = (recipientDoc.data()?.role || 'manager').toLowerCase();

          await adminDb.collection('notifications').add({
            organizationId: audit.organizationId,
            recipientId,
            recipientRole,
            type: 'audit_missed',
            title: `Audit Missed: ${audit.templateTitle || 'Inspection'}`,
            message: `The audit for ${audit.locationName || 'location'} has passed its deadline and is now marked as missed.`,
            relatedId: auditId,
            isRead: false,
            createdAt: FieldValue.serverTimestamp()
          });
        }
      } catch (itemErr) {
        console.error('[check-missed-audits] Error processing missed audit:', doc.id, itemErr);
      }
    }

    // 2. Check for Corrective Action Deadlines (6 hours before)
    // Deadline is between (now) and (now + 6 hours)
    const sixHoursLater = new Timestamp(now.seconds + (6 * 60 * 60), now.nanoseconds);
    const caRef = adminDb.collection('correctiveActions');
    const caReminderQuery = caRef
      .where('status', 'in', ['open', 'in_progress'])
      .where('deadline', '>', now)
      .where('deadline', '<=', sixHoursLater);
    
    const caSnap = await caReminderQuery.get();

    for (const doc of caSnap.docs) {
      try {
        const ca = doc.data();
        if (ca.reminderSent === true || !ca.assignedManagerId) {
          continue;
        }

        const settings = await getOrgNotifSettings(ca.organizationId);
        if (!settings.correctiveOverdueAlert) continue;

        await adminDb.collection('notifications').add({
          organizationId: ca.organizationId,
          recipientId: ca.assignedManagerId,
          recipientRole: 'manager',
          type: 'corrective_action',
          title: 'Corrective Action Due Soon',
          message: `${ca.questionText || 'Task'} at ${ca.locationName || 'location'} is due in less than 6 hours.`,
          relatedId: ca.auditId || doc.id,
          isRead: false,
          createdAt: FieldValue.serverTimestamp()
        });

        await doc.ref.update({
          reminderSent: true
        });
        summary.caRemindersSent++;
      } catch (itemErr) {
        console.error('[check-missed-audits] Error sending CA reminder:', doc.id, itemErr);
      }
    }

    return NextResponse.json({
      success: true,
      timestamp: now.toDate().toISOString(),
      summary
    });
  } catch (error: any) {
    console.error('Cron job failed:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
