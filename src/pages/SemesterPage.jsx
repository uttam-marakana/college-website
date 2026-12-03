import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useCourses from '../hooks/useCourses';
import { findSemester } from '../utils/courses';
import { fetchResources } from '../services/content';
import { RESOURCE_KINDS } from '../data/academics';
import { GlassCard, EmptyState, SectionHeading } from '../components/common/UI';
import SEO from '../components/common/SEO';
import Reveal from '../components/motion/Reveal';

// One semester of one course. Subjects, languages and skills are public.
// Study material (old papers, study PDFs, coding challenges) is shown to signed-in students only.
export default function SemesterPage() {
  const { id, semesterId } = useParams();
  const { pathname } = useLocation();
  const course = useCourses().find((c) => c.id === id);
  const sem = findSemester(course, semesterId);
  const { loading, user, isStudent } = useAuth();
  const [resources, setResources] = useState(null);
  const [error, setError] = useState('');

  const canView = Boolean(user && isStudent);

  useEffect(() => {
    if (!canView || !course || !sem) return undefined;
    let active = true;
    setResources(null);
    setError('');
    fetchResources(course.id, sem.id)
      .then((items) => active && setResources(items))
      .catch(() => {
        if (active) {
          setError('Study material could not be loaded. Please try again later.');
          setResources([]);
        }
      });
    return () => { active = false; };
  }, [canView, course?.id, sem?.id]);

  if (!course || !sem) {
    return (
      <section className="container section">
        <SEO title="Not available" noindex />
        <EmptyState title="Semester not found" text="This semester does not exist for this course." />
        <p style={{ marginTop: 16 }}><Link className="card-link" to="/programs">← Back to courses</Link></p>
      </section>
    );
  }

  const path = `/programs/${course.id}/${sem.id}`;

  return (
    <article className="container section" style={{ paddingTop: 32 }}>
      <SEO title={`${course.title}, ${sem.name}`} description={`${sem.name} of ${course.title}: subjects, languages used and where the skills help.`} path={path} />
      <Link className="card-link" to={`/programs/${course.id}`}>← Back to {course.title}</Link>

      <Reveal>
        <header style={{ margin: '16px 0 22px' }}>
          <span className="meta">{course.degree} · {course.title}</span>
          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)' }}>{sem.name}</h1>
        </header>
      </Reveal>

      <div className="split" style={{ alignItems: 'start' }}>
        <Reveal>
          <GlassCard>
            <h2 style={{ fontSize: '1.15rem' }}>Subjects</h2>
            <ul className="check-list">
              {sem.subjects.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </GlassCard>
        </Reveal>
        <Reveal delay={0.1}>
          <GlassCard>
            <h3>Languages used</h3>
            <div className="chips">
              {sem.languages.map((l) => <span key={l} className="chip">{l}</span>)}
            </div>
            <h3 style={{ marginTop: 18 }}>Where these skills help</h3>
            <ul className="check-list">
              {sem.helpfulFor.map((h) => <li key={h}>{h}</li>)}
            </ul>
            <p className="muted-note">Languages and skills are indicative. The department confirms them each year.</p>
          </GlassCard>
        </Reveal>
      </div>

      <section className="study-material">
        <Reveal>
          <SectionHeading eyebrow="For students" title="Study material" text="Old question papers, study PDFs and coding challenges for this semester." />
        </Reveal>

        {loading && <p>Checking your access…</p>}

        {!loading && !user && (
          <Reveal>
            <GlassCard className="cta">
              <h3>Sign in to view study material</h3>
              <p>Study material is available to enrolled students. Sign in with your college account.</p>
              <Link className="btn btn-primary" to="/login" state={{ from: pathname }}>Student sign in</Link>
            </GlassCard>
          </Reveal>
        )}

        {!loading && user && !isStudent && (
          <Reveal>
            <EmptyState title="No student access" text="This account is not enabled for student material. Contact the college office if you think this is a mistake." />
          </Reveal>
        )}

        {canView && resources === null && <p>Loading study material…</p>}
        {canView && error && <p role="alert" className="form-status err">{error}</p>}

        {canView && resources?.length === 0 && !error && (
          <Reveal><EmptyState title="Nothing published yet" text="Study material for this semester has not been published yet." /></Reveal>
        )}

        {canView && resources?.length > 0 && RESOURCE_KINDS.map((kind) => {
          const items = resources.filter((r) => r.kind === kind.value);
          if (!items.length) return null;
          return (
            <div key={kind.value} className="resource-group">
              <h3>{kind.label}s</h3>
              <div className="grid">
                {items.map((r) => (
                  <GlassCard key={r.id} className={kind.value === 'coding-task' ? 'challenge' : ''}>
                    <h4>{r.title}</h4>
                    {r.summary && <p>{r.summary}</p>}
                    {r.body && <p className="challenge-body">{r.body}</p>}
                    {r.fileUrl && (
                      <a className="btn btn-ghost" href={r.fileUrl} target="_blank" rel="noopener noreferrer">Open file</a>
                    )}
                  </GlassCard>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </article>
  );
}
