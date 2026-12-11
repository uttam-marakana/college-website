import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';

const INTERVAL_MS = 6000;

// Full-width slider. Auto-advances unless the user pauses it or prefers reduced motion (WCAG 2.2.2).
export default function HeroCarousel({ slides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const total = slides.length;

  useEffect(() => {
    if (paused || reduce || total < 2) return undefined;
    const timer = setInterval(() => setIndex((v) => (v + 1) % total), INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused, reduce, total]);

  const go = (i) => setIndex((i + total) % total);

  return (
    <section className="hero-slider" aria-roledescription="carousel" aria-label="College highlights">
      {slides.map((s, i) => {
        const active = i === index;
        const Heading = i === 0 ? 'h1' : 'h2';
        return (
          <div
            key={i}
            className={`slide ${active ? 'is-active' : ''}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${total}`}
            aria-hidden={!active}
            inert={!active}
          >
            <img src={s.image} alt={s.alt} loading={i === 0 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'low'} />
            <div className="slide-overlay" />
            <div className="slide-content">
              <span className="eyebrow eyebrow-light">{s.eyebrow}</span>
              <Heading>{s.title}</Heading>
              <p>{s.text}</p>
              <div className="hero-actions">
                <Link className="btn btn-primary" to="/admissions">Apply now</Link>
                <Link className="btn btn-glass" to="/programs">Explore courses</Link>
              </div>
            </div>
          </div>
        );
      })}

      <div className="slider-controls">
        <button className="slider-btn" onClick={() => go(index - 1)} aria-label="Previous slide">‹</button>
        {slides.map((s, i) => (
          <button
            key={i}
            className={`dot ${i === index ? 'active' : ''}`}
            onClick={() => go(i)}
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === index}
          />
        ))}
        <button className="slider-btn" onClick={() => go(index + 1)} aria-label="Next slide">›</button>
        <button className="slider-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slides' : 'Pause slides'}>
          {paused ? '▶' : '❚❚'}
        </button>
      </div>
    </section>
  );
}
