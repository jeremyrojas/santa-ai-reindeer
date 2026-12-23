'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { MascotStage, MascotSubject } from '@/lib/mascots/stage';

interface MascotProps {
  subject: MascotSubject;
  /** Still of the same scene, shown until (or instead of) the live version. */
  poster: string;
  alt: string;
}

/**
 * A 3D character leaning out of the round frame, or Santa's whole crew without one. The poster renders on the
 * server. Three.js loads afterwards, and only if motion and WebGL are available.
 */
export function Mascot({ subject, poster, alt }: MascotProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<MascotStage | null>(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let isCancelled = false;
    const cleanups: (() => void)[] = [];

    const begin = async () => {
      const { MascotStage } = await import('@/lib/mascots/stage');
      if (isCancelled) return;
      const stage = new MascotStage({ canvas, subject });
      stageRef.current = stage;

      let isOnScreen = true;
      const updateRunning = () => {
        if (isOnScreen && !document.hidden) stage.start();
        else stage.stop();
      };
      const handlePointerMove = (event: PointerEvent) => stage.pointAt(event.clientX, event.clientY);
      const handleContextLost = () => {
        stage.stop();
        setIsLive(false);
      };
      const visibility = new IntersectionObserver(([entry]) => {
        isOnScreen = entry.isIntersecting;
        updateRunning();
      });
      const size = new ResizeObserver(() => stage.resize());

      visibility.observe(canvas);
      size.observe(canvas);
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('visibilitychange', updateRunning);
      canvas.addEventListener('webglcontextlost', handleContextLost);
      cleanups.push(() => {
        visibility.disconnect();
        size.disconnect();
        window.removeEventListener('pointermove', handlePointerMove);
        document.removeEventListener('visibilitychange', updateRunning);
        canvas.removeEventListener('webglcontextlost', handleContextLost);
        stage.dispose();
        stageRef.current = null;
      });

      setIsLive(true);
      stage.poke();
    };

    // Without WebGL, or if the chunk fails to load, the poster simply stays.
    begin().catch(() => setIsLive(false));

    return () => {
      isCancelled = true;
      cleanups.forEach(cleanup => cleanup());
    };
  }, [subject]);

  const isCrew = subject === 'SANTA_AND_CREW';

  return (
    <div className={`reindeer-profile ${isCrew ? 'mascot-crew' : ''}`}>
      {!isCrew && <div className={`reindeer-avatar mascot-backdrop mascot-${subject.toLowerCase()}`} />}
      <div
        className={`mascot-cutout ${isCrew ? 'mascot-cutout-crew' : 'mascot-cutout-solo'} ${isLive ? 'mascot-live' : ''}`}
        onClick={event => stageRef.current?.pokeAt(event.clientX, event.clientY)}
      >
        <Image src={poster} alt={alt} width={isCrew ? 1080 : 660} height={isCrew ? 756 : 660} priority />
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
    </div>
  );
}
