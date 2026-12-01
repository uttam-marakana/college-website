import { Link } from 'react-router-dom';
import { GlassCard } from '../components/common/UI';
import SEO from '../components/common/SEO';
import Reveal from '../components/motion/Reveal';

export default function NotFound() {
  return (
    <section className="container section" style={{ paddingTop: 80 }}>
      <SEO title="Page not found" noindex />
      <Reveal>
        <GlassCard className="cta">
          <span className="eyebrow">Error 404</span>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>Page not found</h1>
          <p>The page you are looking for does not exist or has moved.</p>
          <div className="hero-actions" style={{ justifyContent: 'center' }}>
            <Link className="btn btn-primary" to="/">Back to home</Link>
            <Link className="btn btn-ghost" to="/programs">Browse programs</Link>
          </div>
        </GlassCard>
      </Reveal>
    </section>
  );
}
