import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { logo, SiteFooter, SiteHeader } from './shared.jsx';
import { CoursesPage, HomePage } from './Courses.jsx';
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
      <Route path="admin" element={<AdminPage />} />
    </Route>
    {Object.entries(oldRoutes).map(([oldPath, newPath]) => <Route key={oldPath} path={oldPath} element={<Navigate to={newPath + search} replace />} />)}
  </Routes>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
