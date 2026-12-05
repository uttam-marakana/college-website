import { Link } from 'react-router-dom';
import useCourses from '../hooks/useCourses';
import { groupByDegree } from '../utils/courses';
import { PageHero, GlassCard, SectionHeading, EmptyState } from '../components/common/UI';
import usePageCopy from '../hooks/usePageCopy';
import Reveal from '../components/motion/Reveal';

// Courses grouped by degree: Bachelor's first, then Master's.
export default function CourseList() {
  const groups = groupByDegree(useCourses());
  const copy = usePageCopy('courses');

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} title={copy.title} subtitle={copy.subtitle} />
      <section className="container section" style={{ paddingTop: 16 }}>
        {groups.length === 0 && (
          <Reveal><EmptyState title={copy.emptyTitle} text={copy.emptyText} /></Reveal>
        )}
        {groups.map((group) => (
          <div key={group.degree} className="degree-group">
            <Reveal><SectionHeading eyebrow="Degree" title={group.degree} /></Reveal>
            <div className="grid">
              {group.items.map((c, i) => (
                <Reveal key={c.id} delay={(i % 3) * 0.06}>
                  <GlassCard as={Link} to={`/programs/${c.id}`} className="link-card">
                    <span className="meta">{c.departmentName}</span>
                    <h3>{c.title}</h3>
                    <p>{c.summary}</p>
                    <span className="card-link">View course and semesters →</span>
                  </GlassCard>
                </Reveal>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
