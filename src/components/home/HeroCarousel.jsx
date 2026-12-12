import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

const INTERVAL_MS = 6000;
const MotionLink = motion(Link);

// Full-width slider. Auto-advances unless the user pauses it or prefers reduced motion (WCAG 2.2.2).
export default function HeroCarousel({ slides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const total = slides.length;
  const gesture = useRef({ x: 0, y: 0, active: false, moved: false });

  useEffect(() => {
    if (paused || reduce || total < 2) return undefined;
    const timer = setInterval(() => setIndex((v) => (v + 1) % total), INTERVAL_MS);
    return () => clearInterval(timer);
  }, [paused, reduce, total]);

  const go = (i) => {
    if (total > 1) setIndex((i + total) % total);
  };

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    gesture.current = { x: event.clientX, y: event.clientY, active: true, moved: false };
  };
  const onPointerMove = (event) => {
    if (!gesture.current.active) return;
    const dx = event.clientX - gesture.current.x;
    const dy = event.clientY - gesture.current.y;
    if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) gesture.current.moved = true;
  };
  const onPointerUp = (event) => {
    if (!gesture.current.active) return;
    const dx = event.clientX - gesture.current.x;
    const dy = event.clientY - gesture.current.y;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) {
      go(index + (dx < 0 ? 1 : -1));
      setPaused(false);
    }
    gesture.current.active = false;
  };
  const onPointerCancel = () => { gesture.current.active = false; };
  const onClickCapture = (event) => {
    if (gesture.current.moved) {
      event.preventDefault();
      event.stopPropagation();
      gesture.current.moved = false;
    }
  };

  return (
    <section
      className="hero-slider"
      aria-roledescription="carousel"
      aria-label="College highlights"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onClickCapture={onClickCapture}
    >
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
            <motion.img
              src={s.image}
              alt={s.alt}
              loading={i === 0 ? 'eager' : 'lazy'}
              fetchPriority={i === 0 ? 'high' : 'low'}
              animate={{ scale: active && !reduce ? 1.045 : 1 }}
              transition={{ duration: reduce ? 0.01 : active ? INTERVAL_MS / 1000 : 0.65, ease: 'linear' }}
            />
            <div className="slide-overlay" />
            <motion.div
              className="slide-content"
              initial={false}
              animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: reduce ? 0 : 12 }}
              transition={{ duration: reduce ? 0.01 : 0.58, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="eyebrow eyebrow-light">{s.eyebrow}</span>
              <Heading>{s.title}</Heading>
              <p>{s.text}</p>
              <motion.div className="hero-actions" initial={false} animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: reduce ? 0 : 8 }} transition={{ duration: reduce ? 0.01 : 0.4, delay: reduce ? 0 : 0.12 }}>
                <MotionLink className="btn btn-primary" to="/admissions" whileHover={reduce ? undefined : { y: -3, scale: 1.03 }} whileTap={reduce ? undefined : { scale: 0.98 }}>Apply now</MotionLink>
                <MotionLink className="btn btn-glass" to="/programs" whileHover={reduce ? undefined : { y: -3, scale: 1.03 }} whileTap={reduce ? undefined : { scale: 0.98 }}>Explore courses</MotionLink>
              </motion.div>
            </motion.div>
          </div>
        );
      })}

      <div className="slider-controls">
        <motion.button className="slider-btn" onClick={() => go(index - 1)} aria-label="Previous slide" whileHover={reduce ? undefined : { scale: 1.08 }} whileTap={reduce ? undefined : { scale: 0.92 }}>‹</motion.button>
        {slides.map((s, i) => (
          <motion.button
            key={i}
            className={`dot ${i === index ? 'active' : ''}`}
            onClick={() => go(i)}
            aria-label={`Show slide ${i + 1}`}
            aria-current={i === index}
            whileHover={reduce ? undefined : { scale: 1.12 }}
            whileTap={reduce ? undefined : { scale: 0.9 }}
          />
        ))}
        <motion.button className="slider-btn" onClick={() => go(index + 1)} aria-label="Next slide" whileHover={reduce ? undefined : { scale: 1.08 }} whileTap={reduce ? undefined : { scale: 0.92 }}>›</motion.button>
        <motion.button className="slider-btn" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slides' : 'Pause slides'} whileHover={reduce ? undefined : { scale: 1.08 }} whileTap={reduce ? undefined : { scale: 0.92 }}>
          {paused ? '▶' : '❚❚'}
        </motion.button>
      </div>
    </section>
  );
}
