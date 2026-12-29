import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { courseGroups, courses } from './catalog-data.js';
import { Filters, Icon, lessonLink, searchText } from './shared.jsx';

const levelFilters = [['all', 'Tất cả trình độ'], ['450', 'Mục tiêu 450+'], ['550', 'Mục tiêu 550+'], ['750', 'Mục tiêu 750+']];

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
  const focused = group?.id === 'on-ngu-phap';
  const showSearch = catalogCourses.length > 0 && !focused;
  const matches = catalogCourses.filter((course) => {
    const content = searchText(`${course.title} ${course.description} ${course.level ? `${course.level}+` : ''}`);
    return (level === 'all' || course.level === level) && terms.every((term) => content.includes(term));
  });

  return <main>
    <section className={focused ? 'course-intro course-intro--focused' : 'course-intro'}>
      <div className="shell course-intro-layout">
        <div>
          {group ? <Link className="eyebrow course-group-back" to="/courses"><Icon name="back" /> Tất cả khóa học</Link> : <p className="eyebrow">Lộ trình học</p>}
          <h1>{group?.title ?? 'Khóa học TOEIC'}</h1>
          {showSearch && <p>Tìm khóa học theo nội dung hoặc mức điểm bạn muốn đạt.</p>}
        </div>
        {showSearch && <form className="course-search" role="search" onSubmit={(event) => event.preventDefault()}>
          <label className="sr-only" htmlFor="course-query">Tìm khóa học</label>
          <input id="course-query" type="search" placeholder="Tìm khóa học TOEIC" value={query} onChange={(event) => setQuery(event.target.value)} />
          <button type="submit" className="round-button" aria-label="Tìm khóa học"><Icon name="search" /></button>
        </form>}
      </div>
    </section>
    <section className={focused ? 'shell catalog catalog--focused' : 'shell catalog'} aria-label="Danh mục khóa học">
      {catalogCourses.length > 0 ? <>
        {!group && <div className="catalog-toolbar">
          <Filters label="Lọc khóa học theo mục tiêu" options={levelFilters} value={level} onChange={setLevel} />
          <p className="result-count" aria-live="polite">{matches.length} khóa học</p>
        </div>}
        <div className="course-grid">{matches.length
          ? matches.map((course) => <CourseCard key={course.id} course={course} />)
          : <p className="empty-state">Không tìm thấy khóa học phù hợp.</p>}
        </div>
      </> : <p className="empty-state">Mục này chưa có bài học.</p>}
    </section>
  </main>;
}
