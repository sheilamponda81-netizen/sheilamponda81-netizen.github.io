import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { repository } from '../services';
import type { User } from '../types/domain';
import { AuthContext } from './auth';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = () =>
      repository.currentUser().then((u) => {
        if (active) {
          setUser(u);
          setReady(true);
        }
      });
    void refresh();
    // Account changes (e.g. admin deletes a user) refresh the session.
    const unsubscribe = repository.subscribe(() => void refresh());
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const u = await repository.signIn(email, password);
    setUser(u);
    return u;
  }, []);

  const signOut = useCallback(async () => {
    await repository.signOut();
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, ready, signIn, signOut }), [user, ready, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
