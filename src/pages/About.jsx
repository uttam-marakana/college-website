import { PageHero, GlassCard, SectionHeading, ToBeVerified } from '../components/common/UI';
import Reveal from '../components/motion/Reveal';
import { site } from '../config/site';

const sections = [
  { key: 'history', title: 'Our history' },
  { key: 'mission', title: 'Mission' },
  { key: 'vision', title: 'Vision' },
];

export default function About() {
  return (
    <>
      <PageHero eyebrow="About" title={`About ${site.name}`} subtitle={site.tagline} />

      <section className="container section" style={{ paddingTop: 24 }}>
        <div className="split">
          <Reveal>
            <SectionHeading eyebrow="Overview" title={`${site.name}, ${site.city}`} />
            <p>{site.overview}</p>
            <p><strong>Affiliation:</strong> {site.affiliation}</p>
            <p><strong>Address:</strong> {site.address}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <GlassCard>
              <h3>Campus facilities</h3>
              <ul className="check-list">
                {site.facilities.map((f) => <li key={f}>{f}</li>)}
              </ul>
            </GlassCard>
          </Reveal>
        </div>
      </section>

      <section className="container section">
        <div className="grid three">
          {sections.map((s, i) => (
            <Reveal key={s.key} delay={i * 0.08}>
              <GlassCard>
                <h3>{s.title}</h3>
                <p>{site.about[s.key] ?? <ToBeVerified />}</p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow="Network" title="Sarvodaya campuses" text={site.management.network} /></Reveal>
        <div className="grid">
          {site.campuses.map((c, i) => (
            <Reveal key={c.name} delay={i * 0.08}>
              <GlassCard>
                <h3>{c.name}</h3>
                <p>{c.address}</p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
