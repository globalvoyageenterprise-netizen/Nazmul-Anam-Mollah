import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';
import type { SiteMainConfig, ThemeAccent, ThemeAnimationIntensity } from '../types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
  phase: number;
}

const INTENSITY_COUNTS: Record<ThemeAnimationIntensity, number> = {
  low: 18,
  medium: 34,
  high: 54,
};

function getParticlePalette(accent: ThemeAccent, isLight: boolean): string[] {
  if (isLight) {
    switch (accent) {
      case 'modern-tech-blue':
        return ['rgba(2, 132, 199, 0.28)', 'rgba(6, 182, 212, 0.22)'];
      case 'midnight-dark':
        return ['rgba(29, 78, 216, 0.26)', 'rgba(2, 132, 199, 0.22)'];
      case 'luxury-gold':
        return ['rgba(161, 98, 7, 0.28)', 'rgba(217, 119, 6, 0.22)'];
      case 'new-year-special':
        return ['rgba(180, 83, 9, 0.26)', 'rgba(37, 99, 235, 0.22)'];
      case 'ramadan-special':
        return ['rgba(4, 120, 87, 0.28)', 'rgba(180, 83, 9, 0.22)'];
      default:
        return ['rgba(2, 132, 199, 0.25)'];
    }
  }
  switch (accent) {
    case 'modern-tech-blue':
      return ['rgba(56, 189, 248, 0.55)', 'rgba(14, 165, 233, 0.45)'];
    case 'midnight-dark':
      return ['rgba(56, 189, 248, 0.65)', 'rgba(59, 130, 246, 0.55)'];
    case 'luxury-gold':
      return ['rgba(212, 175, 55, 0.6)', 'rgba(243, 208, 120, 0.48)'];
    case 'new-year-special':
      return ['rgba(251, 191, 36, 0.72)', 'rgba(253, 230, 138, 0.55)', 'rgba(96, 165, 250, 0.45)'];
    case 'ramadan-special':
      return ['rgba(226, 184, 87, 0.65)', 'rgba(52, 211, 153, 0.45)'];
    default:
      return ['rgba(56, 189, 248, 0.5)'];
  }
}

export const ThemeBackdrop: React.FC<{ mainConfig: SiteMainConfig }> = ({ mainConfig }) => {
  const { theme, accent, activePreset, animationEnabled, animationIntensity } = useTheme();
  const isLight = theme === 'light';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const customBg = mainConfig.themeBackgrounds?.[accent]?.trim();
  const bgImage = customBg || activePreset.defaultBgImage;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const shouldAnimate = animationEnabled && !prefersReduced;
    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize, { passive: true });

    const count = INTENSITY_COUNTS[animationIntensity] || 34;
    const palette = getParticlePalette(accent, isLight);
    const speedScale = animationIntensity === 'high' ? 0.55 : animationIntensity === 'low' ? 0.22 : 0.36;

    const particles: Particle[] = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * speedScale,
      vy:
        accent === 'new-year-special' || accent === 'luxury-gold'
          ? -Math.abs(Math.random() * speedScale + 0.08)
          : (Math.random() - 0.5) * speedScale,
      size: accent === 'midnight-dark' ? Math.random() * 2 + 1.2 : Math.random() * 2.6 + 1,
      alpha: Math.random() * 0.5 + 0.3,
      color: palette[idx % palette.length],
      phase: Math.random() * Math.PI * 2,
    }));

    const drawFrame = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (shouldAnimate) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < -10) p.y = height + 10;
          if (p.y > height + 10) p.y = -10;
        }

        const twinkle =
          accent === 'ramadan-special' || accent === 'new-year-special'
            ? 0.55 + 0.45 * Math.sin(time * 0.002 + p.phase)
            : 1;

        ctx.save();
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Digital network connection lines for Midnight Dark & Modern Tech Blue
        if (accent === 'midnight-dark' || accent === 'modern-tech-blue') {
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 15500) {
              ctx.save();
              ctx.globalAlpha = (1 - distSq / 15500) * (isLight ? 0.10 : 0.22);
              ctx.strokeStyle = isLight
                ? 'rgba(2, 132, 199, 0.40)'
                : 'rgba(56, 189, 248, 0.70)';
              ctx.lineWidth = 0.85;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
              ctx.restore();
            }
          }
        }
      }

      if (shouldAnimate) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    if (shouldAnimate) {
      rafId = window.requestAnimationFrame(drawFrame);
    } else {
      drawFrame(0);
    }

    return () => {
      window.removeEventListener('resize', onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [accent, isLight, animationEnabled, animationIntensity]);

  const baseScale =
    animationIntensity === 'high' ? 1 : animationIntensity === 'low' ? 0.55 : 0.8;
  const opacityScale = isLight ? baseScale * 0.65 : baseScale;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Subtle Custom or Preset Background Image Layer */}
      {bgImage && (
        <div
          key={`${accent}-${theme}-${bgImage}`}
          className="theme-ambient-backdrop absolute -inset-6 bg-cover bg-center will-change-transform"
          style={{
            backgroundImage: `url("${bgImage.replace(/"/g, '')}")`,
            opacity: isLight ? 0.06 : 0.17,
          }}
        />
      )}

      {/* Theme 1: Modern Tech Blue Architectural Grid & Soft Azure Orbs */}
      {accent === 'modern-tech-blue' && (
        <div style={{ opacity: opacityScale }}>
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 18% 12%, rgba(2,132,199,0.12), transparent 46%), radial-gradient(circle at 85% 78%, rgba(6,182,212,0.12), transparent 48%)',
            }}
          />
          <svg className="absolute inset-0 w-full h-full opacity-[0.06]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="tech-grid" width="44" height="44" patternUnits="userSpaceOnUse">
                <path d="M 44 0 L 0 0 0 44" fill="none" stroke="#0284c7" strokeWidth="0.8" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#tech-grid)" />
          </svg>
        </div>
      )}

      {/* Theme 2: Midnight Dark Aurora & Glow Orbs */}
      {accent === 'midnight-dark' && (
        <div style={{ opacity: opacityScale }}>
          <div
            className="animate-orb-drift absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.18), transparent 70%)' }}
          />
          <div
            className="animate-orb-drift absolute bottom-[-160px] right-[-10%] w-[560px] h-[560px] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.16), transparent 70%)' }}
          />
        </div>
      )}

      {/* Theme 3: Luxury Gold Champagne Aura */}
      {accent === 'luxury-gold' && (
        <div style={{ opacity: opacityScale }}>
          <div
            className="animate-orb-drift absolute -top-40 right-[8%] w-[540px] h-[540px] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.16), transparent 68%)' }}
          />
          <div
            className="animate-orb-drift absolute bottom-[-140px] -left-20 w-[480px] h-[480px] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(243,208,120,0.12), transparent 68%)' }}
          />
        </div>
      )}

      {/* Theme 4: New Year Special Midnight Bokeh & Soft Firework Glow */}
      {accent === 'new-year-special' && (
        <div style={{ opacity: opacityScale }}>
          <div
            className="animate-orb-drift absolute top-10 left-[12%] w-[440px] h-[440px] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.18), transparent 65%)' }}
          />
          <div
            className="animate-orb-drift absolute bottom-8 right-[10%] w-[500px] h-[500px] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(253,230,138,0.14), transparent 68%)' }}
          />
          {/* Subtle starburst line motifs */}
          <svg className="animate-star-twinkle absolute top-24 right-16 w-28 h-28 opacity-25" viewBox="0 0 100 100">
            <g stroke="#FCD34D" strokeWidth="1.2" strokeLinecap="round">
              <line x1="50" y1="10" x2="50" y2="30" />
              <line x1="50" y1="70" x2="50" y2="90" />
              <line x1="10" y1="50" x2="30" y2="50" />
              <line x1="70" y1="50" x2="90" y2="50" />
              <line x1="22" y1="22" x2="36" y2="36" />
              <line x1="64" y1="64" x2="78" y2="78" />
              <line x1="78" y1="22" x2="64" y2="36" />
              <line x1="36" y1="64" x2="22" y2="78" />
            </g>
          </svg>
        </div>
      )}

      {/* Theme 5: Ramadan Special Islamic Geometric Lattice, Crescent Moon & Lantern */}
      {accent === 'ramadan-special' && (
        <div style={{ opacity: opacityScale }}>
          <div
            className="animate-orb-drift absolute -top-28 right-[10%] w-[520px] h-[520px] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(16,185,129,0.20), transparent 68%)' }}
          />
          <div
            className="animate-orb-drift absolute bottom-[-120px] -left-16 w-[480px] h-[480px] rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(226,184,87,0.14), transparent 68%)' }}
          />
          {/* Subtle Islamic 8-point star geometric pattern */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.06]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="islamic-geo" width="64" height="64" patternUnits="userSpaceOnUse">
                <polygon
                  points="32,4 40,24 60,32 40,40 32,60 24,40 4,32 24,24"
                  fill="none"
                  stroke="#E2B857"
                  strokeWidth="0.9"
                />
                <rect
                  x="16"
                  y="16"
                  width="32"
                  height="32"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="0.7"
                  transform="rotate(45 32 32)"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#islamic-geo)" />
          </svg>
          {/* Crescent Moon & Hanging Lantern Accent */}
          <svg
            className="animate-lantern-sway absolute top-20 right-10 sm:right-20 w-24 h-36 opacity-35"
            viewBox="0 0 100 150"
            fill="none"
          >
            <path
              d="M64 16A22 22 0 1 0 82 50A17 17 0 1 1 64 16Z"
              fill="#E2B857"
            />
            <line x1="34" y1="0" x2="34" y2="38" stroke="#E2B857" strokeWidth="1.5" />
            <polygon points="24,48 44,48 49,64 39,92 29,92 19,64" stroke="#E2B857" strokeWidth="1.5" fill="rgba(226,184,87,0.15)" />
            <circle cx="34" cy="68" r="5" fill="#FDE68A" />
          </svg>
        </div>
      )}

      {/* Interactive Canvas Particle & Network Layer */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
