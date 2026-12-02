'use client';
import { useEffect, type RefObject } from 'react';
import type { ThemeId } from '../lib/data';

const breathingContour = 'M73 32C152 14 193 13 257 26S416 17 450 63S443 193 464 257S483 439 424 526S283 571 216 581S91 578 45 521S25 411 20 335S17 194 42 121S58 24 73 32Z';

export function useInvitationMotion(root: RefObject<HTMLElement | null>, enabled: boolean, theme: ThemeId) {
  useEffect(() => {
    if (!root.current || !enabled) return;
    let disposed = false;
    let cleanup: (() => void) | undefined;
    Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
      if (disposed || !root.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const element = root.current;
      const context = gsap.context(() => {
        const media = gsap.matchMedia();
        cleanup = () => media.revert();
        media.add({ desktop: '(min-width: 768px)', mobile: '(max-width: 767px)', reduce: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
          if (conditions?.reduce) { element.dataset.motion = 'reduced'; return; }
          const mobile = conditions?.mobile;
          if (element.getBoundingClientRect().top >= 0) {
            gsap.from('.cover-title', { y: 35, opacity: .3, duration: .8, ease: 'power3.out' });
            gsap.from('.hero-photo-wrap', { scale: .87, rotation: theme === 'party' ? -12 : 5, duration: 1.1, ease: 'power3.out' });
          }
          const cover = element.querySelector('.invitation-cover');
          gsap.timeline({ scrollTrigger: { trigger: cover, start: 'top top', end: '75% top', scrub: .4, invalidateOnRefresh: true } })
            .to('.cover-letter', { x: (i: number) => (i % 2 ? 1 : -1) * (mobile ? 16 : 38), y: (i: number) => -30 - (i % 3) * 20, rotation: (i: number) => (i % 2 ? 1 : -1) * 15, opacity: 0, filter: 'blur(5px)', stagger: .018, ease: 'none' }, 0)
            .to('.hero-photo-wrap', { y: mobile ? -30 : -75, scale: .92, opacity: .15, filter: 'blur(6px)', ease: 'none' }, 0)
            .to('.cover-ornament', { x: (i: number) => (i % 2 ? 85 : -85), y: -65, rotation: 70, opacity: 0, ease: 'none' }, 0);
          const scenes = element.querySelectorAll<HTMLElement>('.invitation-cover, .story-scene, .countdown-scene, .theme-interlude, .date-scene, .finale-scene');
          const ambient = new Map<HTMLElement, ReturnType<typeof gsap.timeline>>();
          const visible = new Set<HTMLElement>();
          scenes.forEach(scene => {
            scene.dataset.ambient = 'paused';
            if (scene !== cover) gsap.fromTo(scene.querySelectorAll('.assembly-piece'), { y: mobile ? 32 : 60, rotation: (i: number) => i % 2 ? 4 : -4, scale: .96 }, { y: 0, rotation: (_i: number, target: HTMLElement) => Number(target.dataset.tilt || 0), scale: 1, stagger: .07, ease: 'none', scrollTrigger: { trigger: scene, start: 'top 95%', end: 'top 32%', scrub: .4, invalidateOnRefresh: true } });
            const timeline = gsap.timeline({ repeat: -1, yoyo: true, paused: true });
            const contour = scene.querySelectorAll('.liquid-contour');
            const noise = scene.querySelectorAll('.edge-noise');
            const displacement = scene.querySelectorAll('.photo-displacement');
            if (contour.length) timeline.to(contour, { attr: { d: breathingContour }, duration: 5.5, ease: 'sine.inOut' }, 0);
            if (noise.length) timeline.to(noise, { attr: { baseFrequency: '.012 .034' }, duration: 5.5, ease: 'sine.inOut' }, 0);
            if (displacement.length) timeline.to(displacement, { attr: { scale: 16 }, duration: 5.5, ease: 'sine.inOut' }, 0);
            ambient.set(scene, timeline);
          });
          const sync = () => scenes.forEach(scene => {
            const running = visible.has(scene) && !document.hidden;
            scene.dataset.ambient = running ? 'running' : 'paused';
            ambient.get(scene)?.paused(!running);
          });
          const observer = new IntersectionObserver(entries => { entries.forEach(entry => { if (entry.isIntersecting) visible.add(entry.target as HTMLElement); else visible.delete(entry.target as HTMLElement); }); sync(); }, { rootMargin: '80px', threshold: .01 });
          scenes.forEach(scene => observer.observe(scene));
          document.addEventListener('visibilitychange', sync);
          const portrait = element.querySelector('.portrait-assembly');
          gsap.fromTo(portrait, { y: mobile ? 45 : 80, rotation: -8, scale: .88, filter: 'blur(5px)' }, { y: 0, rotation: 0, scale: 1, filter: 'blur(0px)', ease: 'none', scrollTrigger: { trigger: portrait, start: 'top 95%', end: 'center 62%', scrub: .35 } });
          gsap.to('.portrait-dissolve', { y: -35, scale: .94, rotation: 7, filter: 'blur(7px)', opacity: .2, ease: 'none', scrollTrigger: { trigger: portrait, start: 'bottom 30%', end: 'bottom top', scrub: .4 } });
          element.dataset.motion = 'ready';
          return () => { observer.disconnect(); document.removeEventListener('visibilitychange', sync); scenes.forEach(scene => { scene.dataset.ambient = 'paused'; }); };
        });
      }, element);
      const mediaCleanup = cleanup;
      const refresh = () => ScrollTrigger.refresh();
      const images = Array.from(element.querySelectorAll('img'));
      images.forEach(img => img.addEventListener('load', refresh));
      document.fonts.ready.then(() => { if (!disposed) refresh(); });
      cleanup = () => { images.forEach(img => img.removeEventListener('load', refresh)); mediaCleanup?.(); context.revert(); };
    }).catch(error => { cleanup?.(); if (root.current) root.current.dataset.motion = 'fallback'; if (process.env.NODE_ENV === 'development') console.warn('Candela motion fallback:', error); });
    return () => { disposed = true; cleanup?.(); };
  }, [root, enabled, theme]);
}
