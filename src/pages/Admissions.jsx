import { Link } from 'react-router-dom';
import { PageHero, GlassCard, SectionHeading, ToBeVerified } from '../components/common/UI';
import Reveal from '../components/motion/Reveal';
import { site } from '../config/site';

const steps = [
  { title: 'Explore', text: 'Review our programs and find the one that fits your goals.' },
  { title: 'Enquire', text: 'Send an enquiry and our office will guide you through the next steps.' },
  { title: 'Apply', text: 'Complete the application form and submit the required documents.' },
  { title: 'Confirm', text: 'Receive your admission decision and complete enrolment.' },
];

const details = [
  { title: 'Eligibility', key: 'eligibility' },
  { title: 'Important dates', key: 'dates' },
  { title: 'Documents required', key: 'documents' },
];

export default function Admissions() {
  return (
    <>
      <PageHero eyebrow="Admissions" title="Join Sarvodaya College" subtitle="A clear path from your first question to your first day on campus." />

      <section className="container section" style={{ paddingTop: 24 }}>
        <Reveal><SectionHeading eyebrow="How to apply" title="Four simple steps" /></Reveal>
        <div className="grid">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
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
          {details.map((d, i) => (
            <Reveal key={d.key} delay={i * 0.08}>
              <GlassCard>
                <h3>{d.title}</h3>
                <p>{site.admissions[d.key] ?? <ToBeVerified />}</p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal>
          <GlassCard className="cta">
            <h2>Have a question?</h2>
            <p>Our admissions team can help you choose a program and understand the process.</p>
            <div className="hero-actions" style={{ justifyContent: 'center' }}>
              <Link className="btn btn-primary" to="/contact">Send an enquiry</Link>
              <Link className="btn btn-ghost" to="/programs">Browse programs</Link>
            </div>
          </GlassCard>
        </Reveal>
      </section>
    </>
  );
}
