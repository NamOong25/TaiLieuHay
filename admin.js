const roleNames = { student: 'Học viên', member: 'Người dùng', admin: 'Quản trị viên' };
const accessNames = { inherit: 'Theo vai trò', allow: 'Cho phép', deny: 'Chặn' };
const roleAccess = { student: true, member: false, admin: true };
const accounts = [
  { username: 'nhutnam', role: 'student', access: 'inherit', history: [['picture', '5 phút 22 giây', '05/12/2026 · 19:40']] },
  { username: 'minhanh', role: 'member', access: 'allow', history: [
    ['questions', '8 phút 36 giây', '05/12/2026 · 19:42'],
    ['picture', '9 phút 30 giây', '05/12/2026 · 19:15'],
    ['keywords', '3 phút 12 giây', '04/12/2026 · 20:08'],
  ] },
  { username: 'thaovy', role: 'member', access: 'inherit', history: [] },
];

let editing = accounts[1];
let inspecting = editing;
const form = select('#account-editor');
const search = select('#account-search');
const roleFilter = select('#role-filter');
const roleOptions = Object.entries(roleNames).map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
roleFilter.insertAdjacentHTML('beforeend', roleOptions);
form.elements.namedItem('role').innerHTML = roleOptions;

function renderAccounts() {
  const value = searchText(search.value.trim());
  const visible = accounts.filter(({ username, role }) => username.includes(value) && (roleFilter.value === 'all' || roleFilter.value === role));
  select('#account-list').innerHTML = visible.map(({ username, role, access }) => {
    const allowed = access === 'inherit' ? roleAccess[role] : access === 'allow';
    return `<tr${username === inspecting.username ? ' class="selected-row"' : ''}>
      <th scope="row">${username}</th><td data-label="Vai trò">${roleNames[role]}</td><td data-label="Quyền theo tài khoản">${accessNames[access]}</td>
      <td data-label="Quyền xem video"><span class="access-result${allowed ? ' allowed' : ''}">${icon(allowed ? 'check' : 'lock')} ${allowed ? 'Được xem' : 'Chưa được xem'}</span></td>
      <td><div class="row-actions"><button type="button" class="mini-button" data-edit="${username}">Chỉnh sửa</button><button type="button" class="mini-button" aria-pressed="${username === inspecting.username}" data-history="${username}">Lịch sử xem</button></div></td></tr>`;
  }).join('') || '<tr><td colspan="5">Không tìm thấy tài khoản.</td></tr>';
}

function renderHistory() {
  select('#watch-history-title').textContent = `Lịch sử xem video · ${inspecting.username}`;
  select('#watch-count').textContent = `Đã xem ${inspecting.history.length} video`;
  select('#watch-list').innerHTML = inspecting.history.map(([id, time, recent]) => `<tr><th scope="row"><span class="history-video">${icon('circlePlay')} ${lessons[id].title}</span></th><td data-label="Thời gian xem thực tế"><strong>${time}</strong></td><td data-label="Độ dài video">${lessons[id].length}</td><td data-label="Xem gần nhất">${recent}</td></tr>`).join('') || '<tr><td colspan="4">Tài khoản chưa có lịch sử xem video.</td></tr>';
}

function renderEditor() {
  select('#editing-name').textContent = editing.username;
  form.elements.namedItem('role').value = editing.role;
  form.elements.namedItem('access').value = editing.access;
  select('#admin-feedback').textContent = '';
}

function renderRoles() {
  select('#role-permissions').innerHTML = Object.entries(roleNames).map(([role, name]) => `<label class="role-permission">${name}<input class="role-toggle" type="checkbox" role="switch" data-role="${role}"${roleAccess[role] ? ' checked' : ''} aria-label="Cho phép vai trò ${name} xem video"></label>`).join('');
}

document.querySelectorAll('[data-view]').forEach((button) => {
  button.addEventListener('click', () => {
    select('.admin-nav [aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    select('#accounts-view').hidden = button.dataset.view !== 'accounts';
    select('#roles-view').hidden = button.dataset.view !== 'roles';
  });
});

search.addEventListener('input', renderAccounts);
roleFilter.addEventListener('change', renderAccounts);
select('#account-list').addEventListener('click', (event) => {
  const action = event.target.closest('button');
  if (!action) return;
  if (action.dataset.edit) {
    editing = accounts.find(({ username }) => username === action.dataset.edit);
    renderEditor();
    form.elements.namedItem('role').focus();
  } else {
    inspecting = accounts.find(({ username }) => username === action.dataset.history);
    renderAccounts();
    renderHistory();
    select('#watch-history-title').focus();
  }
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  editing.role = form.elements.namedItem('role').value;
  editing.access = form.elements.namedItem('access').value;
  renderAccounts();
  select('#admin-feedback').textContent = 'Đã cập nhật trong bản xem trước.';
});

select('#role-permissions').addEventListener('change', (event) => {
  roleAccess[event.target.dataset.role] = event.target.checked;
  renderAccounts();
});

renderAccounts();
renderHistory();
renderEditor();
renderRoles();
