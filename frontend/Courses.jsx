import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { courseGroups, courses, featuredLessons, lessons } from './catalog-data.js';
import { CourseImage, Filters, Icon, lessonLink, searchText } from './shared.jsx';

const videoFilters = [['all', 'Tất cả'], ['listening', 'Listening Part 1–4'], ['reading', 'Reading Part 5–7'], ['ets', 'Giải đề ETS']];
const levelFilters = [['all', 'Tất cả trình độ'], ['450', 'Mục tiêu 450+'], ['550', 'Mục tiêu 550+'], ['750', 'Mục tiêu 750+']];
const stats = [
  ['layers', '120+ Video', 'Chia theo từng Part TOEIC'],
  ['clock', '10–15 phút', 'Thời lượng gọn, dễ tập trung'],
  ['award', '450 → 850+', 'Lộ trình rõ ràng theo mục tiêu'],
];

function VideoCard({ course, id }) {
  const lesson = lessons[id];
  return <Link className="video-card" to={lessonLink(course, id)}>
    <div className="thumbnail"><CourseImage name={lesson.image} /><span className="duration">{lesson.length}</span></div>
    <div className="video-copy"><span className="video-topic">{lesson.topic}</span><h3>{lesson.title}</h3><p className="video-meta">{lesson.teacher}</p></div>
  </Link>;
}

export function HomePage() {
  const [group, setGroup] = useState('all');
  const featured = featuredLessons.filter(([, id]) => group === 'all' || lessons[id].group === group);
  const sample = lessonLink('listening', 'questions');

  return <main>
    <section className="shell hero" aria-labelledby="home-title">
      <div className="hero-copy">
        <span className="badge hero-badge">Luyện thi TOEIC qua video</span>
        <h1 id="home-title">Học TOEIC trọng tâm, <br className="desktop-break" />xem video mọi lúc</h1>
        <p>Ôn tập theo từng Part với các bài giảng ngắn, bài luyện nghe và hướng dẫn giải đề TOEIC.</p>
        <div className="hero-actions">
          <Link className="button button-primary" to="/courses"><Icon name="layers" /> Khám phá khóa học</Link>
          <Link className="button button-outline" to={sample}><Icon name="circlePlay" /> Xem bài giảng mẫu</Link>
        </div>
      </div>
      <Link className="hero-feature" to={sample}>
        <CourseImage name="study" eager />
        <span className="hero-play round-button"><Icon name="play" /></span>
        <span className="hero-caption"><span><span>Bài học nổi bật · Part 2</span><strong>{lessons.questions.title}</strong></span></span>
      </Link>
    </section>
    <section className="stats" aria-label="Tổng quan lộ trình"><div className="shell stats-grid">
      {stats.map(([icon, title, description]) => <div className="stat" key={title}>
        <span className="stat-icon"><Icon name={icon} /></span><div><strong>{title}</strong><p>{description}</p></div>
      </div>)}
    </div></section>
    <section className="shell featured" aria-labelledby="featured-title">
      <div className="featured-heading">
        <div><h2 id="featured-title">Kho video nổi bật</h2><p>Chọn nhóm bài bạn muốn luyện tập.</p></div>
        <Filters label="Lọc video theo chủ đề" options={videoFilters} value={group} onChange={setGroup} />
      </div>
      <div className="video-grid">{featured.map(([course, id]) => <VideoCard key={id} course={course} id={id} />)}</div>
      <div className="featured-actions"><Link className="button" to="/courses">Xem toàn bộ khóa học TOEIC <Icon name="arrow" /></Link></div>
    </section>
  </main>;
}

function CourseCard({ course }) {
  return <article className="course-card">
    {course.level && <div className="course-meta"><span className="badge">Mục tiêu {course.level}+</span></div>}
    <h2>{course.title}</h2><p>{course.description}</p>
    <div className="course-action">
      <div className="course-numbers"><span><Icon name="layers" /> {course.count} bài học</span>{course.duration && <span><Icon name="clock" /> {course.duration}</span>}</div>
      <Link className="button button-primary" to={lessonLink(course.id, course.lessons[0])}>Vào học</Link>
    </div>
  </article>;
}

export function CoursesPage() {
  const [params] = useSearchParams();
  const group = courseGroups.find(({ id }) => id === params.get('group'));
  return <CourseCatalog key={group?.id ?? 'all'} group={group} />;
}

function CourseCatalog({ group }) {
  const [level, setLevel] = useState('all');
  const [query, setQuery] = useState('');
  const terms = searchText(query).trim().split(/\s+/).filter(Boolean);
  const catalogCourses = group ? courses.filter(({ id }) => group.courseIds.includes(id)) : courses;
  const matches = catalogCourses.filter((course) => {
    const content = searchText(`${course.title} ${course.description} ${course.level ? `${course.level}+` : ''}`);
    return (level === 'all' || course.level === level) && terms.every((term) => content.includes(term));
  });

  return <main>
    <section className="course-intro">
      <div className="shell course-intro-layout">
        <div>
          {group ? <Link className="eyebrow course-group-back" to="/courses"><Icon name="back" /> Tất cả khóa học</Link> : <p className="eyebrow">Lộ trình học</p>}
          <h1>{group?.title ?? 'Khóa học TOEIC'}</h1>
          {catalogCourses.length > 0 && <p>Tìm khóa học theo nội dung hoặc mức điểm bạn muốn đạt.</p>}
        </div>
        {catalogCourses.length > 0 && <form className="course-search" role="search" onSubmit={(event) => event.preventDefault()}>
          <label className="sr-only" htmlFor="course-query">Tìm khóa học</label>
          <input id="course-query" type="search" placeholder="Tìm khóa học TOEIC" value={query} onChange={(event) => setQuery(event.target.value)} />
          <button type="submit" className="round-button" aria-label="Tìm khóa học"><Icon name="search" /></button>
        </form>}
      </div>
    </section>
    <section className="shell catalog" aria-label="Danh mục khóa học">
      {catalogCourses.length > 0 ? <>
        <div className="catalog-toolbar">
          <Filters label="Lọc khóa học theo mục tiêu" options={levelFilters} value={level} onChange={setLevel} />
          <p className="result-count" aria-live="polite">{matches.length} khóa học</p>
        </div>
        <div className="course-grid">{matches.length
          ? matches.map((course) => <CourseCard key={course.id} course={course} />)
          : <p className="empty-state">Không tìm thấy khóa học phù hợp. Thử từ khóa hoặc mục tiêu khác.</p>}
        </div>
      </> : <p className="empty-state">Mục này chưa có bài học.</p>}
    </section>
  </main>;
}
