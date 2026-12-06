import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { authLink, logo, SiteFooter, SiteHeader } from './shared.jsx';
import { accountRequest, AuthProvider, useAuth } from './auth.jsx';
import { CoursesPage } from './Courses.jsx';
import HomePage from './HomePage.jsx';
import LessonPage from './LessonPage.jsx';
import AuthPage from './AuthPage.jsx';
import AdminPage from './AdminPage.jsx';
import '../styles.css';
import './frontend.css';

const favicon = document.createElement('link');
favicon.rel = 'icon';
favicon.href = logo;
document.head.append(favicon);

const pageTitles = {
  '/': 'Học TOEIC qua video', '/courses': 'Khóa học TOEIC', '/lesson': 'Xem bài học',
  '/login': 'Đăng nhập', '/register': 'Đăng ký', '/admin': 'Quản trị',
};

const oldRoutes = {
  '/index.html': '/', '/courses.html': '/courses', '/lesson.html': '/lesson',
  '/login.html': '/login', '/register.html': '/register', '/admin.html': '/admin',
};

function PageLayout({ mode = 'public' }) {
  return <><SiteHeader mode={mode} /><Outlet />{mode !== 'admin' && <SiteFooter simple={mode === 'auth'} />}</>;
}

function AdminNotice({ title, retry = false }) {
  return <main className="shell featured"><div className="empty-state"><h1>{title}</h1>{retry
    ? <button className="button button-primary return-button" type="button" onClick={() => location.reload()}>Thử lại</button>
    : <Link className="button button-primary return-button" to="/">Về trang chủ</Link>}
  </div></main>;
}

function AdminRoute() {
  const { user, loading, error } = useAuth();
  const [access, setAccess] = useState(null);
  const admin = user?.role === 'admin';

  useEffect(() => {
    if (!admin) return;
    const controller = new AbortController();
    accountRequest('admin/access', { signal: controller.signal })
      .then(() => { if (!controller.signal.aborted) setAccess({ allowed: true }); })
      .catch((failure) => { if (!controller.signal.aborted) setAccess({ allowed: false, denied: failure.status === 403 }); });
    return () => controller.abort();
  }, [admin]);

  if (error) return <AdminNotice title={error} retry />;
  if (loading || (admin && access === null)) return <main className="shell featured"><p role="status">Đang kiểm tra quyền truy cập…</p></main>;
  if (!user) return <Navigate to={authLink('login', '/admin')} replace />;
  if (!admin || access.denied) return <AdminNotice title="Bạn chưa có quyền quản trị" />;
  return access.allowed ? <AdminPage /> : <AdminNotice title="Chưa xác minh được phiên quản trị" retry />;
}

function App() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (pathname !== '/lesson') document.title = `${pageTitles[pathname] ?? 'Không tìm thấy trang'} | TaiLieuHay`;
    window.scrollTo(0, 0);
  }, [pathname]);

  return <Routes>
    <Route element={<PageLayout />}>
      <Route index element={<HomePage />} />
      <Route path="courses" element={<CoursesPage />} />
      <Route path="lesson" element={<LessonPage />} />
      <Route path="*" element={<main className="shell featured"><div className="empty-state"><h1>Không tìm thấy trang</h1><Link className="button button-primary return-button" to="/">Về trang chủ</Link></div></main>} />
    </Route>
    <Route element={<PageLayout mode="auth" />}>
      <Route path="login" element={<AuthPage key="login" />} />
      <Route path="register" element={<AuthPage key="register" registration />} />
    </Route>
    <Route element={<PageLayout mode="admin" />}>
      <Route path="admin" element={<AdminRoute />} />
    </Route>
    {Object.entries(oldRoutes).map(([oldPath, newPath]) => <Route key={oldPath} path={oldPath} element={<Navigate to={newPath + search} replace />} />)}
  </Routes>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><AuthProvider><App /></AuthProvider></BrowserRouter>);
