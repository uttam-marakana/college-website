import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchById } from '../services/content';
import { formatDate } from '../components/content/ContentCard';
import { GlassCard, EmptyState } from '../components/common/UI';
import SEO from '../components/common/SEO';
import Reveal from '../components/motion/Reveal';
import { splitParagraphs } from '../utils/text';
import { departments } from '../data/academics';
import useCourses from '../hooks/useCourses';

// Optional structured fields shown as a definition list when present.
const META_FIELDS = [
  ['level', 'Level'], ['duration', 'Duration'], ['department', 'Department'],
  ['designation', 'Designation'], ['qualification', 'Qualification'],
  ['eventDate', 'Date'], ['location', 'Location'], ['type', 'Type'],
  ['deadline', 'Application deadline'], ['batch', 'Batch'],
];

// Shows a published item from Firestore, or the matching verified static item when Firestore has none.
// A stable empty list. A fresh `[]` default on every render would re-run the effect below
// on every render, which keeps the page loading and re-fetching.
const NO_FALLBACK = [];

export default function ItemDetail({ collection, backTo, backLabel, fallback = NO_FALLBACK }) {
  const { id } = useParams();
  const [item, setItem] = useState(() => fallback.find((f) => f.id === id));
  const courses = useCourses();

  useEffect(() => {
    let active = true;
    setItem(undefined);
    const fromFallback = () => fallback.find((f) => f.id === id) ?? null;
    fetchById(collection, id)
      .then((data) => active && setItem(data ?? fromFallback()))
      .catch(() => active && setItem(fromFallback()));
    return () => { active = false; };
  }, [collection, id, fallback]);

  if (item === undefined) return <p className="container section">Loading…</p>;

  if (item === null) {
    return (
      <section className="container section">
        <SEO title="Not available" noindex />
        <EmptyState title="Not available" text="This item could not be found or is not yet published." />
        <p style={{ marginTop: 16 }}><Link className="card-link" to={backTo}>← Back to {backLabel}</Link></p>
      </section>
    );
  }

  const date = formatDate(item.publishedAt);
  const deptTitle = item.departmentId && departments.find((d) => d.id === item.departmentId)?.title;
  const meta = [
    ...META_FIELDS.filter(([key]) => item[key]).map(([key, label]) => [label, item[key]]),
    ...(deptTitle ? [['Department', deptTitle]] : []),
  ];
  const paragraphs = splitParagraphs(item.body ?? item.summary);
  const departmentCourses = collection === 'departments'
    ? courses.filter((c) => c.departmentId === item.id)
    : null;

  return (
    <article className="container section" style={{ paddingTop: 32 }}>
      <SEO title={item.title} description={item.summary} path={`${backTo}/${item.id}`} />
      <Link className="card-link" to={backTo}>← Back to {backLabel}</Link>
      <Reveal>
        <header style={{ margin: '16px 0 22px' }}>
          {date && <span className="meta">{date}</span>}
          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)' }}>{item.title}</h1>
          {item.summary && item.body && <p className="lede">{item.summary}</p>}
        </header>
      </Reveal>

      {item.imageUrl && (
        <Reveal>
          <figure className="detail-figure">
            <img src={item.imageUrl} alt={item.imageAlt ?? ''} />
          </figure>
        </Reveal>
      )}

      <div className="split" style={{ alignItems: 'start' }}>
        <Reveal>
          <GlassCard className="detail-body">
            {paragraphs.length ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p>Details will be added soon.</p>}
            {item.note && <p className="muted-note">{item.note}</p>}

            {departmentCourses && (
              <>
                <h2 className="card-title">Courses in this department</h2>
                {departmentCourses.length ? (
                  <ul className="course-links">
                    {departmentCourses.map((p) => (
                      <li key={p.id}><Link to={`/programs/${p.id}`}>{p.title}</Link></li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted-note">No courses are listed for this department yet.</p>
                )}
              </>
            )}

            {item.semesters?.map((sem) => (
              <div key={sem.name} className="semester">
                <h3>{sem.name}</h3>
                <ul>
                  {sem.subjects.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </div>
            ))}
          </GlassCard>
        </Reveal>

        {(meta.length > 0 || item.syllabus) && (
          <Reveal delay={0.1}>
            <GlassCard>
              {meta.length > 0 && (
                <dl className="meta-list">
                  {meta.map(([label, value]) => (
                    <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
              )}
              {item.syllabus && (
                <div className="syllabus">
                  <h3>Syllabus</h3>
                  <ul>
                    {item.syllabus.map((s) => (
                      <li key={s.url}>
                        <a href={s.url} target="_blank" rel="noopener noreferrer">{s.label} (PDF)</a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </GlassCard>
          </Reveal>
        )}
      </div>
    </article>
  );
}
