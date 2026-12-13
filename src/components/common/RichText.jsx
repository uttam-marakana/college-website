import { hasHtml, sanitizeRich } from "../../utils/richText";

// Shows long text from the admin: formatted HTML (cleaned first) or older plain text (paragraphs).
export default function RichText({ value, className = "rich-text" }) {
  if (!value) return null;
  if (hasHtml(value)) {
    return (
      <div
        className={className}
        dangerouslySetInnerHTML={{ __html: sanitizeRich(value) }}
      />
    );
  }
  return (
    <div className={className}>
      {String(value)
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i}>{p}</p>
        ))}
    </div>
  );
}
