'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';

interface AuthState {
  isSynced: boolean;
  uid: string | null;
  role: string | null;
  orgId: string | null;
  plan: string | null;
}

const AuthContext = createContext<AuthState>({
  isSynced: false,
  uid: null,
  role: null,
  orgId: null,
  plan: null,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    isSynced: false,
    uid: null,
    role: null,
    orgId: null,
    plan: null,
  });

  useEffect(() => {
    // Return the unsubscribe function
    return onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Refresh token when online so custom claims (role, orgId, plan) stay current;
          // fall back to the locally cached token when offline so field work is uninterrupted.
          if (typeof navigator === 'undefined' || navigator.onLine) {
            try {
              await user.getIdToken(true);
            } catch {
              // Offline or transient network failure – continue with cached token below
            }
          }
          const idTokenResult = await user.getIdTokenResult();
          const role = (idTokenResult.claims.role as string || '').toLowerCase() || null;
          const orgId = (idTokenResult.claims.organizationId as string) || (idTokenResult.claims.orgId as string) || null;
          const plan = (idTokenResult.claims.plan as string || 'free').toLowerCase();

          setAuthState({
            isSynced: true,
            uid: user.uid,
            role,
            orgId,
            plan,
          });
        } catch (e: any) {
          if (e.name === 'AbortError') return;
          console.error('Failed to sync auth token:', e);
          // Even if reading cached token fails, mark synced so the app doesn't hang.
          setAuthState(prev => ({ ...prev, isSynced: true, uid: user.uid }));
        }
      } else {
        // Auth state checked and found no user
        setAuthState({
          isSynced: true,
          uid: null,
          role: null,
          orgId: null,
          plan: null,
        });
      }
    });
  }, []);

  return (
    <AuthContext.Provider value={authState}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuthSync = () => useContext(AuthContext);
