const select = (selector) => document.querySelector(selector);
const page = document.body.dataset.page;
const query = new URLSearchParams(location.search);

const symbols = {
  play: '<path fill="currentColor" stroke="none" d="M8 5.5v13l11-6.5z"/>',
  circlePlay: '<circle cx="12" cy="12" r="9"/><path fill="currentColor" stroke="none" d="M10 7.5v9l7-4.5z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8 13-1 8 5-2 5 2-1-8m-6-4 1 1 3-3"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="m3 3 18 18M10 5.2a9 9 0 0 1 2-.2c6 0 10 7 10 7a17 17 0 0 1-3 3.5M6 6.8A20 20 0 0 0 2 12s4 7 10 7a9 9 0 0 0 4-.9"/>',
  volume: '<path d="M11 4 6 9H3v6h3l5 5V4m4 4a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  fullscreen: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`;
}

function brand() {
  return '<a class="brand" href="index.html"><span class="brand-mark"><img src="assets/logo.png" alt="" width="40" height="40"></span>TaiLieuHay</a>';
}

function navigation(active) {
  const links = [['home', 'index.html', 'Trang chủ'], ['courses', 'courses.html', 'Khóa học'], ['lesson', 'lesson.html', 'Xem bài học']];
  return `<nav class="site-nav" aria-label="${active ? 'Điều hướng chính' : 'Điều hướng cuối trang'}">${links.map(([key, url, title]) => `<a href="${url}"${active === key ? ' aria-current="page"' : ''}>${title}</a>`).join('')}</nav>`;
}

async function authRequest(action, payload) {
  if (location.protocol === 'file:') throw new Error('Hãy chạy máy chủ TaiLieuHay để dùng tài khoản.');
  const options = payload === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  };
  let response;
  try {
    response = await fetch(`/api/auth/${action}`, options);
  } catch {
    throw new Error('Không kết nối được máy chủ TaiLieuHay. Vui lòng thử lại.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message ?? 'Máy chủ gặp lỗi. Vui lòng thử lại.');
  return data;
}

function renderShell(user) {
  const auth = ['login', 'register'].includes(page);
  const admin = page === 'admin';
  const account = user
    ? `<div class="account-controls">${user.role === 'admin' && !admin ? '<a href="admin.html">Quản trị</a>' : ''}<span class="account-name"></span><button class="button button-outline" type="button" id="logout">Đăng xuất</button></div>`
    : '<a class="button button-primary" href="login.html">Đăng nhập</a>';
  let header = `<div class="shell header-layout">${brand()}${navigation(page)}${account}</div>`;

  if (auth || admin) {
    header = `<div class="shell simple-header">${brand()}<a class="return-home" href="index.html">${icon('back')} ${admin ? 'Về trang web' : 'Về trang chủ'}</a>${admin && user ? account : ''}</div>`;
  }

  select('#site-header').innerHTML = header;
  const logout = select('#logout');
  if (logout) {
    const name = select('.account-name');
    name.textContent = user.username;
    name.title = user.username;
    logout.addEventListener('click', async () => {
      logout.disabled = true;
      try {
        await authRequest('logout', {});
        location.assign('/index.html');
      } catch (error) {
        const status = select('#logout-feedback');
        status.textContent = error.message;
        logout.disabled = false;
      }
    });
    select('#site-header').insertAdjacentHTML('beforeend', '<p class="shell form-feedback logout-feedback" id="logout-feedback" role="status"></p>');
  }
  const footer = select('#site-footer');
  if (footer) {
    footer.innerHTML = `<div class="shell footer-layout"><p><a class="brand footer-brand" href="index.html">TaiLieuHay</a><span class="footer-copy"> — Nền tảng video luyện thi TOEIC</span></p>${auth ? '' : navigation()}</div>`;
  }
}

function lessonUrl(course, lesson, access) {
  const params = new URLSearchParams({ course, video: lesson });
  if (access) params.set('access', access);
  return `lesson.html?${params}`;
}

function image(name, alt = '', eager = false) {
  return `<img src="assets/${name}.jpg" alt="${alt}" width="768" height="432"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`;
}

function filters(container, options, update) {
  container.innerHTML = options.map(([key, title], index) => `<button class="filter" type="button" data-filter="${key}" aria-pressed="${index === 0}">${title}</button>`).join('');
  container.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    container.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    update(button.dataset.filter);
  });
}

function renderHome() {
  const sample = lessonUrl('listening', 'questions');
  select('#hero-actions').innerHTML = `<a class="button button-primary" href="courses.html">${icon('layers')} Khám phá khóa học</a><a class="button button-outline" href="${sample}">${icon('circlePlay')} Xem bài giảng mẫu</a>`;
  select('#hero-feature').innerHTML = `<a class="hero-feature" href="${sample}">${image('study', '', true)}<span class="hero-play round-button">${icon('play')}</span><span class="hero-caption"><span><span>Bài học nổi bật · Part 2</span><strong>${lessons.questions.title}</strong></span></span></a>`;

  const stats = [
    ['layers', '120+ Video', 'Chia theo từng Part TOEIC'],
    ['clock', '10–15 phút', 'Thời lượng gọn, dễ tập trung'],
    ['award', '450 → 850+', 'Lộ trình rõ ràng theo mục tiêu'],
  ];
  select('#stats').innerHTML = stats.map(([symbol, title, description]) => `<div class="stat"><span class="stat-icon">${icon(symbol)}</span><div><strong>${title}</strong><p>${description}</p></div></div>`).join('');
  select('#featured-actions').innerHTML = `<a class="button" href="courses.html">Xem toàn bộ khóa học TOEIC ${icon('arrow')}</a>`;

  function update(group) {
    select('#video-grid').innerHTML = featuredLessons.filter(([, id]) => group === 'all' || lessons[id].group === group).map(([course, id]) => {
      const lesson = lessons[id];
      return `<a class="video-card" href="${lessonUrl(course, id)}"><div class="thumbnail">${image(lesson.image)}<span class="duration">${lesson.length}</span></div><div class="video-copy"><span class="video-topic">${lesson.topic}</span><h3>${lesson.title}</h3><p class="video-meta">${lesson.teacher}</p></div></a>`;
    }).join('');
  }

  filters(select('#video-filters'), [['all', 'Tất cả'], ['listening', 'Listening Part 1–4'], ['reading', 'Reading Part 5–7'], ['ets', 'Giải đề ETS']], update);
  update('all');
}

function searchText(value) {
  return value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
}

function renderCourses() {
  let level = 'all';
  const input = select('#course-query');
  select('#course-submit').innerHTML = icon('search');

  function update() {
    const terms = searchText(input.value).trim().split(/\s+/).filter(Boolean);
    const results = courses.filter((course) => {
      const content = searchText(`${course.title} ${course.description} ${course.level}+`);
      return (level === 'all' || course.level === level) && terms.every((term) => content.includes(term));
    });
    select('#result-count').textContent = `${results.length} khóa học`;
    select('#course-grid').innerHTML = results.map((course) => `
      <article class="course-card">
        <div class="course-meta"><span class="badge">Mục tiêu ${course.level}+</span></div>
        <h2>${course.title}</h2><p>${course.description}</p>
        <div class="course-action"><div class="course-numbers"><span>${icon('layers')} ${course.count} bài học</span><span>${icon('clock')} ${course.duration}</span></div><a class="button button-primary" href="${lessonUrl(course.id, course.lessons[0])}">Vào học</a></div>
      </article>`).join('') || '<p class="empty-state">Không tìm thấy khóa học phù hợp. Thử từ khóa hoặc mục tiêu khác.</p>';
  }

  filters(select('#course-filters'), [['all', 'Tất cả trình độ'], ['450', 'Mục tiêu 450+'], ['550', 'Mục tiêu 550+'], ['750', 'Mục tiêu 750+']], (value) => { level = value; update(); });
  select('#course-search').addEventListener('submit', (event) => { event.preventDefault(); update(); });
  input.addEventListener('input', update);
  update();
}

function renderLesson(user) {
  const course = courses.find(({ id }) => id === query.get('course')) ?? courses[1];
  const requested = query.get('video') ?? (course.id === 'listening' ? 'questions' : course.lessons[0]);
  const current = course.lessons.includes(requested) ? requested : course.lessons[0];
  const lesson = lessons[current];
  const index = course.lessons.indexOf(current);
  const denied = query.get('access') === 'denied';
  const access = denied ? 'denied' : undefined;
  const path = (id) => lessonUrl(course.id, id, access);
  const returnLesson = `/${path(current)}`;
  const login = authPageUrl('login', returnLesson);
  document.title = `${lesson.title} | TaiLieuHay`;

  select('#breadcrumbs').innerHTML = `<a href="courses.html">Khóa học</a>${icon('chevron')}<span>${course.title}</span>`;
  select('#player').innerHTML = `
    <div class="screen">
      ${image(lesson.image, '', true)}
      <div class="access-card" id="play-access"${denied ? '' : ' hidden'}>
        <span class="round-button">${icon('lock')}</span>
        <h2>${denied ? 'Bạn chưa được cấp quyền xem' : user ? 'Video chưa được gắn' : 'Đăng nhập để xem bài học'}</h2>
        <p>${denied ? 'Liên hệ quản trị viên để được cấp quyền xem video.' : user ? 'Bạn có thể tiếp tục duyệt danh sách khóa học.' : 'Sử dụng tài khoản TaiLieuHay để tiếp tục.'}</p>
        <a class="button button-primary" href="${denied || user ? 'courses.html' : login}">${denied || user ? 'Về danh sách khóa học' : 'Đăng nhập'}</a>
      </div>
      ${denied ? '' : `<button type="button" class="round-button screen-play" aria-label="Mở bài học">${icon('play')}</button>`}
    </div>
    <div class="player-controls" aria-label="Trình phát bản xem trước">
      <div class="player-track" aria-hidden="true"></div>
      <div class="controls-row"><span class="control-icon">${icon('play')}</span><span class="control-icon">${icon('volume')}</span><span class="duration">00:00 / ${lesson.length}</span><span class="speed">1.0×</span><span class="control-icon">${icon('fullscreen')}</span></div>
    </div>`;
  if (!denied) {
    select('.screen-play').addEventListener('click', (event) => {
      event.currentTarget.hidden = true;
      select('#play-access').hidden = false;
      select('#play-access a').focus();
    });
  }

  function adjacent(id, title, primary) {
    const style = `button${primary ? ' button-primary' : ' button-outline'}`;
    const label = primary ? `${title} ${icon('arrow')}` : `${icon('back')} ${title}`;
    return id ? `<a class="${style}" href="${path(id)}">${label}</a>` : `<span class="${style}" aria-disabled="true">${label}</span>`;
  }

  select('#lesson-details').innerHTML = `<div class="lesson-meta"><span class="badge">Bài ${String(index + 1).padStart(2, '0')} · ${lesson.topic.split(' · ')[0]}</span><span class="duration">${lesson.length}</span></div><h1>${lesson.title}</h1><p>${lesson.description ?? lesson.teacher}</p><nav class="lesson-navigation" aria-label="Chuyển bài học">${adjacent(course.lessons[index - 1], 'Bài trước', false)}${adjacent(course.lessons[index + 1], 'Bài tiếp theo', true)}</nav>`;
  select('#playlist').innerHTML = `<div class="playlist-heading"><h2 id="playlist-title">Danh sách bài học</h2><span class="duration">${course.lessons.length} bài mẫu</span></div><ol class="playlist-items">${course.lessons.map((id, position) => `<li><a class="playlist-item" href="${path(id)}"${id === current ? ' aria-current="true"' : ''}>${icon(id === current ? 'play' : 'circlePlay')}<span>${String(position + 1).padStart(2, '0')}. ${lessons[id].title}<span class="duration">${lessons[id].length}${id === current ? ' · Bài hiện tại' : ''}</span></span></a></li>`).join('')}</ol>`;
}

function safeReturn(value) {
  if (typeof value !== 'string' || !value.startsWith('/')) return null;
  try {
    const target = new URL(value, location.origin);
    if (target.origin !== location.origin || !['/index.html', '/courses.html', '/lesson.html', '/admin.html'].includes(target.pathname)) return null;
    return target.pathname + target.search;
  } catch {
    return null;
  }
}

function authPageUrl(target, next, created = false) {
  const params = new URLSearchParams();
  if (next) params.set('next', next);
  if (created) params.set('created', '1');
  return `${target}.html${params.size ? `?${params}` : ''}`;
}

function renderAuth(user) {
  const registration = page === 'register';
  const form = select('#auth-form');
  const password = form.elements.namedItem('password');
  const confirmation = form.elements.namedItem('confirmation');
  const feedback = select('#auth-feedback');
  const submit = form.querySelector('[type="submit"]');
  const next = safeReturn(query.get('next'));
  const destination = (account) => next ?? (account.role === 'admin' ? '/admin.html' : '/courses.html');
  if (user) {
    location.replace(destination(user));
    return;
  }

  select('.auth-switch a').href = authPageUrl(registration ? 'login' : 'register', next);
  if (!registration && query.get('created') === '1') feedback.textContent = 'Tài khoản đã được tạo. Bạn có thể đăng nhập.';
  form.querySelectorAll('[data-toggle-password]').forEach((button) => {
    button.innerHTML = icon('eye');
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.togglePassword);
      const visible = input.type === 'password';
      input.type = visible ? 'text' : 'password';
      button.setAttribute('aria-label', `${visible ? 'Ẩn' : 'Hiện'} ${input.labels[0].textContent.toLowerCase()}`);
      button.innerHTML = icon(visible ? 'eyeOff' : 'eye');
    });
  });

  if (registration) {
    function checkConfirmation() {
      confirmation.setCustomValidity(confirmation.value && confirmation.value !== password.value ? 'Mật khẩu nhập lại chưa khớp.' : '');
    }
    form.addEventListener('input', checkConfirmation);
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    feedback.textContent = '';
    try {
      const data = await authRequest(registration ? 'register' : 'login', Object.fromEntries(new FormData(form)));
      if (registration) location.assign(authPageUrl('login', next, true));
      else location.assign(destination(data.user));
    } catch (error) {
      feedback.textContent = error.message;
      submit.disabled = false;
    }
  });
  submit.disabled = false;
}

const pages = { home: renderHome, courses: renderCourses, lesson: renderLesson, login: renderAuth, register: renderAuth };

async function startPage() {
  const session = await authRequest('session').catch(() => ({ user: null }));
  renderShell(session.user);
  pages[page]?.(session.user);
}

startPage();
