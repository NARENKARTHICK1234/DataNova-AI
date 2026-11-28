import React, { useEffect, useRef } from 'react';

export const ParticleWave: React.FC<{ className?: string }> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || window.innerHeight);

    const particles: { x: number; y: number; baseAngle: number; speed: number; radius: number }[] = [];
    const count = 75;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: (i / count) * width,
        y: height * 0.75,
        baseAngle: (i * 0.15),
        speed: 0.02 + Math.random() * 0.015,
        radius: 1.5 + Math.random() * 2,
      });
    }

    let animId: number;
    let time = 0;

    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      // Draw flowing sine wave curves
      ctx.beginPath();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const waveY = p.y + Math.sin(time + p.baseAngle) * 45 + Math.cos(time * 0.5 + p.baseAngle * 0.5) * 20;

        if (i === 0) {
          ctx.moveTo(p.x, waveY);
        } else {
          ctx.lineTo(p.x, waveY);
        }

        // Draw particle node
        ctx.fillStyle = i % 2 === 0 ? 'rgba(34, 211, 238, 0.7)' : 'rgba(168, 85, 247, 0.7)';
        ctx.beginPath();
        ctx.arc(p.x, waveY, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = 'rgba(124, 58, 237, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      animId = requestAnimationFrame(render);
    };

    render();

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return <canvas ref={canvasRef} className={`absolute inset-0 pointer-events-none opacity-60 ${className}`} />;
};
