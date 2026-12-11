import { PageHero, GlassCard } from '../components/common/UI';
import SEO from '../components/common/SEO';

// Renders a policy document (privacy policy or terms of use). Shows the draft notice until the college approves it.
export default function LegalPage({ document, path }) {
  return (
    <>
      <SEO title={document.title} description={document.sections[0].text.slice(0, 150)} path={path} />
      <PageHero eyebrow="Legal" title={document.title} subtitle={`Last updated: ${document.updated}`} />
      <section className="container section" style={{ paddingTop: 16 }}>
        <p className="signin-notice" role="note">{document.draftNotice}</p>
        <GlassCard className="legal">
          {document.sections.map((s) => (
            <section key={s.heading} className="legal-section">
              <h2 className="card-title">{s.heading}</h2>
              <p>{s.text}</p>
            </section>
          ))}
        </GlassCard>
      </section>
    </>
  );
}
