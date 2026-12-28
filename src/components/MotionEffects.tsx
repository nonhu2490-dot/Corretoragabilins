import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useVelocity,
  useTransform,
} from 'motion/react';

const CINEMATIC_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Top hairline scroll progress bar with refined champagne-gold gradient synced to viewport scroll.
 */
export const ScrollProgressLine: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 190,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        background:
          'linear-gradient(90deg, var(--accent-primary) 0%, var(--accent-secondary) 100%)',
      }}
      className="fixed top-0 left-0 right-0 h-[2px] origin-left z-50 pointer-events-none"
    />
  );
};

interface BlurRevealTextProps {
  text: string;
  className?: string;
  delayOffset?: number;
  immediate?: boolean;
  as?: 'h1' | 'h2' | 'h3' | 'p';
}

/**
 * Motionsites-inspired kinetic word-by-word blur-to-sharp editorial text reveal.
 * Uses only compositor-safe properties (transform, opacity, filter) and honors prefers-reduced-motion.
 */
export const BlurRevealText: React.FC<BlurRevealTextProps> = ({
  text,
  className = '',
  delayOffset = 0,
  immediate = false,
  as = 'h2',
}) => {
  const words = text.trim().split(/\s+/);
  const Tag = as;

  return (
    <Tag className={`headline-balance ${className}`}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block mr-[0.26em] last:mr-0 align-baseline">
          <motion.span
            className="inline-block will-change-[transform,opacity,filter]"
            initial={{ opacity: 0, y: 18, filter: 'blur(9px)' }}
            {...(immediate
              ? { animate: { opacity: 1, y: 0, filter: 'blur(0px)' } }
              : {
                  whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
                  viewport: { once: true, amount: 0.25 },
                })}
            transition={{
              duration: 0.72,
              delay: delayOffset + Math.min(idx * 0.045, 0.55),
              ease: CINEMATIC_EASE,
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
};

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Subtle cursor-following magnetic pull wrapper for primary interactive CTAs.
 * Automatically disables on touch devices and prefers-reduced-motion.
 */
export const MagneticButton: React.FC<MagneticButtonProps> = ({
  children,
  className = '',
  strength = 0.22,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 240, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 240, damping: 18, mass: 0.4 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !window.matchMedia('(pointer: fine)').matches
    ) {
      return;
    }
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const offsetX = e.clientX - (rect.left + rect.width / 2);
    const offsetY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(offsetX * strength);
    rawY.set(offsetY * strength);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface ClipRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Architectural curtain reveal combining soft clip-path unmasking and subtle scale settle.
 */
export const ClipReveal: React.FC<ClipRevealProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 1.035,
        clipPath: 'inset(6% 0% 0% 0% round 10px)',
      }}
      whileInView={{
        opacity: 1,
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0% round 10px)',
      }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.85, delay, ease: CINEMATIC_EASE }}
      className={`will-change-[transform,opacity,clip-path] ${className}`}
    >
      {children}
    </motion.div>
  );
};

interface SpotlightSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  spotlightColor?: string;
}

/**
 * Pointer-tracking subtle architectural spotlight card/panel with specular border rim reaction.
 */
export const SpotlightSurface: React.FC<SpotlightSurfaceProps> = ({
  children,
  className = '',
  spotlightColor = 'rgba(154, 117, 66, 0.14)',
  ...rest
}) => {
  const divRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = divRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden ${className}`}
      {...rest}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(520px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 46%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity,
          boxShadow: 'inset 0 1px 0 rgba(215, 186, 131, 0.35)',
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

interface AnimatedCounterProps {
  value: number;
  formatter?: (val: number) => string;
  className?: string;
}

/**
 * Smoothly interpolates numeric readouts on slider/input updates.
 */
export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  formatter = (v) => Math.round(v).toLocaleString('pt-BR'),
  className = '',
}) => {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const start = prevRef.current;
    const end = value;
    if (start === end) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      prevRef.current = end;
      setDisplay(end);
      return;
    }

    const duration = 260;
    const t0 = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = start + (end - start) * eased;
      setDisplay(next);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        prevRef.current = end;
        setDisplay(end);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return <span className={`font-mono-num tabular-nums ${className}`}>{formatter(display)}</span>;
};

interface VelocityMarqueeProps {
  items: string[];
}

/**
 * Scroll-velocity-reactive horizontal architectural marquee highlighting core consultancy pillars.
 */
export const VelocityMarquee: React.FC<VelocityMarqueeProps> = ({ items }) => {
  const repeated = [...items, ...items, ...items];
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 320 });
  const skewX = useTransform(smoothVelocity, [-1200, 1200], [-3, 3]);
  const [paused, setPaused] = useState(false);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="border-y border-[var(--border-hairline)] bg-[var(--bg-surface)] w-full max-w-full overflow-hidden py-4 select-none"
    >
      <motion.div
        style={{ skewX }}
        className="flex items-center gap-10 whitespace-nowrap w-max"
        animate={paused ? undefined : { x: ['0%', '-33.333%'] }}
        transition={{
          repeat: Infinity,
          ease: 'linear',
          duration: 36,
        }}
      >
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-10">
            <span className="text-xs sm:text-sm font-medium tracking-[0.04em] text-[var(--text-secondary)]">
              {label}
            </span>
            <span aria-hidden="true" className="text-[var(--accent-secondary)] opacity-75">
              ·
            </span>
          </div>
        ))}
      </motion.div>
    </div>
  );
};
