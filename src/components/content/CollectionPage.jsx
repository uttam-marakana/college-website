import { useEffect, useMemo, useState } from 'react';
import { fetchPublished } from '../../services/content';
import { EmptyState, PageHero } from '../common/UI';
import Pagination from '../common/Pagination';
import ContentCard from './ContentCard';
import Reveal from '../motion/Reveal';
import usePageCopy from '../../hooks/usePageCopy';

const PAGE_SIZE = 9;
const NO_FALLBACK = [];

// Lists a Firestore collection. Title, intro and empty-state text come from Page text (pageKey).
// If nothing is published yet, shows `fallback` (verified built-in data) instead.
export default function CollectionPage({ pageKey, collection, detailBase, fallback = NO_FALLBACK }) {
  const copy = usePageCopy(pageKey);
  const [items, setItems] = useState(() => (fallback.length ? fallback : null));
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    fetchPublished(collection)
      .then((data) => active && setItems(data.length ? data : fallback))
      .catch(() => active && setItems(fallback));
    return () => { active = false; };
  }, [collection, fallback]);

  const filtered = useMemo(() => {
    if (!items) return [];
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => `${i.title} ${i.summary ?? ''}`.toLowerCase().includes(q));
  }, [items, query]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} title={copy.title} subtitle={copy.subtitle} />
      <section className="container section" style={{ paddingTop: 16 }}>
        {items === null && <p>Loading…</p>}
        {items?.length === 0 && (
          <Reveal><EmptyState title={copy.emptyTitle} text={copy.emptyText} /></Reveal>
        )}
        {items?.length > 0 && (
          <>
            <div className="toolbar">
              <label className="sr-only" htmlFor="collection-search">Search {copy.title}</label>
              <input
                id="collection-search"
                type="search"
                className="search"
                placeholder={`Search ${copy.title.toLowerCase()}…`}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setPage(1); }}
              />
            </div>
            {visible.length === 0 ? (
              <EmptyState title="No matches" text="Try a different search term." />
            ) : (
              <div className="grid">
                {visible.map((item, i) => (
                  <Reveal key={item.id} delay={(i % 3) * 0.06}>
                    <ContentCard item={item} base={detailBase} />
                  </Reveal>
                ))}
              </div>
            )}
            <Pagination page={current} pages={pages} onChange={setPage} />
          </>
        )}
      </section>
    </>
  );
}
