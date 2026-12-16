import { createContext, useCallback, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { authService } from '../modules/auth/services/auth.service';
import type { AuthUser, LoginRequest, Permiso } from '../modules/auth/types/auth.types';
import { canAccess, effectiveSession, initialView } from './effectiveSession';
import { discardProtectedResponses, resetDeniedReads } from '../services/api';
import { navItems, type NavItem } from '../router/navItems';

const KEY_USER = 'sigem_user';
const KEY_TOKEN = 'sigem_token';

interface AuthContextValue {
  shell: { name?: string; company?: string; role?: string; links: NavItem[] };
  user: AuthUser | null;
  pending: boolean;
  failed: boolean;
  revision: number;
  retry: () => void;
  login: (req: LoginRequest) => Promise<AuthUser>;
  logout: () => void;
  /** Solo oculta/muestra UI. La autorización real la valida el backend (RNF-15). */
  can: (permiso: Permiso) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const cache = useQueryClient();
  const location = useLocation();
  const [view, setView] = useState(initialView);
  const [session] = useState(() => effectiveSession({
    token: () => sessionStorage.getItem(KEY_TOKEN),
    load: authService.effectiveUser,
    discard: () => { discardProtectedResponses(); cache.clear(); },
    remember: user => user ? sessionStorage.setItem(KEY_USER, JSON.stringify(user)) : sessionStorage.removeItem(KEY_USER),
    publish: setView,
  }));
  const attempt = useRef(0);
  const signOut = useCallback(() => {
    attempt.current++;
    resetDeniedReads();
    sessionStorage.removeItem(KEY_TOKEN);
    session.clear();
  }, [session]);

  const logout = useCallback(() => {
    void authService.logout();
    signOut();
  }, [signOut]);

  const check = useCallback((reason: 'visit' | 'focus' | 'denial' | 'change') => {
    if (reason !== 'denial') resetDeniedReads();
    if (sessionStorage.getItem(KEY_TOKEN)) void session.refresh(location.key, reason).catch(() => {});
  }, [session, location.key]);
  useLayoutEffect(() => {
    const focus = () => { if (document.visibilityState === 'visible') check('focus'); };
    const denial = () => check('denial');
    const change = () => check('change');
    window.addEventListener('auth:logout', signOut);
    window.addEventListener('auth:denied', denial);
    window.addEventListener('auth:changed', change);
    window.addEventListener('focus', focus);
    document.addEventListener('visibilitychange', focus);
    check('visit');
    return () => {
      window.removeEventListener('auth:logout', signOut);
      window.removeEventListener('auth:denied', denial);
      window.removeEventListener('auth:changed', change);
      window.removeEventListener('focus', focus);
      document.removeEventListener('visibilitychange', focus);
    };
  }, [check, signOut]);

  const login = useCallback(async (req: LoginRequest) => {
    const id = ++attempt.current;
    const res = await authService.login(req);
    if (attempt.current !== id) throw new Error('La sesión ha cambiado.');
    resetDeniedReads();
    session.clear();
    sessionStorage.setItem(KEY_TOKEN, res.token);
    return session.refresh(location.key, 'visit');
  }, [session, location.key]);

  const pending = !!sessionStorage.getItem(KEY_TOKEN) && view.key !== location.key;
  const user = pending ? null : view.user;
  const can = useCallback((p: Permiso) => canAccess(view, location.key, p), [view, location.key]);
  // Display labels and links only. Route guards and queries must use user/can.
  const shell = { name: view.user?.nombre, company: view.user?.empresa, role: view.user?.rolNombre,
    links: navItems.filter(item => !item.permiso || view.user?.permisos.includes(item.permiso)) };
  const value = { shell, user, login, logout, can, pending, failed: view.failed,
    revision: view.revision, retry: () => check('change') };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
