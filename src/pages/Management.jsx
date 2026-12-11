import { PageHero, GlassCard, SectionHeading } from '../components/common/UI';
import Reveal from '../components/motion/Reveal';
import SEO from '../components/common/SEO';
import { useSettings, useText } from '../components/common/SettingsContext';

// The chairman's message is summarised here in our own words. Use the full text only with the chairman's approval.
export default function Management() {
  const settings = useSettings();
  const t = useText();
  const m = {
    chairman: settings.chairman,
    chairmanRole: settings.chairmanRole,
    qualifications: settings.qualifications,
    network: settings.network,
  };
  return (
    <>
      <SEO title="Management desk" path="/management" />
      <PageHero eyebrow={t('management.eyebrow')} title={t('management.title')} subtitle={t('management.subtitle')} />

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
              <h3>{t('management.message.title')}</h3>
              <p>{t('management.message.p1')}</p>
              <p>{t('management.message.p2')}</p>
              <p>{t('management.message.p3')}</p>
            </GlassCard>
          </Reveal>
        </div>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow="Network" title={t('management.network.title')} text={m.network} /></Reveal>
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
