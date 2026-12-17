import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, getToken, setToken, type Profile, type User } from '../lib/api';

interface Toast { id: number; msg: string; kind: 'success' | 'error' }
interface Ctx {
  user: User | null; loadingUser: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  toast: (msg: string, kind?: 'success' | 'error') => void;
  profile: Profile | null; refreshProfile: () => Promise<void>;
}
const AppCtx = createContext<Ctx>(null as any);
export const useApp = () => useContext(AppCtx);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((msg: string, kind: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const refreshProfile = useCallback(async () => {
    try { const site = await api<{ profile: Profile }>('/api/site'); setProfile(site.profile); } catch { /* keep null */ }
  }, []);

  useEffect(() => { refreshProfile(); }, [refreshProfile]);
  useEffect(() => {
    if (!getToken()) { setLoadingUser(false); return; }
    api<{ user: User }>('/api/auth/me')
      .then((r) => setUser(r.user))
      .catch(() => setToken(null))
      .finally(() => setLoadingUser(false));
  }, []);

  const login = async (email: string, password: string) => {
    const r = await api<{ token: string; user: User }>('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    setToken(r.token); setUser(r.user); return r.user;
  };
  const register = async (name: string, email: string, password: string) => {
    const r = await api<{ token: string; user: User }>('/api/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) });
    setToken(r.token); setUser(r.user); return r.user;
  };
  const logout = () => { setToken(null); setUser(null); toast('Logged out. See you soon!'); };

  return (
    <AppCtx.Provider value={{ user, loadingUser, login, register, logout, toast, profile, refreshProfile }}>
      {children}
      <div className="fixed bottom-5 left-1/2 z-[100] flex w-full max-w-md -translate-x-1/2 flex-col items-center gap-2 px-4" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-in w-auto max-w-full rounded-full px-5 py-3 text-sm font-semibold shadow-2xl ${t.kind === 'error' ? 'bg-red-500 text-white' : 'grad-bg text-white'}`}>{t.msg}</div>
        ))}
      </div>
    </AppCtx.Provider>
  );
}
