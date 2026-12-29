import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import lessonPoster from '../assets/toeic-lesson-poster.png';
import { courses, lessons } from './catalog-data.js';
import { authLink, Icon, lessonLink } from './shared.jsx';
import { accountRequest, useAuth } from './auth.jsx';
import { ResumePlayback, TrackedLessonVideo, useWatchHistory, WatchHistory } from './watch-progress.jsx';

const playbackNotices = {
  login: ['Đăng nhập để xem bài học', 'Sử dụng tài khoản TaiLieuHay để tiếp tục.'],
  denied: ['Bạn chưa được cấp quyền xem', 'Liên hệ quản trị viên để được cấp quyền xem video.'],
  missing: ['Video chưa được gắn', 'Bạn có thể tiếp tục duyệt danh sách khóa học.'],
};

function YouTubeLessonPlayer({ videoId, title, startAt }) {
  const start = startAt > 0 ? `?start=${Math.floor(startAt)}` : '';
  return <section className="player" aria-label="Video bài học">
    <div className="screen youtube-screen">
      <iframe className="lesson-video" src={`https://www.youtube-nocookie.com/embed/${videoId}${start}`}
        title={title} referrerPolicy="strict-origin-when-cross-origin"
        allow="encrypted-media; picture-in-picture" allowFullScreen />
    </div>
  </section>;
}

function LessonPlayer({ lesson, lessonId, courseId, next, history, authLoading }) {
  const [playback, setPlayback] = useState({ status: 'idle' });
  const [startAt, setStartAt] = useState(0);
  const action = useRef(null);
  const request = useRef(null);
  const { status } = playback;
  const notice = playbackNotices[status];
  const progress = history.history?.current;
  const loading = authLoading || history.pending;
  const lessonApi = `lessons/${encodeURIComponent(lessonId)}`;

  useEffect(() => {
    if (notice || status === 'error') action.current?.focus();
  }, [notice, status]);
  useEffect(() => () => request.current?.abort(), []);

  async function checkPlayback(seconds = 0) {
    const controller = new AbortController();
    request.current?.abort();
    request.current = controller;
    setStartAt(seconds);
    setPlayback({ status: 'checking' });
    try {
      const source = await accountRequest(`${lessonApi}/playback`, { cache: 'no-store', signal: controller.signal });
      if (controller.signal.aborted) return;
      if (source.type === 'youtube' && typeof source.videoId === 'string' && /^[\w-]{11}$/.test(source.videoId)) {
        setPlayback({ status: 'youtube', videoId: source.videoId });
      } else {
        setPlayback({ status: source.type === 'local' ? 'local' : 'error' });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setPlayback({ status: ({ 401: 'login', 403: 'denied', 404: 'missing' })[error.status] ?? 'error' });
      }
    }
  }

  if (status === 'youtube') return <YouTubeLessonPlayer videoId={playback.videoId} title={lesson.title} startAt={startAt} />;
  if (status === 'local') return <TrackedLessonVideo source={`/api/${lessonApi}/video`} poster={lessonPoster} title={lesson.title}
    lessonId={lessonId} courseId={courseId} startAt={startAt} clockOffset={history.history?.clockOffset}
    onSaved={history.saved} onError={() => setPlayback({ status: 'error' })} />;

  return <section className="player" aria-label="Video bài học">
    <div className="screen lesson-preview">
      <img className="lesson-poster" src={lessonPoster} alt="" width={515} height={261} fetchPriority="high" />
      {notice ? (
        <div className="access-card">
          <span className="round-button"><Icon name="lock" /></span>
          <h2>{notice[0]}</h2><p>{notice[1]}</p>
          <Link ref={action} className="button button-primary" to={status === 'login' ? authLink('login', next) : '/courses'}>{status === 'login' ? 'Đăng nhập' : 'Về danh sách khóa học'}</Link>
        </div>
      ) : status === 'error' ? <div className="access-card">
        <p role="alert">Chưa mở được video. Vui lòng thử lại.</p>
        <button ref={action} type="button" className="button button-primary" onClick={() => checkPlayback(startAt)}>Thử lại</button>
      </div> : progress && !loading && status !== 'checking' ? <ResumePlayback progress={progress} onPlay={checkPlayback} />
      : <button type="button" className="round-button screen-play" aria-label={loading ? 'Đang tải lịch sử xem' : status === 'checking' ? 'Đang kiểm tra quyền xem' : 'Mở bài học'}
        disabled={loading || status === 'checking'} onClick={() => checkPlayback()}><Icon name="play" /></button>}
    </div>
    <div className="player-controls" aria-label="Trình phát bản xem trước">
      <div className="player-track" aria-hidden="true" />
      <div className="controls-row"><span className="control-icon"><Icon name="play" /></span><span className="control-icon"><Icon name="volume" /></span><span className="duration">{lesson.length ? `00:00 / ${lesson.length}` : '00:00'}</span><span className="speed">1.0×</span><span className="control-icon"><Icon name="fullscreen" /></span></div>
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
  const { user, loading } = useAuth();
  const course = courses.find(({ id }) => id === query.get('course')) ?? courses[1];
  const requested = query.get('video') ?? (course.id === 'listening' ? 'questions' : course.lessons[0]);
  const current = course.lessons.includes(requested) ? requested : course.lessons[0];
  return <LessonContent key={`${user?.username ?? ''}/${course.id}/${current}`} user={user} authLoading={loading} course={course} current={current} />;
}

function LessonContent({ user, authLoading, course, current }) {
  const lesson = lessons[current];
  const index = course.lessons.indexOf(current);
  const path = (id) => id ? lessonLink(course.id, id) : undefined;
  const history = useWatchHistory(current, user?.username);

  useEffect(() => { document.title = `${lesson.title} | TaiLieuHay`; }, [lesson]);

  return <main className="shell lesson-page">
    <nav className="breadcrumbs" aria-label="Đường dẫn"><Link to="/courses">Khóa học</Link><Icon name="chevron" /><span>{course.title}</span></nav>
    <div className="lesson-layout">
      <div className="player-column">
        <LessonPlayer lesson={lesson} lessonId={current} courseId={course.id} next={path(current)} history={history} authLoading={authLoading} />
        <article className="lesson-details">
          <div className="lesson-meta"><span className="badge">Bài {orderNumber(index)} · {lesson.topic.split(' · ')[0]}</span>{lesson.length && <span className="duration">{lesson.length}</span>}</div>
          <h1>{lesson.title}</h1><p>{lesson.description ?? lesson.teacher}</p>
          <nav className="lesson-navigation" aria-label="Chuyển bài học"><LessonStep to={path(course.lessons[index - 1])} /><LessonStep to={path(course.lessons[index + 1])} forward /></nav>
        </article>
      </div>
      <aside className="lesson-sidebar" aria-label="Thông tin xem bài học">
        <WatchHistory user={user} state={history} loginUrl={authLink('login', path(current))} current={current} />
        <section className="playlist" aria-labelledby="playlist-title">
        <div className="playlist-heading"><h2 id="playlist-title">Danh sách bài học</h2><span className="duration">{course.lessons.length} bài học</span></div>
        <ol className="playlist-items">{course.lessons.map((id, position) => <li key={id}>
          <Link className="playlist-item" to={path(id)} aria-current={id === current ? 'true' : undefined}>
            <Icon name={id === current ? 'play' : 'circlePlay'} />
            <span>{orderNumber(position)}. {lessons[id].title}<span className="duration">{[lessons[id].length, id === current && 'Bài hiện tại'].filter(Boolean).join(' · ')}</span></span>
          </Link>
        </li>)}</ol>
        </section>
      </aside>
    </div>
  </main>;
}
