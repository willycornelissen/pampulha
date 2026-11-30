import React, { useEffect, useRef } from 'react';

interface HeroGeometryCanvasProps {
  className?: string;
  centerXFactor?: number;
  centerYFactor?: number;
  radiusFactor?: number;
}

export const HeroGeometryCanvas: React.FC<HeroGeometryCanvasProps> = ({
  className = 'absolute inset-0 w-full h-full pointer-events-none',
  centerXFactor = 0.5,
  centerYFactor = 0.52,
  radiusFactor = 0.34,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let angle = 0;
    let frameId: number | null = null;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawGeometry = () => {
      ctx.clearRect(0, 0, width, height);
      if (width <= 0 || height <= 0) return;

      const cx = width * centerXFactor;
      const cy = height * centerYFactor;
      const baseRadius = Math.min(width, height) * radiusFactor;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = 'rgba(243, 147, 0, 0.22)';
      ctx.lineWidth = 1;

      [1, 0.72, 0.44].forEach((scale) => {
        ctx.beginPath();
        ctx.arc(0, 0, baseRadius * scale, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.save();
      ctx.rotate(angle);
      const side = baseRadius * 0.72 * Math.SQRT2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.strokeRect(-side / 2, -side / 2, side, side);
      ctx.restore();

      ctx.restore();
    };

    const animate = () => {
      angle += 0.0008;
      drawGeometry();
      frameId = window.requestAnimationFrame(animate);
    };

    resizeCanvas();
    drawGeometry();

    if (!reducedMotion && typeof window.requestAnimationFrame === 'function') {
      frameId = window.requestAnimationFrame(animate);
    }

    const handleResize = () => {
      resizeCanvas();
      drawGeometry();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (frameId !== null && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [centerXFactor, centerYFactor, radiusFactor]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
};
