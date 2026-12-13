export function GlassCard({
  children,
  className = "",
  as: Tag = "div",
  ...rest
}) {
  return (
    <Tag className={`glass glass-card ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

export function SectionHeading({ eyebrow, title, text, align = "left" }) {
  return (
    <div style={{ textAlign: align, marginBottom: 26 }}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {text && (
        <p
          className="lede"
          style={{ marginInline: align === "center" ? "auto" : undefined }}
        >
          {text}
        </p>
      )}
    </div>
  );
}

export function PageHero({ eyebrow, title, subtitle }) {
  return (
    <header className="page-banner">
      <div className="container">
        {eyebrow && <span className="eyebrow eyebrow-light">{eyebrow}</span>}
        <h1>{title}</h1>
        {subtitle && <p className="lede lede-light">{subtitle}</p>}
      </div>
    </header>
  );
}

export function EmptyState({ title, text }) {
  return (
    <GlassCard className="empty">
      <strong>{title}</strong>
      <p style={{ margin: 0 }}>{text}</p>
    </GlassCard>
  );
}

export function ToBeVerified() {
  return <span className="muted-value">To be verified</span>;
}
