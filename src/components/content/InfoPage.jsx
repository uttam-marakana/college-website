import RichText from '../common/RichText';
import { useEffect, useState } from 'react';
import { fetchPublished } from '../../services/content';
import { PageHero, GlassCard, SectionHeading, EmptyState, ToBeVerified } from '../common/UI';
import Reveal from '../motion/Reveal';
import usePageCopy from '../../hooks/usePageCopy';
import { useText } from '../common/SettingsContext';
import useSavedDocument from '../../hooks/useSavedDocument';
import { PAGE_SECTIONS, CONTACT_DEFAULTS, CONTACT_FIELD } from '../../config/contentDefaults';

// A service or compliance page. Title and intro come from Page text, section headings and texts from
// Page sections, contacts from Compliance and student contacts, and documents from the documents list.
export default function InfoPage({ pageKey, docCategory }) {
  const t = useText();
  const copy = usePageCopy(pageKey);
  const { sections } = useSavedDocument('pageSections', pageKey, { sections: PAGE_SECTIONS[pageKey] ?? [] });
  const contacts = useSavedDocument('contacts', 'main', CONTACT_DEFAULTS);
  const people = CONTACT_FIELD[pageKey] ? (contacts[CONTACT_FIELD[pageKey]] ?? []) : null;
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
            <Reveal key={`${s.title}-${i}`} delay={i * 0.06}>
              <GlassCard>
                <h2 className="card-title">{s.title}</h2>
                {s.text ? <RichText value={s.text} /> : <p><ToBeVerified /></p>}
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </section>

      {people && (
        <section className="container section">
          <Reveal><SectionHeading eyebrow={t('service.contacts.eyebrow')} title={t('service.contacts.title')} /></Reveal>
          {pageKey === 'anti-ragging' && contacts.antiRaggingHelpline && (
            <Reveal><p className="helpline"><strong>Helpline:</strong> {contacts.antiRaggingHelpline}</p></Reveal>
          )}
          {people.length === 0 ? (
            <Reveal><EmptyState title={t('service.contacts.none.title')} text={t('service.contacts.none.text')} /></Reveal>
          ) : (
            <div className="grid">
              {people.map((p, i) => (
                <Reveal key={`${p.name}-${i}`} delay={(i % 3) * 0.06}>
                  <GlassCard>
                    <h3>{p.name}</h3>
                    {p.role && <p className="meta">{p.role}</p>}
                    {p.phone && <p>Phone: <a href={`tel:${p.phone.replace(/[^0-9+]/g, '')}`}>{p.phone}</a></p>}
                    {p.email && <p>Email: <a href={`mailto:${p.email}`}>{p.email}</a></p>}
                  </GlassCard>
                </Reveal>
              ))}
            </div>
          )}
        </section>
      )}

      <section className="container section">
        <Reveal><SectionHeading eyebrow={t('service.documents.eyebrow')} title={t('service.documents.title')} /></Reveal>
        {docs === null && <p>Loading…</p>}
        {docs?.length === 0 && (
          <Reveal><EmptyState title={t('service.documents.none.title')} text={t('service.documents.none.text')} /></Reveal>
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
                    <a className="btn btn-ghost" href={d.fileUrl} target="_blank" rel="noopener noreferrer">{t('service.open')}</a>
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
