import { PageHero, GlassCard, SectionHeading, ToBeVerified } from '../components/common/UI';
import Reveal from '../components/motion/Reveal';
import { useSettings, useText } from '../components/common/SettingsContext';
import RichText from '../components/common/RichText';

const sections = [
  { key: 'history', titleKey: 'about.history' },
  { key: 'mission', titleKey: 'about.mission' },
  { key: 'vision', titleKey: 'about.vision' },
];

export default function About() {
  const settings = useSettings();
  const t = useText();
  return (
    <>
      <PageHero eyebrow={t('about.eyebrow')} title={`About ${settings.name}`} subtitle={settings.tagline} />

      <section className="container section" style={{ paddingTop: 16 }}>
        <div className="split">
          <Reveal>
            <SectionHeading eyebrow={t('about.overview')} title={`${settings.name}, ${settings.city}`} />
            <RichText value={settings.overview} />
            <p><strong>Affiliation:</strong> {settings.affiliation}</p>
            <p><strong>Address:</strong> {settings.address}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <GlassCard>
              <h3>{t('about.facilities')}</h3>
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
                <h3>{t(s.titleKey)}</h3>
                {settings[s.key] ? <RichText value={settings[s.key]} /> : <p><ToBeVerified /></p>}
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow={t('about.network.eyebrow')} title={t('about.network.title')} text={settings.network} /></Reveal>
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
