import RichText from '../components/common/RichText';
import { useText } from '../components/common/SettingsContext';
import { Link } from 'react-router-dom';
import { PageHero, GlassCard, SectionHeading, ToBeVerified } from '../components/common/UI';
import Reveal from '../components/motion/Reveal';
import usePageCopy from '../hooks/usePageCopy';
import useSavedDocument from '../hooks/useSavedDocument';
import { ADMISSIONS_DEFAULTS } from '../config/contentDefaults';

// Application steps, eligibility, dates, documents and fees come from the admin (Admissions page).
export default function Admissions() {
  const t = useText();
  const copy = usePageCopy('admissions');
  const a = useSavedDocument('admissions', 'main', ADMISSIONS_DEFAULTS);

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} title={copy.title} subtitle={copy.subtitle} />

      <section className="container section" style={{ paddingTop: 16 }}>
        <Reveal><SectionHeading eyebrow={t('admissions.steps.eyebrow')} title={t('admissions.steps.title')} /></Reveal>
        <div className="grid">
          {a.steps.map((s, i) => (
            <Reveal key={`${s.title}-${i}`} delay={i * 0.08}>
              <GlassCard>
                <span className="step-number">{i + 1}</span>
                <h3>{s.title}</h3>
                <RichText value={s.text} />
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow={t('admissions.details.eyebrow')} title={t('admissions.details.title')} /></Reveal>
        <div className="grid three">
          <Reveal>
            <GlassCard>
              <h3>{t('admissions.eligibility')}</h3>
              {a.eligibility ? <RichText value={a.eligibility} /> : <p><ToBeVerified /></p>}
            </GlassCard>
          </Reveal>
          <Reveal delay={0.08}>
            <GlassCard>
              <h3>{t('admissions.dates')}</h3>
              {a.dates.length ? (
                <ul className="check-list">
                  {a.dates.map((d, i) => <li key={`${d.label}-${i}`}><strong>{d.label}:</strong> {d.date}</li>)}
                </ul>
              ) : <ToBeVerified />}
            </GlassCard>
          </Reveal>
          <Reveal delay={0.16}>
            <GlassCard>
              <h3>{t('admissions.documents')}</h3>
              {a.documents.length ? (
                <ul className="check-list">
                  {a.documents.map((d) => <li key={d}>{d}</li>)}
                </ul>
              ) : <ToBeVerified />}
            </GlassCard>
          </Reveal>
        </div>
        {a.fees && (
          <Reveal>
            <GlassCard style={{ marginTop: 16 }}>
              <h3>{t('admissions.fees')}</h3>
              <RichText value={a.fees} />
            </GlassCard>
          </Reveal>
        )}
      </section>

      <section className="container section">
        <Reveal>
          <GlassCard className="cta">
            <h2>{t('admissions.question.title')}</h2>
            <p>{t('admissions.question.text')}</p>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <Link className="btn btn-primary" to="/contact">{t('admissions.question.contact')}</Link>
              <Link className="btn btn-ghost" to="/programs">{t('admissions.question.courses')}</Link>
            </div>
          </GlassCard>
        </Reveal>
      </section>
    </>
  );
}
