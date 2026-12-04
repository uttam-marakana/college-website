import { PageHero, GlassCard, SectionHeading } from '../components/common/UI';
import Reveal from '../components/motion/Reveal';
import SEO from '../components/common/SEO';
import { useSettings } from '../components/common/SettingsContext';

// The chairman's message is summarised here in our own words. Use the full text only with the chairman's approval.
export default function Management() {
  const settings = useSettings();
  const m = {
    chairman: settings.chairman,
    chairmanRole: settings.chairmanRole,
    qualifications: settings.qualifications,
    network: settings.network,
  };
  return (
    <>
      <SEO title="Management desk" path="/management" />
      <PageHero eyebrow="Management" title="Management desk" subtitle="A message from the chairman and the Sarvodaya Educational Network." />

      <section className="container section" style={{ paddingTop: 16 }}>
        <div className="split">
          <Reveal>
            <GlassCard>
              <span className="eyebrow">{m.chairmanRole}</span>
              <h2 style={{ fontSize: '1.3rem' }}>{m.chairman}</h2>
              <p>{m.qualifications}</p>
            </GlassCard>
          </Reveal>
          <Reveal delay={0.1}>
            <GlassCard>
              <h3>Message from the chairman</h3>
              <p>
                The chairman began his working life as a teacher and always wanted to build a quality
                educational institution. Raised in a rural village, he worked hard to continue his studies,
                earning postgraduate qualifications in mathematics and education.
              </p>
              <p>
                That dream grew into the Sarvodaya Educational Network, which serves students from kindergarten
                to postgraduate level. Its guiding values are promptness, transparency, self-discipline and a
                love of learning.
              </p>
              <p>
                He credits his family for their support, and believes children shape the nation's future. The
                network focuses on building determination, physical strength and self-confidence alongside
                academic learning.
              </p>
            </GlassCard>
          </Reveal>
        </div>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow="Network" title="Sarvodaya campuses in Rājkot" text={m.network} /></Reveal>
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
