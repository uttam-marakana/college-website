import { Link } from 'react-router-dom';
import { PageHero, GlassCard, SectionHeading, ToBeVerified } from '../components/common/UI';
import Reveal from '../components/motion/Reveal';
import usePageCopy from '../hooks/usePageCopy';
import useSavedDocument from '../hooks/useSavedDocument';
import { ADMISSIONS_DEFAULTS } from '../config/contentDefaults';

// Application steps, eligibility, dates, documents and fees come from the admin (Admissions page).
export default function Admissions() {
  const copy = usePageCopy('admissions');
  const a = useSavedDocument('admissions', 'main', ADMISSIONS_DEFAULTS);

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} title={copy.title} subtitle={copy.subtitle} />

      <section className="container section" style={{ paddingTop: 16 }}>
        <Reveal><SectionHeading eyebrow="How to apply" title="Application steps" /></Reveal>
        <div className="grid">
          {a.steps.map((s, i) => (
            <Reveal key={`${s.title}-${i}`} delay={i * 0.08}>
              <GlassCard>
                <span className="step-number">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow="Details" title="Eligibility, dates and documents" /></Reveal>
        <div className="grid three">
          <Reveal>
            <GlassCard>
              <h3>Eligibility</h3>
              <p>{a.eligibility || <ToBeVerified />}</p>
            </GlassCard>
          </Reveal>
          <Reveal delay={0.08}>
            <GlassCard>
              <h3>Important dates</h3>
              {a.dates.length ? (
                <ul className="check-list">
                  {a.dates.map((d, i) => <li key={`${d.label}-${i}`}><strong>{d.label}:</strong> {d.date}</li>)}
                </ul>
              ) : <ToBeVerified />}
            </GlassCard>
          </Reveal>
          <Reveal delay={0.16}>
            <GlassCard>
              <h3>Documents required</h3>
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
              <h3>Fees</h3>
              <p>{a.fees}</p>
            </GlassCard>
          </Reveal>
        )}
      </section>

      <section className="container section">
        <Reveal>
          <GlassCard className="cta">
            <h2>Have a question?</h2>
            <p>Our admissions team can help you choose a course and understand the process.</p>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <Link className="btn btn-primary" to="/contact">Send an enquiry</Link>
              <Link className="btn btn-ghost" to="/programs">Browse courses</Link>
            </div>
          </GlassCard>
        </Reveal>
      </section>
    </>
  );
}
