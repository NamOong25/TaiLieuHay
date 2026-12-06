import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseGroups } from './catalog-data.js';
import { CourseImage, Icon } from './shared.jsx';
import './home.css';

const topics = [
  { id: 'toeic-2022', icon: 'layers', caption: 'Luyện theo các bộ đề ETS 2022.' },
  { id: 'toeic-2023', icon: 'layers' },
  { id: 'chien-thuat-lam-bai', icon: 'award', caption: 'Cách tiếp cận từng dạng câu hỏi.' },
  { id: 'on-ngu-phap', icon: 'book', caption: 'Ôn các chủ điểm thường gặp trong đề.' },
];

const slides = [
  { title: 'Luyện đề', detail: 'Khám phá các bộ đề ETS theo năm.', image: 'ets', to: '/courses?group=toeic-2022' },
  { title: 'Chiến thuật', detail: 'Làm quen với cách xử lý từng dạng bài.', image: 'audio', to: '/courses?group=chien-thuat-lam-bai' },
  { title: 'Ngữ pháp', detail: 'Củng cố nền tảng trước khi luyện đề.', image: 'grammar', to: '/courses?group=on-ngu-phap' },
];

const slideInterval = 6500;

function shiftSlide(current, offset) {
  return { index: (current.index + offset + slides.length) % slides.length, backward: offset < 0 };
}

function HomeShowcase() {
  const [slide, setSlide] = useState({ index: 0, backward: false });
  const [preference, setPreference] = useState(null);
  const [autoplay, setAutoplay] = useState(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const current = slides[slide.index];
  const auto = autoplay ?? (preference === false);
  const rotating = auto && !hovered && !focused && visible;

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => setPreference(motion.matches);
    const syncVisibility = () => setVisible(!document.hidden);
    syncMotion();
    syncVisibility();
    motion.addEventListener('change', syncMotion);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      motion.removeEventListener('change', syncMotion);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => setSlide((active) => shiftSlide(active, 1)), slideInterval);
    return () => window.clearTimeout(timer);
  }, [rotating, slide.index]);

  function move(offset) {
    setSlide((active) => shiftSlide(active, offset));
  }

  return <div className="home-showcase" role="region" aria-label="Chủ đề luyện thi TOEIC"
    onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }}
    onPointerLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)}
    onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    onKeyDown={(event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }}>
    <Link className="home-showcase-stage" to={current.to} data-direction={slide.backward ? 'back' : 'next'}>
      <div className="home-showcase-media" aria-hidden="true">
        {slides.map(({ image }, index) => <div className="home-showcase-image" key={image} data-active={index === slide.index}>
          <CourseImage name={image} eager={index === 0} />
        </div>)}
      </div>
      <div className="home-showcase-copy" aria-live={rotating ? 'off' : 'polite'}>
        <div key={current.title} className="home-showcase-caption">
          <h2>{current.title}</h2>
          <p>{current.detail}</p>
          <span className="home-showcase-cta">Xem nội dung <Icon name="arrow" /></span>
        </div>
      </div>
    </Link>
    <div className="home-showcase-controls">
      <div className="home-showcase-dots" aria-label="Chọn chủ đề">
        {slides.map(({ title }, index) => <button type="button" key={title} aria-label={title}
          aria-pressed={index === slide.index} onClick={() => setSlide((active) => index === active.index
            ? active : { index, backward: index < active.index })}><span /></button>)}
      </div>
      <div className="home-showcase-buttons">
        <button type="button" className="home-showcase-button" aria-label={auto ? 'Tạm dừng chuyển cảnh' : 'Bật tự chuyển cảnh'}
          onClick={() => setAutoplay(!auto)}><Icon name={auto ? 'pause' : 'play'} /></button>
        <button type="button" className="home-showcase-button" aria-label="Chủ đề trước" onClick={() => move(-1)}><Icon name="back" /></button>
        <button type="button" className="home-showcase-button" aria-label="Chủ đề tiếp theo" onClick={() => move(1)}><Icon name="arrow" /></button>
      </div>
    </div>
  </div>;
}

export default function HomePage() {
  return <main className="home-page">
    <section className="home-hero" aria-labelledby="home-title">
      <div className="shell home-hero-layout">
        <div className="home-hero-copy">
          <h1 id="home-title">Luyện TOEIC<br /><em>theo cách của bạn.</em></h1>
          <p>Từ luyện đề ETS đến ôn ngữ pháp, chọn nội dung phù hợp với phần bạn đang học.</p>
          <a href="#danh-muc-hoc" className="button button-primary home-hero-action">Khám phá khóa học <Icon name="arrow" /></a>
        </div>
        <HomeShowcase />
      </div>
    </section>
    <section id="danh-muc-hoc" className="home-topics" aria-labelledby="home-topics-title">
      <div className="shell">
        <div className="home-topics-heading">
          <h2 id="home-topics-title">Danh mục học</h2>
          <Link className="home-all-courses" to="/courses">Tất cả khóa học <Icon name="arrow" /></Link>
        </div>
        <ul className="home-topic-list">
          {topics.map(({ id, icon, caption }) => {
            const group = courseGroups.find((entry) => entry.id === id);
            return <li key={group.id}>
              <Link className="home-topic-card" to={`/courses?group=${group.id}`}>
                <span className="home-topic-icon"><Icon name={icon} /></span>
                <div><h3>{group.title}</h3><p>{group.courseIds.length ? caption : 'Chưa có khóa học.'}</p></div>
                <span className="home-topic-arrow"><Icon name="arrow" /></span>
              </Link>
            </li>;
          })}
        </ul>
      </div>
    </section>
  </main>;
}
