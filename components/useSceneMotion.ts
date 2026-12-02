'use client';
import { useEffect, type RefObject } from 'react';

const alternateContour = 'M73 32C152 14 193 13 257 26S416 17 450 63S443 193 464 257S483 439 424 526S283 571 216 581S91 578 45 521S25 411 20 335S17 194 42 121S58 24 73 32Z';

export function useSceneMotion(root: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    if (!enabled || !root.current) return;
    let disposed = false; let cleanup: (() => void) | undefined;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed || !root.current) return;
      gsap.registerPlugin(ScrollTrigger); const element = root.current;
      const context = gsap.context(() => {
        const media = gsap.matchMedia();
        media.add({ mobile: '(max-width: 767px)', desktop: '(min-width: 768px)', reduced: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
          if (conditions?.reduced) return;
          const mobile = conditions?.mobile;
          const cover = element.querySelector('.invitation-cover');
          if (element.getBoundingClientRect().top >= 0) {
            gsap.from('.cover-letter', { yPercent: 55, opacity: .25, rotation: 7, stagger: .025, duration: .7, ease: 'power3.out' });
            gsap.from('.hero-photo-wrap', { scale: .9, rotation: -7, duration: 1, ease: 'power3.out' });
          }
          gsap.timeline({ scrollTrigger: { trigger: cover, start: 'top top', end: '90% top', scrub: .45 } })
            .to('.cover-letter', { x: (i: number) => (i % 2 ? 1 : -1) * (mobile ? 12 : 45), y: (i: number) => -45 - i % 3 * 15, rotation: (i: number) => i % 2 ? 16 : -14, opacity: 0, stagger: .016, ease: 'none' }, 0)
            .to('.hero-photo-wrap', { y: mobile ? -45 : -100, scale: .84, rotation: 12, opacity: .25, ease: 'none' }, 0)
            .to('.cover-age-badge', { y: -80, rotation: -35, opacity: 0, ease: 'none' }, 0);
          const scenes = element.querySelectorAll<HTMLElement>('.invitation-cover,.invitation-ticker,.countdown-scene,.story-scene,.sound-scene,.date-scene,.finale-scene');
          const loops = new Map<HTMLElement, ReturnType<typeof gsap.timeline>>(); const visible = new Set<HTMLElement>();
          scenes.forEach(scene => {
            const pieces = scene.querySelectorAll('.assembly-piece');
            if (scene !== cover && pieces.length) gsap.fromTo(pieces, { y: mobile ? 28 : 65, rotation: (i: number) => i % 2 ? 5 : -5, scale: .96 }, { y: 0, rotation: (_i: number, target: HTMLElement) => Number(target.dataset.tilt || 0), scale: 1, stagger: .06, ease: 'none', scrollTrigger: { trigger: scene, start: 'top 95%', end: 'top 30%', scrub: .4 } });
            const contour = scene.querySelectorAll('.liquid-contour');
            if (contour.length) {
              const loop = gsap.timeline({ repeat: -1, yoyo: true, paused: true });
              loop.to(contour, { attr: { d: alternateContour }, duration: 5.5, ease: 'sine.inOut' }, 0)
                .to(scene.querySelectorAll('.photo-displacement'), { attr: { scale: mobile ? 11 : 17 }, duration: 5.5, ease: 'sine.inOut' }, 0);
              loops.set(scene, loop);
            }
          });
          const sync = () => scenes.forEach(scene => { const playing = visible.has(scene) && !document.hidden; scene.dataset.ambient = playing ? 'running' : 'paused'; loops.get(scene)?.paused(!playing); });
          const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) visible.add(entry.target as HTMLElement); else visible.delete(entry.target as HTMLElement); }); sync(); }, { rootMargin: '60px' });
          scenes.forEach(scene => observer.observe(scene)); document.addEventListener('visibilitychange', sync);
          const portrait = element.querySelector('.portrait-assembly');
          gsap.fromTo(portrait, { y: mobile ? 35 : 80, rotation: -9, scale: .9 }, { y: 0, rotation: 3, scale: 1, scrollTrigger: { trigger: portrait, start: 'top 95%', end: 'center 65%', scrub: .4 } });
          gsap.to('.portrait-dissolve', { y: -40, rotation: 8, opacity: .2, filter: 'blur(4px)', scrollTrigger: { trigger: portrait, start: 'bottom 25%', end: 'bottom top', scrub: .4 } });
          return () => { observer.disconnect(); document.removeEventListener('visibilitychange', sync); scenes.forEach(scene => { scene.dataset.ambient = 'paused'; }); };
        });
        cleanup = () => media.revert();
      }, element);
      const mediaCleanup = cleanup;
      const refresh = () => ScrollTrigger.refresh();
      const images = Array.from(element.querySelectorAll('img')); images.forEach(image => image.addEventListener('load', refresh));
      document.fonts.ready.then(() => { if (!disposed) refresh(); });
      cleanup = () => { images.forEach(image => image.removeEventListener('load', refresh)); mediaCleanup?.(); context.revert(); };
      element.dataset.motion = 'ready';
    }).catch(() => { cleanup?.(); });
    return () => { disposed = true; cleanup?.(); };
  }, [root, enabled]);
}
