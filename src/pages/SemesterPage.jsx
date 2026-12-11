import { useText } from '../components/common/SettingsContext';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import useCourses from '../hooks/useCourses';
import { findSemester } from '../utils/courses';
import { fetchResources } from '../services/content';
import { openPrivateFile } from '../services/files';
import { RESOURCE_KINDS } from '../data/academics';
import { GlassCard, EmptyState, SectionHeading } from '../components/common/UI';
import SEO from '../components/common/SEO';
import Reveal from '../components/motion/Reveal';

// One semester of one course. Subjects, languages and skills are public.
// Study material (old papers, study PDFs, coding challenges) is shown to signed-in students only.
export default function SemesterPage() {
  const t = useText();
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
        <EmptyState title={t('sem.notFound.title')} text={t('sem.notFound.text')} />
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
            <h2 style={{ fontSize: '1.15rem' }}>{t('sem.subjects')}</h2>
            <ul className="check-list">
              {sem.subjects.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </GlassCard>
        </Reveal>
        <Reveal delay={0.1}>
          <GlassCard>
            <h3>{t('sem.languages')}</h3>
            <div className="chips">
              {sem.languages.map((l) => <span key={l} className="chip">{l}</span>)}
            </div>
            <h3 style={{ marginTop: 18 }}>{t('sem.helps')}</h3>
            <ul className="check-list">
              {sem.helpfulFor.map((h) => <li key={h}>{h}</li>)}
            </ul>
            <p className="muted-note">{t('sem.indicative')}</p>
          </GlassCard>
        </Reveal>
      </div>

      <section className="study-material">
        <Reveal>
          <SectionHeading eyebrow={t('sem.study.eyebrow')} title={t('sem.study.title')} text={t('sem.study.text')} />
        </Reveal>

        {loading && <p>{t('sem.checking')}</p>}

        {!loading && !user && (
          <Reveal>
            <GlassCard className="cta">
              <h3>{t('sem.signin.title')}</h3>
              <p>{t('sem.signin.text')}</p>
              <Link className="btn btn-primary" to="/login" state={{ from: pathname }}>{t('sem.signin.button')}</Link>
            </GlassCard>
          </Reveal>
        )}

        {!loading && user && !isStudent && (
          <Reveal>
            <EmptyState title={t('sem.noAccess.title')} text={t('sem.noAccess.text')} />
          </Reveal>
        )}

        {canView && resources === null && <p>{t('sem.loading')}</p>}
        {canView && error && <p role="alert" className="form-status err">{error}</p>}

        {canView && resources?.length === 0 && !error && (
          <Reveal><EmptyState title={t('sem.empty.title')} text={t('sem.empty.text')} /></Reveal>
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
                    {r.filePath && (
                      <button className="btn btn-ghost" onClick={() => openPrivateFile(r.filePath).catch((err) => alert(err.message))}>
                        Open file
                      </button>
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
