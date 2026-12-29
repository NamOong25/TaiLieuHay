import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { courseGroups, courses } from './catalog-data.js';
import { CourseImage, Icon, lessonLink } from './shared.jsx';
import './home.css';

const groupLink = (id) => `/courses?group=${id}`;
const courseIndex = new Map(courses.map((course) => [course.id, course]));
const groups = new Map(courseGroups.map((group) => [group.id, group]));
const etsCourses = (groups.get('toeic-2022')?.courseIds ?? []).map((id) => courseIndex.get(id)).filter(Boolean);

const topics = [
  { id: 'toeic-2022', icon: 'layers', image: 'ets', short: 'Luyện đề', caption: 'Luyện bộ đề ETS 2022 theo từng Part.', unit: 'đề luyện' },
  { id: 'chien-thuat-lam-bai', icon: 'award', image: 'audio', short: 'Chiến thuật', caption: 'Nắm cách xử lý từng dạng câu hỏi.', unit: 'khóa học' },
  { id: 'on-ngu-phap', icon: 'book', image: 'grammar', short: 'Ngữ pháp', caption: 'Củng cố từ loại, cấu trúc câu và các chủ điểm thường gặp.', unit: 'bài học' },
  { id: 'toeic-2023', icon: 'layers', image: 'study', short: 'TOEIC 2023', caption: 'Luyện bộ đề ETS 2023 theo từng Part.', unit: 'đề luyện' },
].filter(({ id }) => groups.get(id)?.courseIds.length);

const slideInterval = 7000;

function useScrollReveal(root) {
  useEffect(() => {
    if (!root.current || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('home-in-view');
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.15 });
    root.current.querySelectorAll('[data-home-reveal]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [root]);
}

function placeSpotlight(event) {
  if (event.pointerType !== 'mouse') return;
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();
  card.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
  card.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
}

function HomeShowcase({ slides }) {
  const [active, setActive] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [autoplay, setAutoplay] = useState(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(true);
  const current = slides[active];
  const auto = autoplay ?? !reducedMotion;
  const rotating = auto && !hovered && !focused && visible && slides.length > 1;

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const readMotion = () => setReducedMotion(preference.matches);
    const readVisibility = () => setVisible(!document.hidden);
    readMotion();
    readVisibility();
    preference.addEventListener('change', readMotion);
    document.addEventListener('visibilitychange', readVisibility);
    return () => {
      preference.removeEventListener('change', readMotion);
      document.removeEventListener('visibilitychange', readVisibility);
    };
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => setActive((index) => (index + 1) % slides.length), slideInterval);
    return () => window.clearTimeout(timer);
  }, [rotating, active, slides.length]);

  function shift(offset) {
    setActive((index) => (index + offset + slides.length) % slides.length);
  }

  return <section className="home-showcase" aria-label="Khám phá các nội dung luyện TOEIC"
    onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true); }}
    onPointerLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)}
    onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    onKeyDown={(event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      shift(event.key === 'ArrowLeft' ? -1 : 1);
    }}>
    <Link className="home-showcase-stage" to={groupLink(current.id)}>
      <div className="home-showcase-media" aria-hidden="true">
        {slides.map(({ id, image }, index) => <div className="home-showcase-image" key={id} data-active={index === active}>
          <CourseImage name={image} eager={index === 0} />
        </div>)}
      </div>
      <div className="home-showcase-copy" aria-live={rotating ? 'off' : 'polite'}>
        <div className="home-showcase-caption" key={current.id}>
          <h2>{groups.get(current.id).title}</h2>
          <p>{current.caption}</p>
        </div>
        <span className="home-showcase-arrow" aria-hidden="true"><Icon name="arrow" /></span>
      </div>
      <span key={current.id} className="home-slide-progress" data-rotating={rotating} aria-hidden="true" style={{ '--slide-time': `${slideInterval}ms` }} />
    </Link>
    {slides.length > 1 && <div className="home-showcase-controls">
      <div className="home-slide-choices" role="group" aria-label="Chọn nội dung">
        {slides.map(({ id, short }, index) => <button key={id} type="button" aria-pressed={index === active} onClick={() => setActive(index)}>{short}</button>)}
      </div>
      <button type="button" className="home-showcase-button" aria-label={auto ? 'Tạm dừng chuyển cảnh' : 'Bật tự chuyển cảnh'}
        onClick={() => setAutoplay(!auto)}><Icon name={auto ? 'pause' : 'play'} /></button>
    </div>}
  </section>;
}

function HomeTopicCard({ topic }) {
  const group = groups.get(topic.id);
  const count = topic.unit === 'bài học' ? group.courseIds.reduce((sum, id) => sum + (courseIndex.get(id)?.lessons.length ?? 0), 0) : group.courseIds.length;
  return <li data-home-reveal>
    <Link className="home-topic-card" to={groupLink(topic.id)} onPointerMove={placeSpotlight}>
      <div className="home-topic-media"><CourseImage name={topic.image} /></div>
      <div className="home-topic-body">
        <div className="home-topic-meta"><span className="home-topic-icon"><Icon name={topic.icon} /></span><span>{count} {topic.unit}</span></div>
        <h3>{group.title}</h3>
        <p>{topic.caption}</p>
        <span className="home-topic-arrow" aria-hidden="true"><Icon name="arrow" /></span>
      </div>
    </Link>
  </li>;
}

function RecentTests() {
  if (!etsCourses.length) return null;
  return <section className="home-tests" aria-labelledby="home-tests-title">
    <div className="shell home-tests-panel">
      <div className="home-section-heading" data-home-reveal>
        <h2 id="home-tests-title">Đề ETS 2022 mới thêm</h2>
        <Link className="home-text-link" to={groupLink('toeic-2022')}>Xem tất cả {etsCourses.length} đề <Icon name="arrow" /></Link>
      </div>
      <ul className="home-test-list">
        {etsCourses.slice(-3).reverse().map((course) => <li key={course.id} data-home-reveal>
          <Link className="home-test-link" to={lessonLink(course.id, course.lessons[0])}>
            <span className="home-test-icon"><Icon name="play" /></span>
            <span><strong>{course.title}</strong><small>{course.lessons.length} video · {course.duration}</small></span>
            <Icon name="arrow" />
          </Link>
        </li>)}
      </ul>
    </div>
  </section>;
}

export default function HomePage() {
  const home = useRef(null);
  useScrollReveal(home);
  return <main className="home-page" ref={home}>
    <section className="home-hero" aria-labelledby="home-title">
      <span className="home-hero-glow" aria-hidden="true" />
      <div className="shell home-hero-layout">
        <div className="home-hero-copy">
          <h1 id="home-title">Luyện TOEIC <em>theo cách của bạn.</em></h1>
          <p>Luyện bộ đề ETS, học chiến thuật từng Part và ôn ngữ pháp qua video.</p>
          <div className="home-hero-actions">
            {etsCourses.length > 0 && <Link to={groupLink('toeic-2022')} className="button home-primary">Bắt đầu luyện đề <Icon name="arrow" /></Link>}
            <a href="#danh-muc-hoc" className="button home-secondary">Khám phá danh mục <Icon name="chevronDown" /></a>
          </div>
        </div>
        {topics.length > 0 && <HomeShowcase slides={topics} />}
      </div>
    </section>
    <section id="danh-muc-hoc" className="home-topics" aria-labelledby="home-topics-title">
      <div className="shell">
        <div className="home-section-heading" data-home-reveal>
          <h2 id="home-topics-title">Danh mục học</h2>
          <Link className="home-text-link" to="/courses">Tất cả khóa học <Icon name="arrow" /></Link>
        </div>
        <ul className="home-topic-list">{topics.map((topic) => <HomeTopicCard key={topic.id} topic={topic} />)}</ul>
      </div>
    </section>
    <RecentTests />
  </main>;
}
