import type { AuthUser, Permiso } from '../modules/auth/types/auth.types';

export interface EffectiveView {
  user: AuthUser | null;
  key: string | null;
  failed: boolean;
  revision: number;
}

export const initialView: EffectiveView = { user: null, key: null, failed: false, revision: 0 };

export function canAccess(view: EffectiveView, key: string, permiso: Permiso) {
  return view.key === key && !!view.user?.permisos.includes(permiso);
}

function sameAccess(a: AuthUser | null, b: AuthUser) {
  return a?.id === b.id && a.empresa === b.empresa && a.rol === b.rol &&
    JSON.stringify([...a.permisos].sort()) === JSON.stringify([...b.permisos].sort());
}

export function effectiveSession(deps: {
  token: () => string | null;
  load: (token: string) => Promise<AuthUser>;
  discard: () => void;
  publish: (view: EffectiveView) => void;
  remember: (user: AuthUser | null) => void;
}) {
  let view = initialView;
  let version = 0;
  let pending: { token: string; key: string; result: Promise<AuthUser> } | null = null;
  const update = (next: Partial<EffectiveView>) => {
    view = { ...view, ...next };
    deps.publish(view);
  };
  const clear = () => {
    version++;
    pending = null;
    deps.discard();
    deps.remember(null);
    update({ ...initialView, revision: view.revision + 1 });
  };
  const refresh = (key: string, reason: 'visit' | 'focus' | 'change' | 'denial') => {
    const token = deps.token();
    if (!token) return Promise.reject(new Error('No hay sesión activa.'));
    const denial = reason === 'denial';
    if (!denial && reason !== 'change' && pending?.key === key && pending.token === token) return pending.result;
    const id = ++version;
    const previous = view.user;
    if (denial) deps.discard();
    if (denial || reason === 'change' || view.key !== key) update({ key: null, failed: false });

    const current = () => version === id && deps.token() === token;
    const result = deps.load(token).then(user => {
      if (!current()) throw new Error('La sesión ha cambiado.');
      const changed = !sameAccess(previous, user);
      if (changed && !denial) deps.discard();
      deps.remember(user);
      update({ user, key, failed: false,
        revision: view.revision + Number(changed || denial) });
      return user;
    }).catch(error => {
      if (current()) {
        clear();
        update({ key, failed: true });
      }
      throw error;
    }).finally(() => { if (id === version) pending = null; });
    pending = { token, key, result };
    return result;
  };
  return { clear, refresh };
}
