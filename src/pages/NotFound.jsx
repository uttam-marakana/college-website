import { Link } from 'react-router-dom';
import { GlassCard } from '../components/common/UI';
import SEO from '../components/common/SEO';
import Reveal from '../components/motion/Reveal';
import { useText } from '../components/common/SettingsContext';

export default function NotFound() {
  const t = useText();
  return (
    <section className="container section" style={{ paddingTop: 56 }}>
      <SEO title="Page not found" noindex />
      <Reveal>
        <GlassCard className="cta">
          <span className="eyebrow">{t('notFound.eyebrow')}</span>
          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.3rem)' }}>{t('notFound.title')}</h1>
          <p>{t('notFound.text')}</p>
          <div className="hero-actions" style={{ justifyContent: 'center' }}>
            <Link className="btn btn-primary" to="/">{t('notFound.home')}</Link>
            <Link className="btn btn-ghost" to="/programs">{t('notFound.courses')}</Link>
          </div>
        </GlassCard>
      </Reveal>
    </section>
  );
}
