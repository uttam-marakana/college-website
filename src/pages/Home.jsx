import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/motion/Reveal';
import HeroCarousel from '../components/home/HeroCarousel';
import ContentCard from '../components/content/ContentCard';
import { GlassCard, SectionHeading, EmptyState } from '../components/common/UI';
import useDepartments from '../hooks/useDepartments';
import { useSettings } from '../components/common/SettingsContext';
import useCourses from '../hooks/useCourses';
import useSlides from '../hooks/useSlides';
import { fetchPublished } from '../services/content';

const statsFor = (courseCount, departmentCount, affiliation) => [
  { label: 'Affiliation', value: affiliation },
  { label: 'Departments', value: String(departmentCount) },
  { label: 'Courses', value: String(courseCount) },
  { label: 'Campus', value: 'Free Wi-Fi' },
];

const helpCardsFor = (address) => [
  { title: 'Explore courses', text: 'Browse programs in IT and Science, with syllabus details where published.', to: '/programs' },
  { title: 'Admissions', text: 'Learn how to apply and send us your questions.', to: '/admissions' },
  { title: 'Student Corner', text: 'Support services, clubs and how to raise a concern.', to: '/students' },
  { title: 'Visit us', text: address, to: '/contact' },
];

function useCollection(name) {
  const [items, setItems] = useState(null);
  useEffect(() => {
    let active = true;
    fetchPublished(name, 3)
      .then((data) => active && setItems(data))
      .catch(() => active && setItems([]));
    return () => { active = false; };
  }, [name]);
  return items;
}

function ContentStrip({ name, base, emptyTitle, emptyText }) {
  const items = useCollection(name);
  if (items === null) return <p>Loading…</p>;
  if (!items.length) return <EmptyState title={emptyTitle} text={emptyText} />;
  return (
    <div className="grid">
      {items.map((item) => <ContentCard key={item.id} item={item} base={base} />)}
    </div>
  );
}

export default function Home() {
  const courses = useCourses();
  const departmentList = useDepartments();
  const settings = useSettings();
  const slides = useSlides();
  const stats = statsFor(courses.length, departmentList.length, settings.affiliation);
  return (
    <>
      <HeroCarousel slides={slides} />

      <section className="container stat-section">
        <Reveal>
          <div className="glass stat-band">
            {stats.map((s) => (
              <div key={s.label} className="stat">
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="container section">
        <div className="split">
          <Reveal>
            <SectionHeading eyebrow="Who we are" title="A campus built for learning" />
            <p>{settings.overview}</p>
            <Link className="card-link" to="/about">Read more about the college →</Link>
          </Reveal>
          <Reveal delay={0.1}>
            <GlassCard>
              <h3>Campus facilities</h3>
              <ul className="check-list">
                {settings.facilities.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </GlassCard>
          </Reveal>
        </div>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow="How we can help" title="Find what you need" /></Reveal>
        <div className="grid">
          {helpCardsFor(settings.address).map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <GlassCard as={Link} to={c.to} className="link-card">
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <span className="card-link">Learn more →</span>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal>
          <figure className="quote-band">
            <blockquote>“A child is said to be the future of the nation.”</blockquote>
            <figcaption>
              {settings.chairman}, {settings.chairmanRole}
            </figcaption>
          </figure>
        </Reveal>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow="Academics" title="Departments and courses" text="Our two departments offer programs across IT and Science." /></Reveal>
        <div className="grid">
          {departmentList.map((d, i) => (
            <Reveal key={d.id} delay={i * 0.08}>
              <GlassCard>
                <h3>{d.title}</h3>
                <p>{d.summary}</p>
                <ul className="course-links">
                  {courses.filter((c) => c.departmentId === d.id).map((p) => (
                    <li key={p.id}><Link to={`/programs/${p.id}`}>{p.title}</Link></li>
                  ))}
                </ul>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow="Updates" title="Notices" /></Reveal>
        <Reveal><ContentStrip name="notices" base="/notices" emptyTitle="No notices yet" emptyText="Official notices will appear here once published." /></Reveal>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow="Updates" title="News" /></Reveal>
        <Reveal><ContentStrip name="news" base="/news" emptyTitle="No news yet" emptyText="College news will appear here once published." /></Reveal>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow="Campus life" title="Events" /></Reveal>
        <Reveal><ContentStrip name="events" base="/events" emptyTitle="No upcoming events" emptyText="Check back soon for campus events and activities." /></Reveal>
      </section>

      <section className="container section">
        <Reveal>
          <div className="glass cta-banner">
            <div>
              <span className="eyebrow">Admissions</span>
              <h2>Begin your journey at Sarvodaya College</h2>
              <p>Contact the college office for admission information and guidance on choosing a course.</p>
            </div>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/admissions">Apply now</Link>
              <Link className="btn btn-ghost" to="/contact">Contact us</Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
