import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import logo from '../assets/logo.png';
import { useAuth } from './auth.jsx';
import { courseGroups } from './catalog-data.js';

const images = import.meta.glob('../assets/*.jpg', { eager: true, import: 'default', query: '?url' });

const paths = {
  play: <path fill="currentColor" stroke="none" d="M8 5.5v13l11-6.5z" />,
  pause: <path d="M9 5v14m6-14v14" />,
  book: <path d="M4 5h5a3 3 0 0 1 3 3 3 3 0 0 1 3-3h5v13h-5a3 3 0 0 0-3 2 3 3 0 0 0-3-2H4zm8 3v12" />,
  circlePlay: <><circle cx="12" cy="12" r="9" /><path fill="currentColor" stroke="none" d="M10 7.5v9l7-4.5z" /></>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
  back: <path d="M20 12H5m6-6-6 6 6 6" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  search: <><circle cx="10.5" cy="10.5" r="5.5" /><path d="m15 15 4 4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  document: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 8h6m-6 4h6m-6 4h4" /></>,
  target: <><path d="M20.5 10a8.8 8.8 0 1 1-6.4-6.5M16.5 12a4.5 4.5 0 1 1-4.5-4.5m0 4.5 7-7m0 0V2m0 3h3" /><circle cx="12" cy="12" r=".8" /></>,
  list: <path d="M9 6h11M9 12h11M9 18h11M4 6h.1M4 12h.1M4 18h.1" />,
  user: <><circle cx="12" cy="8" r="3.5" /><path d="M4.5 21v-2a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v2" /></>,
  shield: <path d="M12 3 5 6v5c0 4.3 2.8 7.8 7 10 4.2-2.2 7-5.7 7-10V6zm-3 9 2 2 4-4" />,
  award: <><circle cx="12" cy="9" r="5" /><path d="m8 13-1 8 5-2 5 2-1-8m-6-4 1 1 3-3" /></>,
  layers: <path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5" />,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2" /></>,
  check: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <path d="m3 3 18 18M10 5.2a9 9 0 0 1 2-.2c6 0 10 7 10 7a17 17 0 0 1-3 3.5M6 6.8A20 20 0 0 0 2 12s4 7 10 7a9 9 0 0 0 4-.9" />,
  volume: <path d="M11 4 6 9H3v6h3l5 5V4m4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" />,
  fullscreen: <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5" />,
};

export function Icon({ name }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export function CourseImage({ name, eager = false, width = 768, height = 432 }) {
  const source = images[`../assets/${name}.jpg`] ?? images['../assets/ets.jpg'];
  return <img src={source} alt="" width={width} height={height} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} />;
}

export { logo };

function Brand({ footer = false }) {
  return <Link className={`brand${footer ? ' footer-brand' : ''}`} to="/">
    {!footer && <span className="brand-mark"><Icon name="book" /></span>}
    TaiLieuHay
  </Link>;
}

function CourseMenu() {
  const { pathname, search } = useLocation();
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const toggle = useRef(null);
  const listId = useId();
  const browsingCourses = pathname === '/courses';
  const selectedGroup = browsingCourses ? new URLSearchParams(search).get('group') : null;

  useEffect(() => {
    if (!open) return;
    function closeOnOutsidePress(event) {
      if (!menu.current?.contains(event.target)) setOpen(false);
    }
    function closeOnEscape(event) {
      if (event.key !== 'Escape') return;
      if (menu.current?.contains(document.activeElement)) toggle.current?.focus();
      setOpen(false);
    }
    document.addEventListener('pointerdown', closeOnOutsidePress);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return <div className="course-menu" ref={menu}
    onPointerEnter={(event) => { if (event.pointerType === 'mouse') setOpen(true); }}
    onPointerLeave={(event) => {
      const active = document.activeElement;
      if (event.pointerType === 'mouse' && (active === toggle.current || !event.currentTarget.contains(active))) setOpen(false);
    }}
    onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <button type="button" ref={toggle} className="course-menu-toggle" aria-controls={listId}
      aria-expanded={open} data-current={browsingCourses || undefined} onClick={() => setOpen((expanded) => !expanded)}>
      Khóa học <Icon name="chevronDown" />
    </button>
    <ul id={listId} className="course-menu-list" hidden={!open}>
      {courseGroups.map(({ id, title }) => <li key={id}>
        <Link to={`/courses?group=${id}`} aria-current={selectedGroup === id ? 'page' : undefined}
          onClick={() => { toggle.current?.focus(); setOpen(false); }}>{title}</Link>
      </li>)}
    </ul>
  </div>;
}

function Navigation({ footer = false }) {
  return <nav className="site-nav" aria-label={footer ? 'Điều hướng cuối trang' : 'Điều hướng chính'}>
    <NavLink to="/" end>Trang chủ</NavLink>
    {footer ? <NavLink to="/courses">Khóa học</NavLink> : <CourseMenu />}
    <NavLink to="/lesson">Xem bài học</NavLink>
  </nav>;
}

export function SiteHeader({ mode = 'public' }) {
  const { user, loading, logout } = useAuth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function signOut() {
    setPending(true);
    setError('');
    try {
      await logout();
      location.replace('/');
    } catch (failure) {
      setError(failure.message);
      setPending(false);
    }
  }

  const account = user ? <div className="account-controls">
    {user.role === 'admin' && mode !== 'admin' && <Link to="/admin">Quản trị</Link>}
    <span className="account-name" title={user.username}>{user.username}</span>
    <button className="button button-outline" type="button" disabled={pending} onClick={signOut}>Đăng xuất</button>
  </div> : !loading && <Link className="button button-primary" to="/login"><Icon name="user" /> Đăng nhập</Link>;

  return <header className="site-header">
    {mode === 'public' ? (
      <div className="shell header-layout"><Brand /><Navigation />{account}</div>
    ) : (
      <div className="shell simple-header">
        <Brand />
        <Link className="return-home" to="/"><Icon name="back" /> {mode === 'admin' ? 'Về trang web' : 'Về trang chủ'}</Link>
        {mode === 'admin' && user && account}
      </div>
    )}
    {error && <p className="shell form-feedback logout-feedback" role="alert">{error}</p>}
  </header>;
}

export function SiteFooter({ simple = false }) {
  return <footer className="site-footer"><div className="shell footer-layout">
    <p><Brand footer /><span className="footer-copy"> — Nền tảng video luyện thi TOEIC</span></p>
    {!simple && <Navigation footer />}
  </div></footer>;
}

export function Filters({ label, options, value, onChange }) {
  return <div className="filters" role="group" aria-label={label}>
    {options.map(([key, title]) => <button type="button" className="filter" aria-pressed={value === key} key={key} onClick={() => onChange(key)}>{title}</button>)}
  </div>;
}

export function lessonLink(course, lesson) {
  const params = new URLSearchParams({ course, video: lesson });
  return `/lesson?${params}`;
}

export function authLink(target, next, created = false) {
  const params = new URLSearchParams();
  if (next) params.set('next', next);
  if (created) params.set('created', '1');
  return `/${target}${params.size ? `?${params}` : ''}`;
}

export function searchText(value) {
  return value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
}
