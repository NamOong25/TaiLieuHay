import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { courses, lessons } from './catalog-data.js';
import { authLink, CourseImage, Icon, lessonLink } from './shared.jsx';
import { useAuth } from './auth.jsx';

function LessonPlayer({ lesson, denied, next }) {
  const { user } = useAuth();
  const [opened, setOpened] = useState(false);
  const action = useRef(null);
  const showAccess = denied || opened;

  useEffect(() => {
    if (opened) action.current?.focus();
  }, [opened]);

  return <section className="player" aria-label="Video bài học">
    <div className="screen">
      <CourseImage name={lesson.image} eager />
      {showAccess ? (
        <div className="access-card">
          <span className="round-button"><Icon name="lock" /></span>
          <h2>{denied ? 'Bạn chưa được cấp quyền xem' : user ? 'Video chưa được gắn' : 'Đăng nhập để xem bài học'}</h2>
          <p>{denied ? 'Liên hệ quản trị viên để được cấp quyền xem video.' : user ? 'Bạn có thể tiếp tục duyệt danh sách khóa học.' : 'Sử dụng tài khoản TaiLieuHay để tiếp tục.'}</p>
          <Link ref={action} className="button button-primary" to={denied || user ? '/courses' : authLink('login', next)}>{denied || user ? 'Về danh sách khóa học' : 'Đăng nhập'}</Link>
        </div>
      ) : <button type="button" className="round-button screen-play" aria-label="Mở bài học" onClick={() => setOpened(true)}><Icon name="play" /></button>}
    </div>
    <div className="player-controls" aria-label="Trình phát bản xem trước">
      <div className="player-track" aria-hidden="true" />
      <div className="controls-row"><span className="control-icon"><Icon name="play" /></span><span className="control-icon"><Icon name="volume" /></span><span className="duration">00:00 / {lesson.length}</span><span className="speed">1.0×</span><span className="control-icon"><Icon name="fullscreen" /></span></div>
    </div>
  </section>;
}

function LessonStep({ to, forward = false }) {
  const className = `button ${forward ? 'button-primary' : 'button-outline'}`;
  const label = forward ? <>Bài tiếp theo <Icon name="arrow" /></> : <><Icon name="back" /> Bài trước</>;
  return to ? <Link className={className} to={to}>{label}</Link> : <span className={className} aria-disabled="true">{label}</span>;
}

const orderNumber = (index) => String(index + 1).padStart(2, '0');

export default function LessonPage() {
  const [query] = useSearchParams();
  const course = courses.find(({ id }) => id === query.get('course')) ?? courses[1];
  const requested = query.get('video') ?? (course.id === 'listening' ? 'questions' : course.lessons[0]);
  const current = course.lessons.includes(requested) ? requested : course.lessons[0];
  const lesson = lessons[current];
  const index = course.lessons.indexOf(current);
  const denied = query.get('access') === 'denied';
  const path = (id) => id ? lessonLink(course.id, id, denied) : undefined;

  useEffect(() => { document.title = `${lesson.title} | TaiLieuHay`; }, [lesson]);

  return <main className="shell lesson-page">
    <nav className="breadcrumbs" aria-label="Đường dẫn"><Link to="/courses">Khóa học</Link><Icon name="chevron" /><span>{course.title}</span></nav>
    <div className="lesson-layout">
      <div className="player-column">
        <LessonPlayer key={path(current)} lesson={lesson} denied={denied} next={path(current)} />
        <article className="lesson-details">
          <div className="lesson-meta"><span className="badge">Bài {orderNumber(index)} · {lesson.topic.split(' · ')[0]}</span><span className="duration">{lesson.length}</span></div>
          <h1>{lesson.title}</h1><p>{lesson.description ?? lesson.teacher}</p>
          <nav className="lesson-navigation" aria-label="Chuyển bài học"><LessonStep to={path(course.lessons[index - 1])} /><LessonStep to={path(course.lessons[index + 1])} forward /></nav>
        </article>
      </div>
      <aside className="playlist" aria-labelledby="playlist-title">
        <div className="playlist-heading"><h2 id="playlist-title">Danh sách bài học</h2><span className="duration">{course.lessons.length} bài mẫu</span></div>
        <ol className="playlist-items">{course.lessons.map((id, position) => <li key={id}>
          <Link className="playlist-item" to={path(id)} aria-current={id === current ? 'true' : undefined}>
            <Icon name={id === current ? 'play' : 'circlePlay'} />
            <span>{orderNumber(position)}. {lessons[id].title}<span className="duration">{lessons[id].length}{id === current && ' · Bài hiện tại'}</span></span>
          </Link>
        </li>)}</ol>
      </aside>
    </div>
  </main>;
}
