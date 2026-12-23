import { useEffect, useRef } from 'react';

interface AmbientDesertCanvasProps {
  className?: string;
}

/**
 * Interactive GPU-friendly HTML5 Canvas rendering layered Thar desert silk-waves
 * and subtle golden-lapis floating light motes that react smoothly to pointer gravity.
 * Automatically renders a static frame when prefers-reduced-motion is enabled.
 */
export function AmbientDesertCanvas({ className = '' }: AmbientDesertCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let animationId = 0;
    let time = 0;

    const pointer = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };

    const particles = Array.from({ length: 42 }, (_, idx) => ({
      x: ((idx * 97) % 100) / 100,
      y: ((idx * 53 + 17) % 100) / 100,
      radius: 0.9 + (idx % 4) * 0.55,
      speedX: (0.00018 + (idx % 5) * 0.00006) * (idx % 2 === 0 ? 1 : -1),
      speedY: -0.00014 - (idx % 3) * 0.00007,
      alpha: 0.18 + (idx % 5) * 0.09,
      gold: idx % 3 !== 0,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handlePointerMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.targetX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      pointer.targetY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handlePointerMove, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      // 1. Subtle interactive desert-gold & lapis aurora bloom tracking cursor
      const gx = pointer.x * width;
      const gy = pointer.y * height;
      const bloom = ctx.createRadialGradient(gx, gy, 10, gx, gy, Math.max(width, height) * 0.45);
      bloom.addColorStop(0, 'rgba(232, 197, 123, 0.16)');
      bloom.addColorStop(0.5, 'rgba(24, 61, 122, 0.08)');
      bloom.addColorStop(1, 'rgba(13, 23, 42, 0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, width, height);

      // 2. Layered topographic desert-dune harmonic silk waves
      const waveConfigs = [
        { amp: 24, freq: 0.0042, speed: 0.65, yBase: 0.72, color: 'rgba(232, 197, 123, 0.22)' },
        { amp: 32, freq: 0.0031, speed: 0.45, yBase: 0.8, color: 'rgba(14, 107, 107, 0.24)' },
        { amp: 18, freq: 0.0055, speed: 0.85, yBase: 0.87, color: 'rgba(255, 255, 255, 0.14)' },
      ];

      waveConfigs.forEach((w, layerIdx) => {
        ctx.beginPath();
        const baseY = height * w.yBase + (pointer.y - 0.5) * (18 + layerIdx * 8);
        for (let x = 0; x <= width; x += 14) {
          const phase = x * w.freq + time * w.speed + layerIdx * 1.4;
          const secondary = Math.cos(x * w.freq * 0.55 - time * 0.35 + pointer.x * 3) * (w.amp * 0.45);
          const y = baseY + Math.sin(phase) * w.amp + secondary;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = w.color;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });

      // 3. Floating golden sandstone & teal light motes
      particles.forEach((p) => {
        if (!reducedMotion) {
          p.x = (p.x + p.speedX + 1) % 1;
          p.y = (p.y + p.speedY + 1) % 1;
        }
        const px = p.x * width + (pointer.x - 0.5) * 26;
        const py = p.y * height + (pointer.y - 0.5) * 18;
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(232, 197, 123, ${p.alpha})`
          : `rgba(120, 210, 206, ${p.alpha * 0.85})`;
        ctx.fill();
      });

      if (!reducedMotion) {
        time += 0.016;
        animationId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handlePointerMove);
      if (animationId) window.cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none block w-full h-full ${className}`}
    />
  );
}
