import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { accountRequest, prepareAccountMutation } from './auth.jsx';
import { courses, lessons } from './catalog-data.js';
import { Icon, lessonLink } from './shared.jsx';

const saveInterval = 5000;

export function watchTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const clock = [minutes % 60, seconds % 60].map((part) => String(part).padStart(2, '0')).join(':');
  return minutes < 60 ? clock : `${Math.floor(minutes / 60)}:${clock}`;
}

export function ResumePlayback({ progress, onPlay }) {
  const canResume = !progress.completed && progress.positionSeconds > 0;
  return <div className="access-card resume-card">
    <h2>{progress.completed ? 'Bạn đã xem xong bài này' : 'Bạn đã xem bài này'}</h2>
    {canResume && <p>Vị trí đã lưu: <strong>{watchTime(progress.positionSeconds)}</strong></p>}
    <div className="resume-actions">
      {canResume && <button type="button" className="button button-primary" onClick={() => onPlay(progress.positionSeconds)}>Tiếp tục xem</button>}
      <button type="button" className={`button ${canResume ? 'button-outline' : 'button-primary'}`} onClick={() => onPlay(0)}>Xem lại từ đầu</button>
    </div>
  </div>;
}

export function useWatchHistory(lessonId, username) {
  const [history, setHistory] = useState(null);
  const [failure, setFailure] = useState(false);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    if (!username) return;
    const controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]);
    accountRequest(`me/watch-history?lesson=${encodeURIComponent(lessonId)}`, { signal })
      .then((data) => {
        if (!controller.signal.aborted) setHistory((previous) => {
          const local = previous?.current;
          const newer = local && (!data.current || local.observedAt > data.current.observedAt);
          return {
            ...data, clockOffset: data.serverTime - Date.now(), current: newer ? local : data.current,
            recent: newer ? [local, ...data.recent.filter((entry) => entry.lessonId !== local.lessonId)]
              .sort((a, b) => b.observedAt - a.observedAt).slice(0, 20) : data.recent,
          };
        });
      })
      .catch(() => { if (!controller.signal.aborted) setFailure(true); });
    return () => controller.abort();
  }, [lessonId, username, revision]);

  const saved = useCallback((progress) => {
    setFailure(false);
    setHistory((previous) => {
      if (previous?.current?.observedAt > progress.observedAt) return previous;
      return {
        ...previous,
        current: progress,
        recent: [progress, ...(previous?.recent ?? []).filter(({ lessonId: id }) => id !== progress.lessonId)].slice(0, 20),
      };
    });
  }, []);

  function retry() {
    setFailure(false);
    setRevision((value) => value + 1);
  }

  return { history, pending: Boolean(username && !history && !failure), failure, retry, saved };
}

export function WatchHistory({ user, state, loginUrl, current }) {
  const entries = (state.history?.recent ?? []).flatMap((progress) => {
    const lesson = lessons[progress.lessonId];
    const course = courses.find((item) => item.id === progress.courseId && item.lessons.includes(progress.lessonId))
      ?? courses.find((item) => item.lessons.includes(progress.lessonId));
    return lesson && course ? [{ progress, lesson, course }] : [];
  });

  return <section className="playlist watch-history" aria-labelledby="history-title">
    <div className="playlist-heading"><h2 id="history-title"><Icon name="clock" /> Lịch sử xem</h2></div>
    {!user ? <p className="watch-history-message"><Link to={loginUrl}>Đăng nhập</Link> để xem lịch sử của bạn.</p>
      : state.failure && !state.history ? <p className="watch-history-message">Chưa tải được lịch sử. <button type="button" className="watch-retry" onClick={state.retry}>Thử lại</button></p>
      : state.pending ? <p className="watch-history-message" role="status">Đang tải lịch sử…</p>
      : !entries.length ? <p className="watch-history-message">Các video đã xem sẽ xuất hiện ở đây.</p>
      : <ol className="playlist-items watch-history-items">{entries.map(({ progress, lesson, course }) => <li key={progress.lessonId}>
        <Link className="playlist-item" to={lessonLink(course.id, progress.lessonId)} aria-current={progress.lessonId === current ? 'true' : undefined}>
          <Icon name={progress.completed ? 'check' : 'clock'} />
          <span>{lesson.title}<span className="duration">{course.title} · {progress.completed ? 'Đã xem xong' : `Đã xem đến ${watchTime(progress.positionSeconds)}`}</span></span>
        </Link>
      </li>)}</ol>}
  </section>;
}

export function usePlaybackProgress({ lessonId, courseId, clockOffset = 0, onSaved, readPosition }) {
  const active = useRef(false);
  const latest = useRef(null);
  const lastSent = useRef(null);
  const sentAt = useRef(0);
  const token = useRef(null);
  const tokenRequest = useRef(null);
  const clock = useRef(clockOffset);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => { clock.current = clockOffset; }, [clockOffset]);

  const flush = useCallback(function sendProgress(keepalive = false) {
    const update = latest.current;
    if (!token.current) {
      if (!keepalive && !tokenRequest.current) {
        tokenRequest.current = prepareAccountMutation().then((csrf) => {
          token.current = csrf;
          if (active.current) sendProgress();
        }).catch(() => { if (active.current && latest.current) setSaveFailed(true); })
          .finally(() => { tokenRequest.current = null; });
      }
      return;
    }
    if (!update || (lastSent.current?.positionSeconds === update.positionSeconds && lastSent.current?.completed === update.completed)) return;
    lastSent.current = update;
    sentAt.current = performance.now();
    const csrf = token.current;
    accountRequest(`lessons/${encodeURIComponent(lessonId)}/progress`, {
      method: 'PUT', keepalive,
      headers: { 'Content-Type': 'application/json', [csrf.headerName]: csrf.token },
      body: JSON.stringify({ ...update, courseId }),
    }).then((stored) => {
      if (!active.current) return;
      setSaveFailed(false);
      onSaved(stored);
    }).catch((error) => {
      if (lastSent.current !== update) return;
      lastSent.current = null;
      if (error.status === 403) token.current = null;
      if (active.current) setSaveFailed(true);
    });
  }, [courseId, lessonId, onSaved]);

  const capture = useCallback(() => {
    const position = readPosition();
    if (!position || !Number.isFinite(position.seconds) || position.seconds < 0) return;
    const positionSeconds = Math.floor(position.seconds);
    const { completed } = position;
    if (latest.current?.positionSeconds === positionSeconds && latest.current?.completed === completed) return;
    const observedAt = Math.max(Date.now() + clock.current, (latest.current?.observedAt ?? 0) + 1);
    latest.current = { positionSeconds, completed, observedAt };
  }, [readPosition]);

  const record = useCallback((force = false) => {
    capture();
    if (force || performance.now() - sentAt.current >= saveInterval) flush();
  }, [capture, flush]);

  useEffect(() => {
    active.current = true;
    flush();
    function saveOnLeave() {
      capture();
      flush(true);
    }
    function saveWhenHidden() {
      if (document.visibilityState === 'hidden') saveOnLeave();
    }
    window.addEventListener('pagehide', saveOnLeave);
    document.addEventListener('visibilitychange', saveWhenHidden);
    return () => {
      active.current = false;
      window.removeEventListener('pagehide', saveOnLeave);
      document.removeEventListener('visibilitychange', saveWhenHidden);
      saveOnLeave();
    };
  }, [capture, flush]);

  return { record, saveFailed };
}

export function TrackedLessonVideo({ source, poster, title, lessonId, courseId, startAt, clockOffset, onSaved, onError }) {
  const player = useRef(null);
  const played = useRef(false);
  const readPosition = useCallback(() => {
    const video = player.current;
    return played.current && video ? { seconds: video.currentTime, completed: video.ended } : null;
  }, []);
  const { record, saveFailed } = usePlaybackProgress({ lessonId, courseId, clockOffset, onSaved, readPosition });

  function saveEvent() {
    record(true);
  }

  function load(event) {
    const video = event.currentTarget;
    if (startAt > 0 && Number.isFinite(video.duration)) video.currentTime = Math.min(startAt, Math.max(0, video.duration - 1));
    video.play().catch(() => {});
  }

  return <section className="player" aria-label="Video bài học">
    <div className="screen"><video ref={player} className="lesson-video" src={source} poster={poster} controls playsInline
      aria-label={title} onError={onError} onLoadedMetadata={load}
      onPlaying={() => { played.current = true; saveEvent(); }}
      onPause={saveEvent} onSeeked={saveEvent} onEnded={saveEvent}
      onTimeUpdate={() => record()} /></div>
    {saveFailed && <p className="watch-history-message" role="status">Chưa lưu được vị trí xem. TaiLieuHay sẽ thử lại khi bạn tiếp tục xem.</p>}
  </section>;
}
