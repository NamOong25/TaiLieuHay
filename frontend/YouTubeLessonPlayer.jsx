import { useCallback, useEffect, useRef, useState } from 'react';
import { usePlaybackProgress } from './watch-progress.jsx';

let apiRequest;

function loadYouTubeApi() {
  if (typeof window.YT?.Player === 'function') return Promise.resolve(window.YT);
  if (!apiRequest) {
    apiRequest = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const previousReady = window.onYouTubeIframeAPIReady;
      const timeout = window.setTimeout(failed, 15000);

      function cleanup() {
        window.clearTimeout(timeout);
        script.onerror = null;
        if (window.onYouTubeIframeAPIReady === ready) window.onYouTubeIframeAPIReady = previousReady;
      }

      function ready() {
        if (typeof window.YT?.Player !== 'function') return failed();
        cleanup();
        resolve(window.YT);
        if (typeof previousReady === 'function') previousReady();
      }

      function failed() {
        cleanup();
        script.remove();
        reject(new Error('YouTube IFrame API unavailable'));
      }

      window.onYouTubeIframeAPIReady = ready;
      script.src = 'https://www.youtube.com/iframe_api';
      script.onerror = failed;
      document.head.append(script);
    }).catch((error) => {
      apiRequest = null;
      throw error;
    });
  }
  return apiRequest;
}

export default function YouTubeLessonPlayer({ videoId, title, lessonId, courseId, startAt, clockOffset, onSaved }) {
  const screen = useRef(null);
  const player = useRef(null);
  const played = useRef(false);
  const completed = useRef(false);
  const [apiFailed, setApiFailed] = useState(false);

  const readPosition = useCallback(() => {
    if (!played.current || !player.current) return null;
    const seconds = completed.current
      ? player.current.getDuration() || player.current.getCurrentTime()
      : player.current.getCurrentTime();
    return { seconds, completed: completed.current };
  }, []);
  const { record, saveFailed } = usePlaybackProgress({ lessonId, courseId, clockOffset, onSaved, readPosition });

  useEffect(() => {
    let mounted = true;
    let poll;
    const frame = document.createElement('iframe');
    const params = new URLSearchParams({ enablejsapi: '1', origin: window.location.origin });
    if (startAt > 0) params.set('start', String(Math.floor(startAt)));
    frame.src = `https://www.youtube-nocookie.com/embed/${videoId}?${params}`;
    frame.className = 'lesson-video';
    frame.title = title;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allow = 'encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    screen.current.append(frame);

    loadYouTubeApi().then((api) => {
      if (!mounted) return;
      function stateChanged(state) {
        if (!mounted) return;
        window.clearInterval(poll);
        if (state === api.PlayerState.PLAYING) {
          played.current = true;
          completed.current = false;
          record(true);
          poll = window.setInterval(record, 1000);
        } else if (state === api.PlayerState.ENDED || state === api.PlayerState.PAUSED) {
          if (state === api.PlayerState.ENDED && played.current) completed.current = true;
          record(true);
        }
      }
      player.current = new api.Player(frame, { events: {
        onReady: ({ target }) => stateChanged(target.getPlayerState()),
        onStateChange: ({ data }) => stateChanged(data),
      } });
    }).catch(() => { if (mounted) setApiFailed(true); });

    return () => {
      mounted = false;
      window.clearInterval(poll);
      player.current?.destroy();
      player.current = null;
      frame.remove();
    };
  }, [record, startAt, title, videoId]);

  return <section className="player" aria-label="Video bài học">
    <div className="screen youtube-screen" ref={screen} />
    {apiFailed && <p className="watch-history-message" role="status">Chưa kết nối được trình phát YouTube để lưu vị trí xem.</p>}
    {saveFailed && <p className="watch-history-message" role="status">Chưa lưu được vị trí xem. TaiLieuHay sẽ thử lại khi bạn tiếp tục xem.</p>}
  </section>;
}
