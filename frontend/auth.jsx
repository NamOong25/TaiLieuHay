import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

export async function accountRequest(path, options) {
  let response;
  try {
    response = await fetch(`/api/${path}`, { credentials: 'same-origin', ...options });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Không kết nối được máy chủ TaiLieuHay. Vui lòng thử lại.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data) {
    const error = new Error(data?.message ?? 'Máy chủ TaiLieuHay chưa phản hồi. Vui lòng thử lại.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export function prepareAccountMutation() {
  return accountRequest('auth/csrf');
}

export async function accountMutation(path, data, { method = 'POST', form = false, preparedToken } = {}) {
  const send = (csrf) => {
    const headers = { [csrf.headerName]: csrf.token };
    if (!form) headers['Content-Type'] = 'application/json';
    return accountRequest(path, { method, headers, body: form ? new URLSearchParams(data) : JSON.stringify(data) });
  };
  const prepared = await preparedToken;
  try {
    return await send(prepared ?? await prepareAccountMutation());
  } catch (error) {
    if (!prepared || error.status !== 403) throw error;
    return send(await prepareAccountMutation());
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    accountRequest('auth/session', { signal: controller.signal })
      .then((session) => { if (!controller.signal.aborted) setUser(session.user); })
      .catch((failure) => { if (!controller.signal.aborted) setError(failure.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  async function login(values, preparedToken) {
    const session = await accountMutation('auth/login', values, { form: true, preparedToken });
    if (!session.user) throw new Error('Phiên đăng nhập không còn hiệu lực. Vui lòng thử lại.');
    setUser(session.user);
    setError('');
    return session.user;
  }

  async function refreshSession() {
    const session = await accountRequest('auth/session');
    setUser(session.user);
  }

  const value = { user, loading, error, login, refreshSession, register: (form) => accountMutation('auth/register', form), logout: () => accountMutation('auth/logout', {}) };
  return <AuthContext.Provider value={value}>
    {children}
  </AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

export function safeReturn(value) {
  if (!value?.startsWith('/')) return null;
  try {
    const url = new URL(value, location.origin);
    if (url.origin === location.origin && ['/', '/courses', '/lesson', '/admin'].includes(url.pathname)) {
      return url.pathname + url.search;
    }
  } catch {
    return null;
  }
  return null;
}
