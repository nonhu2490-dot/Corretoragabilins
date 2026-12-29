import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

interface CinematicIntroProps {
  onComplete: () => void;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  isSpark: boolean;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const { tenantConfig } = useAppContext();
  const isRemax = tenantConfig.themePreset === 'remax_prospera';
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stylusDotRef = useRef<SVGCircleElement | null>(null);
  const mainRoofPathRef = useRef<SVGPathElement | null>(null);
  const titleWrapRef = useRef<HTMLDivElement | null>(null);
  const writingBeamRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const sparkStateRef = useRef<{ active: boolean; normX: number; normY: number }>({
    active: false,
    normX: 0.5,
    normY: 0.42,
  });
  const [isExiting, setIsExiting] = useState(false);

  const [{ mainSiteTitle, subSiteTitle }] = useState(() => {
    const rawCommercial = (
      tenantConfig.commercialName || 'Gabriela Lins · RE/MAX Prospera'
    ).trim();
    const [firstPart, secondPart] = rawCommercial.split('·').map((s) => s.trim());
    const main = firstPart || tenantConfig.brokerName || 'Gabriela Lins';
    const sub =
      tenantConfig.instagramHandle ||
      secondPart ||
      'RE/MAX Prospera · Brasília/DF';
    return { mainSiteTitle: main, subSiteTitle: sub };
  });

  const titleWords = useMemo(() => mainSiteTitle.split(/\s+/).filter(Boolean), [mainSiteTitle]);
  const totalCharCount = useMemo(
    () => titleWords.reduce((sum, w) => sum + Array.from(w).length, 0),
    [titleWords],
  );

  const finishIntro = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };

  const handleSkip = () => {
    if (isExiting || completedRef.current) return;
    setIsExiting(true);
    timelineRef.current?.kill();
    if (rootRef.current) {
      gsap.to(rootRef.current, {
        opacity: 0,
        duration: 0.35,
        ease: 'power2.out',
        onComplete: finishIntro,
      });
    } else {
      finishIntro();
    }
  };

  // Keyboard Escape skip support
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Volumetric atmospheric lighting + golden dust motes canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const ambientCount = Math.min(72, Math.max(36, Math.floor(width / 22)));
    const particles: DustParticle[] = Array.from({ length: ambientCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.35) * 0.28,
      vy: -0.15 - Math.random() * 0.32,
      radius: 0.7 + Math.random() * 1.9,
      alpha: 0.12 + Math.random() * 0.42,
      life: Math.random() * 200,
      maxLife: 240 + Math.random() * 240,
      isSpark: false,
    }));

    const renderFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Subtle volumetric golden-hour horizon mist
      const horizonY = height * 0.52;
      const bloom = ctx.createRadialGradient(
        width * 0.5,
        horizonY,
        10,
        width * 0.5,
        horizonY,
        Math.max(width, height) * 0.56,
      );
      bloom.addColorStop(
        0,
        isRemax ? 'rgba(0, 68, 255, 0.22)' : 'rgba(229, 186, 108, 0.14)',
      );
      bloom.addColorStop(
        0.38,
        isRemax ? 'rgba(220, 28, 46, 0.10)' : 'rgba(164, 114, 52, 0.06)',
      );
      bloom.addColorStop(1, isRemax ? 'rgba(2, 18, 46, 0)' : 'rgba(7, 8, 11, 0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, width, height);

      // Subtle diagonal architectural light shafts
      ctx.save();
      const beamAlpha = 0.028 + Math.sin(time * 0.0012) * 0.008;
      const beamGrad = ctx.createLinearGradient(width * 0.15, 0, width * 0.72, height * 0.85);
      beamGrad.addColorStop(0, `rgba(255, 232, 185, ${beamAlpha})`);
      beamGrad.addColorStop(0.6, `rgba(229, 186, 108, ${beamAlpha * 0.45})`);
      beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(width * 0.12, 0);
      ctx.lineTo(width * 0.44, 0);
      ctx.lineTo(width * 0.86, height);
      ctx.lineTo(width * 0.48, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Emit fine golden sparks at active architectural pen / writing beam
      if (sparkStateRef.current.active && particles.length < 150) {
        const sx = sparkStateRef.current.normX * width;
        const sy = sparkStateRef.current.normY * height;
        for (let i = 0; i < 2; i++) {
          particles.push({
            x: sx + (Math.random() - 0.5) * 14,
            y: sy + (Math.random() - 0.5) * 10,
            vx: (Math.random() - 0.5) * 0.9,
            vy: -0.35 - Math.random() * 0.85,
            radius: 0.6 + Math.random() * 1.35,
            alpha: 0.65 + Math.random() * 0.35,
            life: 0,
            maxLife: 38 + Math.random() * 28,
            isSpark: true,
          });
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life += 1;

        if (p.isSpark) {
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          const t = 1 - p.life / p.maxLife;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * t, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 224, 152, ${p.alpha * t})`;
          ctx.fill();
        } else {
          if (p.y < -12) p.y = height + 12;
          if (p.x < -12) p.x = width + 12;
          if (p.x > width + 12) p.x = -12;

          const twinkle = 0.6 + 0.4 * Math.sin(time * 0.002 + p.life * 0.05);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(248, 224, 175, ${p.alpha * twinkle})`;
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isRemax]);

  // Master 6.0-second GSAP cinematic choreography
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      finishIntro();
      return;
    }

    const ctx = gsap.context(() => {
      // Prepare SVG stroke paths for authentic architectural drafting
      const strokePaths = gsap.utils.toArray<SVGGeometryElement>('.arch-draw');
      strokePaths.forEach((path) => {
        const length = path.getTotalLength ? path.getTotalLength() : 400;
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
          opacity: 1,
        });
      });

      const louverPaths = gsap.utils.toArray<SVGGeometryElement>('.arch-louver');
      louverPaths.forEach((path) => {
        const length = path.getTotalLength ? path.getTotalLength() : 120;
        gsap.set(path, {
          strokeDasharray: length,
          strokeDashoffset: length,
          opacity: 0.9,
        });
      });

      gsap.set('.arch-fill', { opacity: 0 });
      gsap.set('.arch-window-glow', { opacity: 0 });
      gsap.set('.arch-shadow-base', { opacity: 0, scaleX: 0.85, transformOrigin: 'center center' });
      gsap.set('.glass-glint', { x: -340, opacity: 0 });
      gsap.set('.intro-char', { opacity: 0, y: 12, scale: 0.94, filter: 'blur(7px)' });
      gsap.set('.intro-divider', { scaleX: 0, opacity: 0, transformOrigin: 'center center' });
      gsap.set('.intro-subtitle', { opacity: 0, y: 10, filter: 'blur(4px)' });
      gsap.set('.intro-anagram-sheen', { xPercent: -130, opacity: 0 });
      if (writingBeamRef.current) {
        gsap.set(writingBeamRef.current, { opacity: 0, left: '0%' });
      }
      if (stylusDotRef.current) {
        gsap.set(stylusDotRef.current, { opacity: 0 });
      }

      const tl = gsap.timeline({
        onComplete: finishIntro,
      });
      timelineRef.current = tl;

      // 0.00s - 0.55s: Atmospheric opening fade-in
      tl.fromTo(
        '.intro-atmosphere',
        { opacity: 0 },
        { opacity: 1, duration: 0.55, ease: 'power2.out' },
        0,
      );

      // 0.35s - 2.35s: Architectural drafting of the residence (free in space, no frame)
      tl.to(
        '.arch-horizon',
        { strokeDashoffset: 0, duration: 1.0, ease: 'power2.inOut' },
        0.35,
      );

      // Primary roofline with live glowing golden drafting stylus
      const roofPath = mainRoofPathRef.current;
      const stylus = stylusDotRef.current;
      if (roofPath && stylus) {
        const roofLen = roofPath.getTotalLength();
        const progressProxy = { t: 0 };
        tl.to(stylus, { opacity: 1, duration: 0.15 }, 0.45);
        tl.to(
          progressProxy,
          {
            t: 1,
            duration: 1.45,
            ease: 'power2.inOut',
            onUpdate: () => {
              const pt = roofPath.getPointAtLength(progressProxy.t * roofLen);
              stylus.setAttribute('cx', pt.x.toFixed(1));
              stylus.setAttribute('cy', pt.y.toFixed(1));
              const svgRect = roofPath.ownerSVGElement?.getBoundingClientRect();
              if (svgRect) {
                sparkStateRef.current = {
                  active: progressProxy.t > 0.03 && progressProxy.t < 0.97,
                  normX: (svgRect.left + (pt.x / 920) * svgRect.width) / window.innerWidth,
                  normY: (svgRect.top + (pt.y / 340) * svgRect.height) / window.innerHeight,
                };
              }
            },
            onComplete: () => {
              sparkStateRef.current.active = false;
            },
          },
          0.45,
        );
        tl.to(stylus, { opacity: 0, duration: 0.25 }, 1.85);
      }

      tl.to(
        '.arch-structure',
        {
          strokeDashoffset: 0,
          duration: 1.25,
          stagger: 0.08,
          ease: 'power2.inOut',
        },
        0.45,
      );

      tl.to(
        '.arch-detail',
        {
          strokeDashoffset: 0,
          duration: 0.9,
          stagger: 0.05,
          ease: 'power2.out',
        },
        1.15,
      );

      tl.to(
        '.arch-louver',
        {
          strokeDashoffset: 0,
          duration: 0.55,
          stagger: 0.035,
          ease: 'power1.out',
        },
        1.55,
      );

      // 1.50s - 3.05s: Realistic architectural materialization — interior warm lights, glass reflections & ground shadow
      tl.to(
        '.arch-shadow-base',
        { opacity: 1, scaleX: 1, duration: 1.1, ease: 'power2.out' },
        1.45,
      );

      tl.to(
        '.arch-fill',
        { opacity: 1, duration: 1.1, stagger: 0.08, ease: 'power2.out' },
        1.55,
      );

      tl.to(
        '.arch-window-glow',
        { opacity: 1, duration: 1.25, stagger: 0.12, ease: 'power2.inOut' },
        1.75,
      );

      // Realistic specular glass reflection sweep across the windows
      tl.to(
        '.glass-glint',
        {
          x: 680,
          opacity: 0.65,
          duration: 1.3,
          ease: 'power2.inOut',
        },
        2.05,
      );

      // 2.35s - 4.10s: Writing the large site name freely across open cinema space
      const charCount = Math.max(totalCharCount, 1);
      const charStagger = Math.min(0.068, 1.15 / charCount);
      const writeSpan = charStagger * charCount + 0.35;

      tl.to(
        '.intro-char',
        {
          opacity: 1,
          y: 0,
          scale: 1,
          filter: 'blur(0px)',
          duration: 0.45,
          stagger: charStagger,
          ease: 'power3.out',
        },
        2.35,
      );

      if (writingBeamRef.current && titleWrapRef.current) {
        const beamEl = writingBeamRef.current;
        const beamProxy = { p: 0 };
        tl.to(beamEl, { opacity: 1, duration: 0.16 }, 2.32);
        tl.to(
          beamProxy,
          {
            p: 1,
            duration: writeSpan,
            ease: 'power1.inOut',
            onUpdate: () => {
              beamEl.style.left = `${(beamProxy.p * 100).toFixed(2)}%`;
              const rect = titleWrapRef.current?.getBoundingClientRect();
              if (rect) {
                sparkStateRef.current = {
                  active: beamProxy.p > 0.02 && beamProxy.p < 0.96,
                  normX: (rect.left + beamProxy.p * rect.width) / window.innerWidth,
                  normY: (rect.top + rect.height * 0.56) / window.innerHeight,
                };
              }
            },
            onComplete: () => {
              sparkStateRef.current.active = false;
            },
          },
          2.35,
        );
        tl.to(beamEl, { opacity: 0, duration: 0.25 }, 2.35 + writeSpan - 0.15);
      }

      // 3.55s - 4.55s: Subtle fading horizon line & clean unboxed subtitle
      tl.to(
        '.intro-divider',
        { scaleX: 1, opacity: 1, duration: 0.85, ease: 'power3.out' },
        3.55,
      );
      tl.to(
        '.intro-subtitle',
        { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.8, ease: 'power2.out' },
        3.75,
      );

      // 4.10s - 5.15s: Metallic gold specular sheen across title + subtle camera push
      tl.to(
        '.intro-anagram-sheen',
        { xPercent: 220, opacity: 0.85, duration: 1.05, ease: 'power2.inOut' },
        4.05,
      );

      if (stageRef.current) {
        tl.to(
          stageRef.current,
          { scale: 1.035, duration: 4.5, ease: 'sine.out' },
          1.2,
        );
      }

      // 5.25s - 6.00s: Seamless cinematic dissolve into the live site (exact 6.0s total)
      if (rootRef.current) {
        tl.to(
          rootRef.current,
          {
            opacity: 0,
            scale: 1.03,
            filter: 'blur(6px)',
            duration: 0.75,
            ease: 'power2.inOut',
          },
          5.25,
        );
      }
    }, rootRef);

    return () => {
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalCharCount]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-label={`Apresentação cinematográfica ${mainSiteTitle}`}
      className={`fixed inset-0 z-[100] text-white overflow-hidden select-none flex items-center justify-center ${
        isRemax ? 'bg-[#02122E]' : 'bg-[#07080b]'
      }`}
    >
      {/* Atmospheric cinema canvas (dust motes, volumetric twilight beams & drafting sparks) */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="intro-atmosphere absolute inset-0 w-full h-full pointer-events-none"
      />

      {/* Ambient deep vignette (edge darkening without any inner box) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_50%_46%,transparent_24%,rgba(4,5,8,0.82)_100%)]"
      />

      {/* Free-floating architectural stage (zero square, zero circle, zero card) */}
      <div
        ref={stageRef}
        className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 flex flex-col items-center justify-center text-center will-change-transform"
      >
        {/* Architectural Twilight Residence Drawing */}
        <div className="w-full max-w-[780px] -mb-2 sm:-mb-4">
          <svg
            viewBox="0 0 920 340"
            className="w-full h-auto overflow-visible"
            aria-hidden="true"
          >
            <defs>
              {/* Fading horizon gold gradient */}
              <linearGradient id="introHorizonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d9b26a" stopOpacity="0" />
                <stop offset="18%" stopColor="#e8c882" stopOpacity="0.85" />
                <stop offset="50%" stopColor="#fff1cf" stopOpacity="1" />
                <stop offset="82%" stopColor="#e8c882" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#d9b26a" stopOpacity="0" />
              </linearGradient>

              {/* Warm golden interior room illumination */}
              <linearGradient id="warmInteriorGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffdc9c" stopOpacity="0.82" />
                <stop offset="45%" stopColor="#e3943c" stopOpacity="0.62" />
                <stop offset="100%" stopColor="#5b3413" stopOpacity="0.38" />
              </linearGradient>

              {/* Soft upper bedroom warm light */}
              <linearGradient id="upperSuiteGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffe4b2" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#a66424" stopOpacity="0.28" />
              </linearGradient>

              {/* Concrete / Travertine architectural volume */}
              <linearGradient id="travertineWall" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2a2824" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#121316" stopOpacity="0.95" />
              </linearGradient>

              {/* Roof soffit warm accent reflection */}
              <linearGradient id="soffitGlow" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f0c778" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#1b1814" stopOpacity="0" />
              </linearGradient>

              {/* Specular reflection sweep on panoramic glass */}
              <linearGradient id="glassGlintGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="46%" stopColor="#fff6df" stopOpacity="0.06" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="0.36" />
                <stop offset="54%" stopColor="#fff6df" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>

              {/* Soft ambient perspective ground shadow */}
              <radialGradient id="groundShadowGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#e6b868" stopOpacity="0.22" />
                <stop offset="45%" stopColor="#21180e" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#07080b" stopOpacity="0" />
              </radialGradient>

              {/* Stylus optical glow */}
              <radialGradient id="stylusGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
                <stop offset="32%" stopColor="#ffe19e" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#e0a94c" stopOpacity="0" />
              </radialGradient>

              {/* Clip paths for panoramic glass reflection sweep */}
              <clipPath id="panoramicGlassClip">
                <polygon points="338,166 565,166 565,264 338,264" />
                <polygon points="184,116 322,126 322,166 184,166" />
              </clipPath>
            </defs>

            {/* Ground ambient reflection / terrace glow */}
            <ellipse
              cx="460"
              cy="288"
              rx="340"
              ry="26"
              fill="url(#groundShadowGrad)"
              className="arch-shadow-base"
            />

            {/* Architectural Solid Volumes (materializing after wireframes) */}
            <g className="arch-fill">
              {/* Left sculpted travertine stone wing */}
              <polygon points="132,168 326,168 326,264 132,264" fill="url(#travertineWall)" />
              {/* Upper cantilevered roof volume */}
              <polygon points="154,108 468,68 742,124 728,136 468,84 162,122" fill="#1e1c1a" />
              {/* Upper soffit warm reflection */}
              <polygon points="168,122 468,84 720,136 720,150 468,100 168,132" fill="url(#soffitGlow)" />
              {/* Right architectural garden wall */}
              <polygon points="592,188 764,188 764,264 592,264" fill="url(#travertineWall)" />
              {/* Terrace plinth */}
              <polygon points="118,264 786,264 798,274 106,274" fill="#181715" />
            </g>

            {/* Photorealistic Warm Illuminated Interior & Panoramic Glass */}
            <g className="arch-window-glow">
              {/* Upper master suite clerestory glass */}
              <polygon points="184,118 322,126 322,166 184,166" fill="url(#upperSuiteGlow)" />
              <polygon points="348,108 552,114 552,158 348,158" fill="url(#upperSuiteGlow)" />

              {/* Main double-height living room glass facade */}
              <polygon points="338,168 565,168 565,264 338,264" fill="url(#warmInteriorGlow)" />

              {/* Subtle interior architectural depth (ceiling beams, pendant glow, sofa silhouette) */}
              <ellipse cx="452" cy="182" rx="34" ry="8" fill="#fff3d1" fillOpacity="0.48" />
              <line x1="452" y1="168" x2="452" y2="180" stroke="#ffe5ad" strokeWidth="1.2" strokeOpacity="0.6" />
              <rect x="372" y="232" width="96" height="32" fill="#2b190a" fillOpacity="0.42" />
              <rect x="492" y="218" width="44" height="46" fill="#211308" fillOpacity="0.36" />

              {/* Specular reflection sweep inside glass clip */}
              <g clipPath="url(#panoramicGlassClip)">
                <polygon
                  points="140,80 230,80 120,300 30,300"
                  fill="url(#glassGlintGrad)"
                  className="glass-glint"
                />
              </g>
            </g>

            {/* Architectural Precision Linework (free-flowing strokes) */}
            {/* Horizon ground stroke fading out naturally */}
            <path
              d="M 48 274 L 872 274"
              fill="none"
              stroke="url(#introHorizonGrad)"
              strokeWidth="1.2"
              className="arch-draw arch-horizon"
            />
            <path
              d="M 96 284 L 824 284"
              fill="none"
              stroke="url(#introHorizonGrad)"
              strokeWidth="0.6"
              strokeOpacity="0.45"
              className="arch-draw arch-horizon"
            />

            {/* Primary Sculptural Cantilevered Roofline (tracked by stylus) */}
            <path
              ref={mainRoofPathRef}
              d="M 142 122 L 154 108 L 468 68 L 748 126 L 732 138 L 468 85 L 156 124 Z"
              fill="none"
              stroke="#f1d392"
              strokeWidth="1.8"
              strokeLinejoin="round"
              className="arch-draw arch-structure"
            />

            {/* Secondary Horizontal Cantilever Slab */}
            <path
              d="M 122 168 L 622 168 L 622 158 L 122 158 Z"
              fill="none"
              stroke="#e6c47c"
              strokeWidth="1.4"
              className="arch-draw arch-structure"
            />

            {/* Main Structure Columns, Walls & Terrace Steps */}
            <path
              d="M 132 168 L 132 264 L 774 264"
              fill="none"
              stroke="#efe2c8"
              strokeWidth="1.35"
              className="arch-draw arch-structure"
            />
            <path
              d="M 326 168 L 326 264 M 580 168 L 580 264 M 764 188 L 764 264"
              fill="none"
              stroke="#e6c47c"
              strokeWidth="1.35"
              className="arch-draw arch-structure"
            />
            <path
              d="M 580 188 L 778 188"
              fill="none"
              stroke="#efe2c8"
              strokeWidth="1.3"
              className="arch-draw arch-structure"
            />

            {/* Panoramic Glass Mullions & Architectural Frames */}
            <path
              d="M 338 168 L 338 264 M 414 168 L 414 264 M 490 168 L 490 264 M 565 168 L 565 264"
              fill="none"
              stroke="#f6e6c2"
              strokeWidth="1.15"
              className="arch-draw arch-detail"
            />
            <path
              d="M 184 122 L 184 158 M 252 115 L 252 158 M 322 108 L 322 158 M 348 102 L 348 158 M 450 92 L 450 158 M 552 106 L 552 158"
              fill="none"
              stroke="#dfc07d"
              strokeWidth="1"
              className="arch-draw arch-detail"
            />
            {/* Front entrance floating steps & infinity terrace deck */}
            <path
              d="M 288 264 L 288 274 M 338 274 L 565 274 M 184 224 L 266 224 L 266 264"
              fill="none"
              stroke="#d9b772"
              strokeWidth="1"
              className="arch-draw arch-detail"
            />

            {/* Vertical Timber Brise-Soleil Louvers on Right Wing */}
            {[606, 618, 630, 642, 654, 666, 678, 690].map((x) => (
              <path
                key={x}
                d={`M ${x} 188 L ${x} 264`}
                fill="none"
                stroke="#cfa863"
                strokeWidth="1.05"
                className="arch-louver"
              />
            ))}

            {/* Subtle architectural tree/landscape contour on left & right (free organic lines) */}
            <path
              d="M 76 274 C 84 252, 92 246, 102 252 C 110 236, 124 238, 128 256"
              fill="none"
              stroke="#cbb07a"
              strokeOpacity="0.6"
              strokeWidth="1"
              className="arch-draw arch-detail"
            />
            <path
              d="M 776 264 C 790 242, 814 238, 828 254 C 838 248, 848 254, 856 274"
              fill="none"
              stroke="#cbb07a"
              strokeOpacity="0.6"
              strokeWidth="1"
              className="arch-draw arch-detail"
            />

            {/* Glowing Golden Drafting Stylus Point */}
            <circle
              ref={stylusDotRef}
              cx="154"
              cy="108"
              r="14"
              fill="url(#stylusGlow)"
            />
          </svg>
        </div>

        {/* Large Free-Floating Site Name (Zero Box, Zero Circle, Zero Pill) */}
        <div
          ref={titleWrapRef}
          className="relative inline-block max-w-full px-2 mt-1 sm:mt-2"
        >
          {/* Luminous writing beam travelling across the site name as letters appear */}
          <div
            ref={writingBeamRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-[radial-gradient(circle,rgba(255,232,175,0.68)_0%,rgba(229,186,108,0.22)_40%,transparent_72%)] blur-md z-20"
          />

          <h1
            className="relative font-['Cormorant_Garamond',serif] text-[clamp(2rem,7.2vw,5.85rem)] font-semibold tracking-tight leading-[1.06] headline-balance flex flex-wrap items-baseline justify-center gap-x-[0.28em]"
          >
            {titleWords.map((word, wIdx) => (
              <span key={`${wIdx}-${word}`} className="inline-block whitespace-nowrap">
                {Array.from(word).map((ch, cIdx) => (
                  <span
                    key={`${wIdx}-${cIdx}-${ch}`}
                    className="intro-char inline-block bg-gradient-to-b from-[#fff8ea] via-[#f1d292] to-[#c79545] bg-clip-text text-transparent drop-shadow-[0_4px_24px_rgba(229,186,108,0.22)]"
                  >
                    {ch}
                  </span>
                ))}
              </span>
            ))}

            {/* Metallic specular sheen sweeping freely across the letters */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <span className="intro-anagram-sheen block w-1/2 h-full bg-gradient-to-r from-transparent via-[#fff5d8]/35 to-transparent -skew-x-12 mix-blend-screen" />
            </span>
          </h1>
        </div>

        {/* Hairline horizon accent & unboxed site subtitle */}
        <div
          className={`intro-divider w-48 sm:w-80 h-px mt-3 sm:mt-4 ${
            isRemax
              ? 'bg-gradient-to-r from-[#E11B22]/80 via-[#F8F7F4]/90 to-[#0044FF]/85'
              : 'bg-gradient-to-r from-transparent via-[#e5be73]/75 to-transparent'
          }`}
        />

        <p
          className={`intro-subtitle mt-3 sm:mt-4 font-display text-xs sm:text-lg tracking-[0.1em] sm:tracking-[0.18em] font-normal break-words max-w-full px-2 ${
            isRemax ? 'text-[#DCEBFF]/90' : 'text-[#e7dcc7]/90'
          }`}
        >
          {subSiteTitle}
        </p>
      </div>

      {/* Discreet accessible skip control */}
      <button
        type="button"
        onClick={handleSkip}
        className="fixed bottom-5 right-5 sm:bottom-8 sm:right-8 z-30 min-h-[44px] px-4 py-2 text-xs sm:text-sm font-medium text-white/65 hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e5be73]"
      >
        <span>Pular intro</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
