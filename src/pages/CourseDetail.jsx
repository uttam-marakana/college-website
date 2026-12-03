import { Link, useParams } from 'react-router-dom';
import useCourses from '../hooks/useCourses';
import { GlassCard, SectionHeading, EmptyState } from '../components/common/UI';
import SEO from '../components/common/SEO';
import Reveal from '../components/motion/Reveal';

// One course: what students learn, the syllabus, and a card for each semester.
export default function CourseDetail() {
  const { id } = useParams();
  const course = useCourses().find((c) => c.id === id);

  if (!course) {
    return (
      <section className="container section">
        <SEO title="Not available" noindex />
        <EmptyState title="Course not found" text="This course does not exist or is not yet published." />
        <p style={{ marginTop: 16 }}><Link className="card-link" to="/programs">← Back to courses</Link></p>
      </section>
    );
  }

  const semesters = course.semesters ?? [];

  return (
    <article className="container section" style={{ paddingTop: 32 }}>
      <SEO title={course.title} description={course.summary} path={`/programs/${course.id}`} />
      <Link className="card-link" to="/programs">← Back to courses</Link>

      <Reveal>
        <header style={{ margin: '16px 0 22px' }}>
          <span className="meta">{course.degree} · {course.departmentName}</span>
          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)' }}>{course.title}</h1>
          <p className="lede">{course.summary}</p>
        </header>
      </Reveal>

      <div className="split" style={{ alignItems: 'start' }}>
        <Reveal>
          <GlassCard>
            <h2 style={{ fontSize: '1.2rem' }}>What you will learn</h2>
            {course.learningOutcomes?.length ? (
              <ul className="check-list">
                {course.learningOutcomes.map((o) => <li key={o}>{o}</li>)}
              </ul>
            ) : (
              <p>{course.note ?? 'Learning outcomes will be published by the college.'}</p>
            )}
          </GlassCard>
        </Reveal>
        <Reveal delay={0.1}>
          <GlassCard>
            <h3>Syllabus</h3>
            {course.syllabus?.length ? (
              <ul className="syllabus-list">
                {course.syllabus.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label} (PDF)</a>
                  </li>
                ))}
              </ul>
            ) : (
              <p>The syllabus will be published by the college.</p>
            )}
          </GlassCard>
        </Reveal>
      </div>

      <Reveal>
        <SectionHeading
          eyebrow="Semesters"
          title="Semester by semester"
          text="Choose a semester to see its subjects, the languages used, and the study material available to students."
        />
      </Reveal>
      {semesters.length === 0 ? (
        <Reveal><EmptyState title="Semesters coming soon" text="Semester details will be published by the college." /></Reveal>
      ) : (
        <div className="grid">
          {semesters.map((s, i) => (
            <Reveal key={s.id} delay={(i % 3) * 0.06}>
              <GlassCard as={Link} to={`/programs/${course.id}/${s.id}`} className="link-card">
                <h3>{s.name}</h3>
                <p>{s.subjects.length} subjects</p>
                <div className="chips">
                  {s.languages.map((l) => <span key={l} className="chip">{l}</span>)}
                </div>
                <span className="card-link">Open semester →</span>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      )}
    </article>
  );
}
