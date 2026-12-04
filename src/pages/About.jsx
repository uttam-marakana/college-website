import { PageHero, GlassCard, SectionHeading, ToBeVerified } from '../components/common/UI';
import Reveal from '../components/motion/Reveal';
import { useSettings } from '../components/common/SettingsContext';

const sections = [
  { key: 'history', title: 'Our history' },
  { key: 'mission', title: 'Mission' },
  { key: 'vision', title: 'Vision' },
];

export default function About() {
  const settings = useSettings();
  return (
    <>
      <PageHero eyebrow="About" title={`About ${settings.name}`} subtitle={settings.tagline} />

      <section className="container section" style={{ paddingTop: 16 }}>
        <div className="split">
          <Reveal>
            <SectionHeading eyebrow="Overview" title={`${settings.name}, ${settings.city}`} />
            <p>{settings.overview}</p>
            <p><strong>Affiliation:</strong> {settings.affiliation}</p>
            <p><strong>Address:</strong> {settings.address}</p>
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
        <div className="grid three">
          {sections.map((s, i) => (
            <Reveal key={s.key} delay={i * 0.08}>
              <GlassCard>
                <h3>{s.title}</h3>
                <p>{settings[s.key] ?? <ToBeVerified />}</p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow="Network" title="Sarvodaya campuses" text={settings.network} /></Reveal>
        <div className="grid">
          {settings.campuses.map((c, i) => (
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
