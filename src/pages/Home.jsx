import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Reveal from '../components/motion/Reveal';
import HeroCarousel from '../components/home/HeroCarousel';
import ContentCard from '../components/content/ContentCard';
import { GlassCard, SectionHeading, EmptyState } from '../components/common/UI';
import useDepartments from '../hooks/useDepartments';
import { useSettings, useText } from '../components/common/SettingsContext';
import useCourses from '../hooks/useCourses';
import useSlides from '../hooks/useSlides';
import { fetchPublished } from '../services/content';

const statsFor = (t, courseCount, departmentCount, affiliation) => [
  { label: t('home.stat.affiliation'), value: affiliation },
  { label: t('home.stat.departments'), value: String(departmentCount) },
  { label: t('home.stat.courses'), value: String(courseCount) },
  { label: t('home.stat.campus'), value: t('home.stat.campusValue') },
];

const helpCardsFor = (t, address) => [
  { title: t('home.help.courses.title'), text: t('home.help.courses.text'), to: '/programs' },
  { title: t('home.help.admissions.title'), text: t('home.help.admissions.text'), to: '/admissions' },
  { title: t('home.help.student.title'), text: t('home.help.student.text'), to: '/students' },
  { title: t('home.help.visit.title'), text: address, to: '/contact' },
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
  const t = useText();
  const slides = useSlides();
  const stats = statsFor(t, courses.length, departmentList.length, settings.affiliation);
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
            <SectionHeading eyebrow={t('home.who.eyebrow')} title={t('home.who.title')} />
            <p>{settings.overview}</p>
            <Link className="card-link" to="/about">{t('home.who.more')}</Link>
          </Reveal>
          <Reveal delay={0.1}>
            <GlassCard>
              <h3>{t('home.who.facilities')}</h3>
              <ul className="check-list">
                {settings.facilities.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </GlassCard>
          </Reveal>
        </div>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow={t('home.help.eyebrow')} title={t('home.help.title')} /></Reveal>
        <div className="grid">
          {helpCardsFor(t, settings.address).map((c, i) => (
            <Reveal key={c.title} delay={i * 0.08}>
              <GlassCard as={Link} to={c.to} className="link-card">
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <span className="card-link">{t('home.help.learn')}</span>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal>
          <figure className="quote-band">
            <blockquote>{t('home.quote')}</blockquote>
            <figcaption>
              {settings.chairman}, {settings.chairmanRole}
            </figcaption>
          </figure>
        </Reveal>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow={t('home.academics.eyebrow')} title={t('home.academics.title')} text={t('home.academics.text')} /></Reveal>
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
        <Reveal><SectionHeading eyebrow={t('home.notices.eyebrow')} title={t('home.notices.title')} /></Reveal>
        <Reveal><ContentStrip name="notices" base="/notices" emptyTitle={t('home.empty.notices.title')} emptyText={t('home.empty.notices.text')} /></Reveal>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow={t('home.notices.eyebrow')} title={t('home.news.title')} /></Reveal>
        <Reveal><ContentStrip name="news" base="/news" emptyTitle={t('home.empty.news.title')} emptyText={t('home.empty.news.text')} /></Reveal>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow={t('home.events.eyebrow')} title={t('home.events.title')} /></Reveal>
        <Reveal><ContentStrip name="events" base="/events" emptyTitle={t('home.empty.events.title')} emptyText={t('home.empty.events.text')} /></Reveal>
      </section>

      <section className="container section">
        <Reveal>
          <div className="glass cta-banner">
            <div>
              <span className="eyebrow">{t('home.cta.eyebrow')}</span>
              <h2>{t('home.cta.title')}</h2>
              <p>{t('home.cta.text')}</p>
            </div>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/admissions">{t('home.cta.apply')}</Link>
              <Link className="btn btn-ghost" to="/contact">{t('home.cta.contact')}</Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
