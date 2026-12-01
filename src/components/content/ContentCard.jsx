import { Link } from 'react-router-dom';
import { GlassCard } from '../common/UI';

export function formatDate(value) {
  const d = value?.toDate?.();
  return d ? d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : null;
}

export default function ContentCard({ item, base }) {
  const date = formatDate(item.publishedAt);
  const content = (
    <>
      {item.imageUrl && (
        <img className="card-image" src={item.imageUrl} alt={item.imageAlt ?? ''} loading="lazy" />
      )}
      {date && <span className="meta">{date}</span>}
      <h3>{item.title}</h3>
      {item.summary && <p>{item.summary}</p>}
      {base && <span className="card-link">Read more →</span>}
    </>
  );

  return base ? (
    <GlassCard as={Link} to={`${base}/${item.id}`} className="card-link-wrap">{content}</GlassCard>
  ) : (
    <GlassCard>{content}</GlassCard>
  );
}
