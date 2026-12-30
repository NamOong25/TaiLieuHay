import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { accountMutation, accountRequest, useAuth } from './auth.jsx';
import { authLink, Icon, searchText } from './shared.jsx';

const roles = { student: 'Học viên', member: 'Người dùng', admin: 'Quản trị viên' };
const accessLabels = { inherit: 'Theo vai trò', allow: 'Cho phép', deny: 'Chặn' };
const roleOptions = Object.entries(roles).map(([value, label]) => <option value={value} key={value}>{label}</option>);

function AccountTable({ accounts, inspected, onEdit, onInspect }) {
  return <div className="table-scroll admin-panel" role="region" aria-label="Bảng tài khoản" tabIndex={0}>
    <table>
      <thead><tr>{['Tên đăng nhập', 'Vai trò', 'Quyền theo tài khoản', 'Quyền xem video', 'Thao tác'].map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
      <tbody>{accounts.length ? accounts.map(({ username, role, access, canWatch }) => (
        <tr key={username} className={username === inspected ? 'selected-row' : undefined}>
          <th scope="row">{username}</th><td data-label="Vai trò"><span className="role-badge" data-role={role}>{roles[role]}</span></td><td data-label="Quyền theo tài khoản">{accessLabels[access]}</td>
          <td data-label="Quyền xem video"><span className={`access-result${canWatch ? ' allowed' : ''}`}><Icon name={canWatch ? 'check' : 'lock'} /> {canWatch ? 'Được xem' : 'Chưa được xem'}</span></td>
          <td><div className="row-actions">
            <button type="button" className="mini-button" onClick={() => onEdit(username)}>Chỉnh sửa</button>
            <button type="button" className="mini-button" aria-pressed={username === inspected} onClick={() => onInspect(username)}>Lịch sử xem</button>
          </div></td>
        </tr>
      )) : <tr><td colSpan={5}>Không tìm thấy tài khoản.</td></tr>}</tbody>
    </table>
  </div>;
}

function AccountEditor({ account, busy, onSave }) {
  function handleSubmit(event) {
    event.preventDefault();
    const { role, access } = Object.fromEntries(new FormData(event.currentTarget));
    onSave(account.username, role, access);
  }

  return <form className="admin-panel account-editor" onSubmit={handleSubmit}>
    <h2>Chỉnh quyền tài khoản</h2>
    <p className="editor-caption">Tên đăng nhập</p><p className="editing-name">{account.username}</p>
    <label htmlFor="editing-role">Vai trò</label><select id="editing-role" name="role" defaultValue={account.role} disabled={busy}>{roleOptions}</select>
    <label htmlFor="editing-access">Quyền theo tài khoản</label>
    <select id="editing-access" name="access" defaultValue={account.access} disabled={busy}>
      {Object.entries(accessLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
    </select>
    <p className="editor-caption">Quyền tài khoản được ưu tiên hơn quyền theo vai trò.</p>
    <button className="button button-primary" type="submit" disabled={busy}>Lưu thay đổi</button>
  </form>;
}

export default function AdminPage() {
  const { user, refreshSession } = useAuth();
  const [view, setView] = useState('accounts');
  const [dashboard, setDashboard] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [editing, setEditing] = useState(null);
  const [inspected, setInspected] = useState(null);
  const heading = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    accountRequest('admin/accounts', { signal: controller.signal })
      .then((data) => { if (!controller.signal.aborted) setDashboard(data); })
      .catch((error) => { if (!controller.signal.aborted) setFeedback({ error: error.message, status: error.status }); });
    return () => controller.abort();
  }, []);

  useEffect(() => { if (inspected) heading.current?.focus(); }, [inspected]);

  async function save(path, values, message, refresh = false) {
    setBusy(true);
    setFeedback(null);
    try {
      setDashboard(await accountMutation(path, values, { method: 'PUT' }));
      setFeedback({ message });
      if (refresh) await refreshSession();
    } catch (error) {
      setFeedback({ error: error.message });
    } finally {
      setBusy(false);
    }
  }

  if (!dashboard && feedback?.status === 401) return <main className="shell featured"><div className="empty-state">
    <h1>Phiên đăng nhập đã hết hạn</h1><a className="button button-primary return-button" href={authLink('login', '/admin')}>Đăng nhập lại</a>
  </div></main>;
  if (!dashboard && feedback?.status === 403) return <main className="shell featured"><div className="empty-state">
    <h1>Bạn chưa có quyền quản trị</h1><Link className="button button-primary return-button" to="/">Về trang chủ</Link>
  </div></main>;
  if (!dashboard) return <main className="shell featured">
    {feedback?.error ? <div className="empty-state"><p role="alert">{feedback.error}</p><button className="button button-primary" onClick={() => location.reload()}>Thử lại</button></div>
      : <p role="status">Đang tải tài khoản…</p>}
  </main>;

  const { accounts, roleAccess } = dashboard;
  const visible = accounts.filter((account) => account.username.includes(searchText(search.trim())) && (role === 'all' || account.role === role));
  const edited = accounts.find(({ username }) => username === editing);
  const defaults = Object.fromEntries(roleAccess.map(({ role, canWatch }) => [role, canWatch]));

  return <div className="admin-layout">
    <nav className="admin-nav" aria-label="Điều hướng quản trị">
      <button className="admin-nav-button" type="button" aria-pressed={view === 'accounts'} onClick={() => setView('accounts')}><Icon name="user" /> Quản lý tài khoản</button>
      <button className="admin-nav-button" type="button" aria-pressed={view === 'roles'} onClick={() => setView('roles')}><Icon name="shield" /> Vai trò &amp; quyền xem</button>
    </nav>
    <main className="admin-main">
      <p className="form-feedback" role={feedback?.error ? 'alert' : 'status'}>{busy ? 'Đang lưu…' : feedback?.error ?? feedback?.message}</p>
      <section aria-labelledby="accounts-title" hidden={view !== 'accounts'}>
        <h1 id="accounts-title">Quản lý tài khoản người dùng</h1>
        <div className="admin-toolbar" role="search">
          <div className="admin-search"><label className="sr-only" htmlFor="account-search">Tìm theo tên đăng nhập</label><Icon name="search" /><input type="search" id="account-search" placeholder="Tìm theo tên đăng nhập" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
          <label className="sr-only" htmlFor="role-filter">Lọc theo vai trò</label>
          <select id="role-filter" value={role} onChange={(event) => setRole(event.target.value)}><option value="all">Tất cả vai trò</option>{roleOptions}</select>
        </div>
        <div className="account-layout">
          <AccountTable accounts={visible} inspected={inspected} onEdit={setEditing} onInspect={setInspected} />
          {edited && <AccountEditor key={`${edited.username}:${edited.role}:${edited.access}`} account={edited} busy={busy}
            onSave={(username, newRole, access) => save(`admin/accounts/${encodeURIComponent(username)}`, { role: newRole, access },
              `Đã lưu quyền cho ${username}.`, username === user?.username && newRole !== user.role)} />}
        </div>
        {inspected && <section className="admin-panel history-panel" aria-labelledby="watch-history-title">
          <h2 id="watch-history-title" tabIndex={-1} ref={heading}>Lịch sử xem video · {inspected}</h2>
          <p className="editor-caption">Tính năng ghi nhận lịch sử xem đang được phát triển.</p>
        </section>}
      </section>
      <section aria-labelledby="roles-title" hidden={view !== 'roles'}>
        <h1 id="roles-title">Vai trò &amp; quyền xem</h1>
        <p className="admin-intro">Quyền mặc định áp dụng cho tài khoản chọn Theo vai trò.</p>
        <div className="admin-panel roles-panel">
          {Object.entries(roles).map(([value, label]) => <label className="role-permission" key={value}>{label}
            <input className="role-toggle" type="checkbox" role="switch" aria-label={`Cho phép vai trò ${label} xem video`} checked={defaults[value]} disabled={busy}
              onChange={(event) => save(`admin/roles/${value}/video-access`, { canWatch: event.target.checked }, `Đã lưu quyền cho vai trò ${label}.`)} />
          </label>)}
        </div>
      </section>
    </main>
  </div>;
}
