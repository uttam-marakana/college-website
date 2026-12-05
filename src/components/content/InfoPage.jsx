import { useEffect, useState } from 'react';
import { fetchPublished } from '../../services/content';
import { PageHero, GlassCard, SectionHeading, EmptyState, ToBeVerified } from '../common/UI';
import Reveal from '../motion/Reveal';
import usePageCopy from '../../hooks/usePageCopy';

// Page text from Page text (pageKey), section text, and published documents for one category.
export default function InfoPage({ pageKey, sections, docCategory }) {
  const copy = usePageCopy(pageKey);
  const [docs, setDocs] = useState(null);

  useEffect(() => {
    let active = true;
    fetchPublished('documents', 100)
      .then((all) => active && setDocs(all.filter((d) => d.category === docCategory)))
      .catch(() => active && setDocs([]));
    return () => { active = false; };
  }, [docCategory]);

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} title={copy.title} subtitle={copy.subtitle} />
      <section className="container section" style={{ paddingTop: 16 }}>
        <div className="grid">
          {sections.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.06}>
              <GlassCard>
                <h3>{s.title}</h3>
                <p>{s.text ?? <ToBeVerified />}</p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section">
        <Reveal><SectionHeading eyebrow="Documents" title="Downloads and reports" /></Reveal>
        {docs === null && <p>Loading…</p>}
        {docs?.length === 0 && (
          <Reveal><EmptyState title="No documents yet" text="Documents are published here by the college office once they are approved." /></Reveal>
        )}
        {docs?.length > 0 && (
          <div className="doc-list">
            {docs.map((d) => (
              <Reveal key={d.id}>
                <GlassCard className="doc-item">
                  <div>
                    <h3>{d.title}</h3>
                    {d.summary && <p>{d.summary}</p>}
                  </div>
                  {d.fileUrl && (
                    <a className="btn btn-ghost" href={d.fileUrl} target="_blank" rel="noopener noreferrer">Open</a>
                  )}
                </GlassCard>
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
