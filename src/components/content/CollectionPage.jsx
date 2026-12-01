import { useEffect, useMemo, useState } from 'react';
import { fetchPublished } from '../../services/content';
import { mergeById } from '../../utils/merge';
import { EmptyState, PageHero } from '../common/UI';
import Pagination from '../common/Pagination';
import ContentCard from './ContentCard';
import Reveal from '../motion/Reveal';

const PAGE_SIZE = 9;
const NO_FALLBACK = [];

// Lists a Firestore collection. If nothing is published yet, shows `fallback` (verified static data) instead.
export default function CollectionPage({
  eyebrow, title, subtitle, collection, detailBase, emptyTitle, emptyText, fallback = NO_FALLBACK,
  mergeFallback = false,
}) {
  const [items, setItems] = useState(() => (fallback.length ? fallback : null));
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    fetchPublished(collection)
      .then((data) => active && setItems(mergeFallback ? mergeById(fallback, data) : data.length ? data : fallback))
      .catch(() => active && setItems(fallback));
    return () => { active = false; };
  }, [collection, fallback, mergeFallback]);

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
      <PageHero eyebrow={eyebrow} title={title} subtitle={subtitle} />
      <section className="container section" style={{ paddingTop: 24 }}>
        {items === null && <p>Loading…</p>}
        {items?.length === 0 && (
          <Reveal><EmptyState title={emptyTitle} text={emptyText} /></Reveal>
        )}
        {items?.length > 0 && (
          <>
            <div className="toolbar">
              <label className="sr-only" htmlFor="collection-search">Search {title}</label>
              <input
                id="collection-search"
                type="search"
                className="search"
                placeholder={`Search ${title.toLowerCase()}…`}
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
