'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { MascotStage, MascotSubject } from '@/lib/mascots/stage';

/** How long after the last scroll event the character starts moving again. */
const SCROLL_SETTLE_MS = 150;

interface MascotProps {
  subject: MascotSubject;
  /** Still of the same scene, shown until (or instead of) the live version. */
  poster: string;
  alt: string;
}

/**
 * A 3D character, or Santa's whole crew, in front of a soft glow. The poster renders on the server. Three.js loads afterwards, and only if motion and WebGL are available.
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
      let isScrolling = false;
      let scrollTimer: ReturnType<typeof setTimeout> | undefined;
      const updateRunning = () => {
        if (isOnScreen && !isScrolling && !document.hidden) stage.start();
        else stage.stop();
      };
      // Drawing the scene competes with scrolling for a phone's GPU, so hold the pose until it settles.
      const handleScroll = () => {
        isScrolling = true;
        updateRunning();
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          isScrolling = false;
          updateRunning();
        }, SCROLL_SETTLE_MS);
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
      window.addEventListener('scroll', handleScroll, { passive: true });
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      document.addEventListener('visibilitychange', updateRunning);
      canvas.addEventListener('webglcontextlost', handleContextLost);
      cleanups.push(() => {
        visibility.disconnect();
        size.disconnect();
        clearTimeout(scrollTimer);
        window.removeEventListener('scroll', handleScroll);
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
    <div className={`mascot mascot-${isCrew ? 'crew' : subject.toLowerCase()}`}>
      <div className="mascot-glow" />
      <div
        className={`mascot-cutout ${isLive ? 'mascot-live' : ''}`}
        onClick={event => stageRef.current?.pokeAt(event.clientX, event.clientY)}
      >
        <Image src={poster} alt={alt} width={isCrew ? 1080 : 660} height={isCrew ? 756 : 660} priority />
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
    </div>
  );
}
