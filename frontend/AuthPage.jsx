import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { authLink, CourseImage, Icon } from './shared.jsx';
import { prepareAccountMutation, safeReturn, useAuth } from './auth.jsx';

function PasswordField({ field, label, placeholder, registration, hint, confirmation = false }) {
  const [visible, setVisible] = useState(false);
  return <>
    <label htmlFor={field}>{label}</label>
    <div className="password-field">
      <input id={field} name={field} type={visible ? 'text' : 'password'} placeholder={placeholder}
        autoComplete={registration ? 'new-password' : 'current-password'} minLength={registration && !confirmation ? 12 : undefined} maxLength={128}
        aria-describedby={hint ? `${field}-help` : undefined} required />
      <button type="button" aria-label={`${visible ? 'Ẩn' : 'Hiện'} ${label.toLocaleLowerCase('vi')}`} onClick={() => setVisible(!visible)}><Icon name={visible ? 'eyeOff' : 'eye'} /></button>
    </div>
    {hint && <p id={`${field}-help`} className="auth-hint">{hint}</p>}
  </>;
}

export default function AuthPage({ registration = false }) {
  const [query] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading, login, register } = useAuth();
  const [feedback, setFeedback] = useState('');
  const [pending, setPending] = useState(false);
  const loginToken = useRef(null);
  const title = registration ? 'Đăng ký' : 'Đăng nhập';
  const next = safeReturn(query.get('next'));
  const created = !registration && query.get('created') === '1';
  const destination = (account) => next ?? (account.role === 'admin' ? '/admin' : '/courses');

  useEffect(() => {
    if (!registration && !user) loginToken.current = prepareAccountMutation().catch(() => null);
  }, [registration, user]);

  function handleInput(event) {
    if (registration) {
      const password = event.currentTarget.elements.namedItem('password');
      const confirmation = event.currentTarget.elements.namedItem('confirmation');
      confirmation.setCustomValidity(confirmation.value && confirmation.value !== password.value ? 'Mật khẩu nhập lại chưa khớp.' : '');
    }
    if (feedback) setFeedback('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending || loading) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setFeedback('');
    try {
      if (registration) {
        await register(data);
        navigate(authLink('login', next, true), { replace: true });
      } else {
        await login(data, loginToken.current);
      }
    } catch (error) {
      setFeedback(error.message);
    } finally {
      setPending(false);
    }
  }

  if (user) return <Navigate to={destination(user)} replace />;

  return <main className="shell auth-page">
    <section className="auth-card" aria-labelledby="auth-title">
      <figure className="auth-photo"><CourseImage name="study-hero" width={960} height={640} eager /><figcaption>Luyện TOEIC cùng TaiLieuHay</figcaption></figure>
      <div className="auth-content">
        <h1 id="auth-title">{title}</h1>
        <form method="post" onSubmit={handleSubmit} onInput={handleInput}>
          <label htmlFor="username">Tên đăng nhập</label>
          <input id="username" name="username" placeholder="Nhập tên đăng nhập" autoComplete="username" minLength={registration ? 3 : undefined} maxLength={40}
            pattern={registration ? '[A-Za-z0-9_.\\-]{3,40}' : undefined} aria-describedby={registration ? 'username-help' : undefined} required />
          {registration && <p id="username-help" className="auth-hint">3–40 ký tự gồm chữ không dấu, số, dấu chấm, gạch nối hoặc gạch dưới.</p>}
          <PasswordField field="password" label="Mật khẩu" placeholder="Nhập mật khẩu" registration={registration} hint={registration ? 'Dùng từ 12 đến 128 ký tự.' : undefined} />
          {registration && <PasswordField field="confirmation" label="Xác nhận mật khẩu" placeholder="Nhập lại mật khẩu" registration confirmation />}
          <button className="button button-primary auth-submit" type="submit" disabled={pending || loading}>{registration ? 'Tạo tài khoản' : title}</button>
          <p className="form-feedback" role="status">{feedback || (created && !pending ? 'Tài khoản đã được tạo. Bạn có thể đăng nhập.' : '')}</p>
        </form>
        <p className="auth-switch">
          {registration ? 'Đã có tài khoản? ' : 'Chưa có tài khoản? '}
          <Link to={authLink(registration ? 'login' : 'register', next)}>{registration ? 'Đăng nhập' : 'Đăng ký'}</Link>
        </p>
      </div>
    </section>
  </main>;
}
