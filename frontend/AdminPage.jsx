import { useRef, useState } from 'react';
import { lessons } from './catalog-data.js';
import { Icon, searchText } from './shared.jsx';

const roles = { student: 'Học viên', member: 'Người dùng', admin: 'Quản trị viên' };
const accessLabels = { inherit: 'Theo vai trò', allow: 'Cho phép', deny: 'Chặn' };
const sampleAccounts = [
  { username: 'nhutnam', role: 'student', access: 'inherit', history: [['picture', '5 phút 22 giây', '05/12/2026 · 19:40']] },
  { username: 'minhanh', role: 'member', access: 'allow', history: [
    ['questions', '8 phút 36 giây', '05/12/2026 · 19:42'],
    ['picture', '9 phút 30 giây', '05/12/2026 · 19:15'],
    ['keywords', '3 phút 12 giây', '04/12/2026 · 20:08'],
  ] },
  { username: 'thaovy', role: 'member', access: 'inherit', history: [] },
];

const roleOptions = Object.entries(roles).map(([value, label]) => <option value={value} key={value}>{label}</option>);

function AccountTable({ accounts, defaults, inspected, onEdit, onInspect }) {
  return <div className="table-scroll admin-panel" role="region" aria-label="Bảng tài khoản" tabIndex={0}>
    <table>
      <thead><tr>{['Tên đăng nhập', 'Vai trò', 'Quyền theo tài khoản', 'Quyền xem video', 'Thao tác'].map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
      <tbody>{accounts.length ? accounts.map(({ username, role, access }) => {
        const allowed = access === 'inherit' ? defaults[role] : access === 'allow';
        return <tr key={username} className={username === inspected ? 'selected-row' : undefined}>
          <th scope="row">{username}</th><td data-label="Vai trò">{roles[role]}</td><td data-label="Quyền theo tài khoản">{accessLabels[access]}</td>
          <td data-label="Quyền xem video"><span className={`access-result${allowed ? ' allowed' : ''}`}><Icon name={allowed ? 'check' : 'lock'} /> {allowed ? 'Được xem' : 'Chưa được xem'}</span></td>
          <td><div className="row-actions">
            <button type="button" className="mini-button" onClick={() => onEdit(username)}>Chỉnh sửa</button>
            <button type="button" className="mini-button" aria-pressed={username === inspected} onClick={() => onInspect(username)}>Lịch sử xem</button>
          </div></td>
        </tr>;
      }) : <tr><td colSpan={5}>Không tìm thấy tài khoản.</td></tr>}</tbody>
    </table>
  </div>;
}

function AccountEditor({ account, onSave }) {
  const [saved, setSaved] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    const { role, access } = Object.fromEntries(new FormData(event.currentTarget));
    onSave(account.username, role, access);
    setSaved(true);
  }

  return <form className="admin-panel account-editor" onSubmit={handleSubmit} onChange={() => setSaved(false)}>
    <h2>Chỉnh quyền tài khoản</h2>
    <p className="editor-caption">Tên đăng nhập</p><p className="editing-name">{account.username}</p>
    <label htmlFor="editing-role">Vai trò</label><select id="editing-role" name="role" defaultValue={account.role}>{roleOptions}</select>
    <label htmlFor="editing-access">Quyền theo tài khoản</label>
    <select id="editing-access" name="access" defaultValue={account.access}>
      {Object.entries(accessLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
    </select>
    <p className="editor-caption">Quyền tài khoản được ưu tiên hơn quyền theo vai trò.</p>
    <button className="button button-primary" type="submit">Lưu thay đổi</button>
    <p className="form-feedback" role="status">{saved ? 'Đã cập nhật trong bản xem trước.' : ''}</p>
  </form>;
}

function WatchHistory({ account, headingRef }) {
  return <section className="admin-panel history-panel" aria-labelledby="watch-history-title">
    <div className="history-heading"><h2 id="watch-history-title" tabIndex={-1} ref={headingRef}>Lịch sử xem video · {account.username}</h2><span className="badge">Đã xem {account.history.length} video</span></div>
    <p className="editor-caption">Chỉ tính thời gian video thực sự phát.</p>
    <div className="table-scroll" role="region" aria-label="Bảng lịch sử xem video" tabIndex={0}>
      <table>
        <thead><tr>{['Video', 'Thời gian xem thực tế', 'Độ dài video', 'Xem gần nhất'].map((heading) => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{account.history.length ? account.history.map(([id, duration, recent]) => <tr key={id}>
          <th scope="row"><span className="history-video"><Icon name="circlePlay" /> {lessons[id].title}</span></th>
          <td data-label="Thời gian xem thực tế"><strong>{duration}</strong></td><td data-label="Độ dài video">{lessons[id].length}</td><td data-label="Xem gần nhất">{recent}</td>
        </tr>) : <tr><td colSpan={4}>Tài khoản chưa có lịch sử xem video.</td></tr>}</tbody>
      </table>
    </div>
  </section>;
}

export default function AdminPage() {
  const [view, setView] = useState('accounts');
  const [accounts, setAccounts] = useState(sampleAccounts);
  const [defaults, setDefaults] = useState({ student: true, member: false, admin: true });
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [editing, setEditing] = useState('minhanh');
  const [inspected, setInspected] = useState('minhanh');
  const heading = useRef(null);
  const visible = accounts.filter((account) => account.username.includes(searchText(search.trim())) && (role === 'all' || role === account.role));

  function updateAccount(username, newRole, newAccess) {
    setAccounts((previous) => previous.map((account) => account.username === username ? { ...account, role: newRole, access: newAccess } : account));
  }

  return <div className="admin-layout">
    <nav className="admin-nav" aria-label="Điều hướng quản trị">
      <button className="admin-nav-button" type="button" aria-pressed={view === 'accounts'} onClick={() => setView('accounts')}>Tài khoản người dùng</button>
      <button className="admin-nav-button" type="button" aria-pressed={view === 'roles'} onClick={() => setView('roles')}>Vai trò &amp; quyền xem</button>
    </nav>
    <main className="admin-main">
      <section aria-labelledby="accounts-title" hidden={view !== 'accounts'}>
        <h1 id="accounts-title">Quản lý tài khoản người dùng</h1>
        <p className="admin-intro">Tìm theo tên đăng nhập, cấp quyền và xem lịch sử học. Bản xem trước dùng dữ liệu minh họa.</p>
        <div className="admin-toolbar" role="search">
          <div className="admin-search"><label className="sr-only" htmlFor="account-search">Tìm theo tên đăng nhập</label><input type="search" id="account-search" placeholder="Tìm theo tên đăng nhập" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
          <label className="sr-only" htmlFor="role-filter">Lọc theo vai trò</label>
          <select id="role-filter" value={role} onChange={(event) => setRole(event.target.value)}><option value="all">Tất cả vai trò</option>{roleOptions}</select>
        </div>
        <div className="account-layout">
          <AccountTable accounts={visible} defaults={defaults} inspected={inspected} onEdit={setEditing} onInspect={(username) => { setInspected(username); heading.current?.focus(); }} />
          <AccountEditor key={editing} account={accounts.find(({ username }) => username === editing)} onSave={updateAccount} />
        </div>
        <WatchHistory account={accounts.find(({ username }) => username === inspected)} headingRef={heading} />
      </section>
      <section aria-labelledby="roles-title" hidden={view !== 'roles'}>
        <h1 id="roles-title">Vai trò &amp; quyền xem</h1>
        <p className="admin-intro">Đặt quyền xem mặc định cho từng vai trò trong bản xem trước.</p>
        <div className="admin-panel roles-panel">
          {Object.entries(roles).map(([value, label]) => <label className="role-permission" key={value}>{label}
            <input className="role-toggle" type="checkbox" role="switch" aria-label={`Cho phép vai trò ${label} xem video`} checked={defaults[value]}
              onChange={(event) => setDefaults({ ...defaults, [value]: event.target.checked })} />
          </label>)}
        </div>
      </section>
    </main>
  </div>;
}
