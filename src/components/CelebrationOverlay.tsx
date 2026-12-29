import React, { useEffect, useRef } from 'react';
import { Coins, Flame, Gift, Palette, ShieldCheck, Sparkles, Swords, Trophy, X } from 'lucide-react';
import { useLearningStore } from '../store/useLearningStore';

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  alpha: number;
}

const CONFETTI_COLORS = ['#0F766E', '#F59E0B', '#1D4ED8', '#10B981', '#EA580C', '#7C3AED'];

/**
 * Non-blocking celebratory burst (canvas confetti + crisp reward toast).
 * Automatically disables confetti particles when OS prefers-reduced-motion
 * or the in-app Reduced Motion preference is enabled.
 */
export const CelebrationOverlay: React.FC = () => {
  const celebration = useLearningStore((s) => s.celebration);
  const dismissCelebration = useLearningStore((s) => s.dismissCelebration);
  const language = useLearningStore((s) => s.language);
  const reducedMotionPref = useLearningStore((s) => s.preferences?.reducedMotion ?? false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const osReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isReducedMotion = reducedMotionPref || osReducedMotion;

  // Auto-dismiss toast smoothly without blocking any clicks or keyboard controls
  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => {
      dismissCelebration();
    }, celebration.intensity === 'burst' ? 3600 : 2400);
    return () => window.clearTimeout(timer);
  }, [celebration, dismissCelebration]);

  // GPU-light canvas confetti burst (skipped cleanly under reduced motion)
  useEffect(() => {
    if (!celebration || celebration.intensity !== 'burst' || isReducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const count = width < 640 ? 48 : 78;
    const particles: ConfettiParticle[] = Array.from({ length: count }).map((_, i) => {
      const fromLeft = i % 2 === 0;
      const startX = fromLeft ? width * 0.25 : width * 0.75;
      const startY = Math.min(height * 0.28, 220);
      const angle = (fromLeft ? -0.35 : -Math.PI + 0.35) + (Math.random() - 0.5) * 1.1;
      const speed = 4 + Math.random() * 6.5;
      return {
        x: startX + (Math.random() - 0.5) * 80,
        y: startY + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.5,
        size: 5 + Math.random() * 5,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        alpha: 1,
      };
    });

    let animId = 0;
    let frame = 0;

    const tick = () => {
      frame++;
      ctx.clearRect(0, 0, width, height);
      let alive = 0;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.19; // gentle gravity
        p.vx *= 0.99;
        p.rotation += p.vRot;
        if (frame > 48) {
          p.alpha = Math.max(0, p.alpha - 0.025);
        }
        if (p.alpha > 0.02 && p.y < height + 30) {
          alive++;
          ctx.save();
          ctx.globalAlpha = p.alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
          ctx.restore();
        }
      }

      if (alive > 0 && frame < 115) {
        animId = window.requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    animId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animId);
  }, [celebration, isReducedMotion]);

  if (!celebration) return null;

  const Icon =
    celebration.kind === 'boss_victory'
      ? Swords
      : celebration.kind === 'bounty_cleared'
        ? ShieldCheck
        : celebration.kind === 'combo' || celebration.kind === 'daily_streak'
          ? Flame
          : celebration.kind === 'quest_claim'
            ? Gift
            : celebration.kind === 'shop_unlock'
              ? Palette
              : Trophy;

  const accentBg =
    celebration.kind === 'boss_victory'
      ? 'bg-[#7C3AED]'
      : celebration.kind === 'bounty_cleared'
        ? 'bg-[#0F766E]'
        : celebration.kind === 'combo' || celebration.kind === 'daily_streak'
          ? 'bg-[#EA580C]'
          : celebration.kind === 'quest_claim'
            ? 'bg-[#B45309]'
            : celebration.kind === 'shop_unlock'
              ? 'bg-[#1D4ED8]'
              : 'bg-[#0F766E]';

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center px-4 pt-16 sm:pt-20"
      aria-live="polite"
    >
      {celebration.intensity === 'burst' && !isReducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 h-full w-full"
        />
      )}

      <div
        id="celebration-toast"
        role="status"
        className="pointer-events-auto animate-reward-pop relative flex max-w-md items-center gap-3 rounded-2xl border border-[#E2DFD6] bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md"
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white ${accentBg}`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="text-sm font-extrabold text-[#141E28]">
            {celebration.title[language]}
          </div>
          {celebration.subtitle && (
            <div className="mt-0.5 text-xs text-[#3E4C5E]">
              {celebration.subtitle[language]}
            </div>
          )}
          {((celebration.xpDelta ?? 0) > 0 || (celebration.coinsDelta ?? 0) > 0) && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono-math text-[11px] font-extrabold">
              {(celebration.xpDelta ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[#0F766E]">
                  <Sparkles className="h-3 w-3" />+{celebration.xpDelta} XP
                </span>
              )}
              {(celebration.coinsDelta ?? 0) > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[#B45309]">
                  <Coins className="h-3 w-3" />+{celebration.coinsDelta}{' '}
                  {language === 'en' ? 'Coins' : '金幣'}
                </span>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={dismissCelebration}
          aria-label="Dismiss reward banner"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#526277] hover:bg-[#EFEDE6] hover:text-[#141E28] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
