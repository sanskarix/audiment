import { NextResponse } from 'next/server';
import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { getCallerInfo, unauthorized, forbidden } from '@/lib/auth-server';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// POST: Create a new user – Admin only
export async function POST(req: Request) {
  // ── Security: verify caller is an Admin ────────────────────────────────────
  const caller = await getCallerInfo(req);
  if (!caller) return unauthorized();
  if (caller.role !== 'admin') return forbidden();

  try {
    const body = await req.json();
    const { email, password, role, name, organizationId, managerId, departments } = body;

    const missing = [];
    if (!email) missing.push('email');
    if (!password) missing.push('password');
    if (!role) missing.push('role');
    if (!name) missing.push('name');
    if (!organizationId) missing.push('organizationId');

    if (missing.length > 0) {
      return NextResponse.json({ error: `Missing required fields: ${missing.join(', ')}` }, { status: 400 });
    }

    // Prevent creating users in a different organization
    if (organizationId !== caller.organizationId) {
      return forbidden();
    }

    // ─── Enforce 3-user seat cap for Free plans ─────────────────────────────
    if ((caller.plan || 'free').toLowerCase() === 'free') {
      const usersSnap = await adminDb
        .collection('users')
        .where('organizationId', '==', organizationId)
        .where('isActive', '==', true)
        .get();

      if (usersSnap.size >= 3) {
        return NextResponse.json(
          {
            error: 'Free workspace is capped at 3 team members (Owner, Manager, Auditor). Upgrade to Audiment Pro for unlimited team seats.',
            code: 'LIMIT_USERS',
          },
          { status: 403 }
        );
      }
    }

    const userRecord = await adminAuth.createUser({
      email,
      password,
      displayName: name,
    });

    const uid = userRecord.uid;

    // ─── Set custom claims immediately so the ID token carries role + org + plan ───
    await adminAuth.setCustomUserClaims(uid, {
      role: role.toLowerCase(),
      organizationId: organizationId,
      plan: caller.plan || 'free',
    });

    const userData: any = {
      uid,
      email,
      name,
      role: role.toUpperCase(),
      organizationId,
      isActive: true,
      createdAt: new Date(),
    };

    if (role.toUpperCase() === 'AUDITOR') {
      userData.managerId = managerId || null;
    }
    if (role.toUpperCase() === 'MANAGER' && Array.isArray(departments)) {
      userData.departments = departments;
    }

    await adminDb.collection('users').doc(uid).set(userData);

    return NextResponse.json({ success: true, uid }, { status: 201 });
  } catch (err: any) {
    console.error('Error creating user:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// PATCH: Update a user – Admin only
export async function PATCH(req: Request) {
  // ── Security: verify caller is an Admin ────────────────────────────────────
  const caller = await getCallerInfo(req);
  if (!caller) return unauthorized();
  if (caller.role !== 'admin') return forbidden();

  try {
    const body = await req.json();
    const { uid, name, role, managerId, departments, isFlashmobEnabled, isActive } = body;

    if (!uid) {
      return NextResponse.json({ error: 'Missing user UID' }, { status: 400 });
    }

    // Ensure the target user belongs to the caller's organization
    const targetDoc = await adminDb.collection('users').doc(uid).get();
    if (!targetDoc.exists) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    if (targetDoc.data()?.organizationId !== caller.organizationId) {
      return forbidden();
    }

    // 1. Update Auth displayName if name changed
    if (name) {
      await adminAuth.updateUser(uid, { displayName: name });
    }

    // 2. Update custom claims if role is changing (preserve orgId and plan)
    if (role) {
      const normalizedRole = role.toLowerCase();
      if (!['admin', 'manager', 'auditor'].includes(normalizedRole)) {
        return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
      }
      const authUser = await adminAuth.getUser(uid);
      const orgId = targetDoc.data()?.organizationId ?? caller.organizationId ?? '';
      const existingPlan = (authUser.customClaims?.plan as string) || caller.plan || 'free';
      await adminAuth.setCustomUserClaims(uid, {
        role: normalizedRole,
        organizationId: orgId,
        plan: existingPlan,
      });
    }

    // 3. Update Firestore document
    const updateData: any = {};
    if (name) updateData.name = name;
    if (role) updateData.role = role.toUpperCase();
    if (managerId !== undefined) updateData.managerId = managerId;
    if (Array.isArray(departments)) updateData.departments = departments;
    if (isFlashmobEnabled !== undefined) updateData.isFlashmobEnabled = isFlashmobEnabled;
    if (isActive !== undefined) {
      updateData.isActive = isActive;
      await adminAuth.updateUser(uid, { disabled: !isActive });
    }

    await adminDb.collection('users').doc(uid).update(updateData);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Error updating user:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE: Permanent deletion – Admin only
export async function DELETE(req: Request) {
  // ── Security: verify caller is an Admin ────────────────────────────────────
  const caller = await getCallerInfo(req);
  if (!caller) return unauthorized();
  if (caller.role !== 'admin') return forbidden();

  try {
    const { searchParams } = new URL(req.url);
    const uid = searchParams.get('uid');

    if (!uid) {
      return NextResponse.json({ error: 'Missing user UID' }, { status: 400 });
    }

    // Prevent deleting the root admin user safely or checking role
    const userDoc = await adminDb.collection('users').doc(uid).get();
    if (!userDoc.exists) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Ensure target belongs to the same organization
    if (userDoc.data()?.organizationId !== caller.organizationId) {
      return forbidden();
    }

    if (userDoc.data()?.role === 'ADMIN') {
      return NextResponse.json({ error: 'Cannot delete admin account' }, { status: 403 });
    }

    // Execute both delete operations in parallel
    await Promise.all([
      adminAuth.deleteUser(uid),
      adminDb.collection('users').doc(uid).delete()
    ]);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('Error deleting user:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
