import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const all = (root: ParentNode, s: string) => [...root.querySelectorAll<HTMLElement>(s)];

/** The scale tips one way, then the other, and levels when rodood.ai lands on it. */
export function losses(root: HTMLElement) {
  const scale = root.querySelector('.scale')!;
  const beam = root.querySelector('[data-beam]');
  const face = root.querySelector('.scale .kettlebell');
  gsap.set(beam, { rotation: 0 });
  gsap.timeline({ defaults: { ease: 'sine.inOut' }, scrollTrigger: { trigger: scale, start: 'top 88%', end: 'center 38%', scrub: 0.5 } })
    .fromTo(beam, { rotation: 0 }, { rotation: -10, duration: 1 }, 0)
    .to(beam, { rotation: 10, duration: 1.6 }, 1)
    .to(beam, { rotation: -6, duration: 1.3 }, 2.6)
    .fromTo(root.querySelector('[data-arrival]'), { opacity: 0, y: -64, scale: 1.25 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'power2.in' }, 3.3)
    .to(beam, { rotation: 0, duration: 0.7, ease: 'back.out(2.2)' }, 4.2)
    .fromTo(face, { y: 0 }, { keyframes: { y: [0, 7, 0] }, duration: 0.5, ease: 'none' }, 4.2)
    .fromTo(root.querySelector('.sad'), { opacity: 1 }, { opacity: 0, duration: 0.15, ease: 'none' }, 4.3)
    .fromTo(root.querySelector('.happy'), { opacity: 0 }, { opacity: 1, duration: 0.15, ease: 'none' }, 4.3)
    .to({}, { duration: 0.4 });
}

/** One plate rolls down through the three steps. Each medal rolls in as the plate reaches it. */
export function steps(root: HTMLElement, dir: number) {
  const track = root.querySelector<HTMLElement>('[data-track]')!;
  const roller = root.querySelector('[data-roller]');
  const discs = all(root, '[data-disc]');
  const medals = all(root, '[data-medal]');
  const line = '62%';
  gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: track, start: `top ${line}`, end: `bottom ${line}`, scrub: 0.4, invalidateOnRefresh: true } })
    .fromTo(root.querySelector('[data-line]'), { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0)
    .fromTo(roller, { y: () => -track.offsetHeight }, { y: 0, duration: 1 }, 0)
    .fromTo(roller, { rotation: 0 }, { rotation: () => (dir * track.offsetHeight) / 1.6, duration: 1 }, 0);
  gsap.set(discs, { opacity: (i: number) => (i ? 0 : 1) });
  medals.forEach((medal, i) => {
    const far = () => medal.offsetWidth * 1.35 || 124;
    gsap.fromTo(medal, { x: () => -dir * far(), rotation: -dir * 150, opacity: 0 }, {
      x: 0, rotation: 0, opacity: 1, ease: 'power1.out',
      scrollTrigger: { trigger: medal.parentElement!, start: 'top 82%', end: `center ${line}`, scrub: 0.4, invalidateOnRefresh: true },
    });
    if (i) gsap.fromTo(discs[i], { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: medal.parentElement!, start: 'top 66%', end: `center ${line}`, scrub: 0.2 } });
  });
}

/** Small, quick, once. Text is never hidden for these except short labels. */
export function small(dir: number) {
  const once = (trigger: Element | null, start = 'top 78%') => ({ trigger, start, once: true });
  const q = (s: string) => document.querySelector(s);

  gsap.from('[data-voices] > *', { x: (i: number) => (i % 2 ? 60 : -60), scale: 0.7, opacity: 0, duration: 0.4, stagger: 0.12, ease: 'back.out(1.8)', scrollTrigger: once(q('[data-voices]')) });

  gsap.timeline({ scrollTrigger: once(q('[data-call]')) })
    .from('[data-call] .kettlebell', { keyframes: { y: [0, -34, 0, -12, 0], rotation: [0, -7 * dir, 0, 4 * dir, 0] }, duration: 0.65, ease: 'none' }, 0)
    .from('[data-hey]', { scale: 0.4, opacity: 0, duration: 0.35, ease: 'back.out(2.2)', transformOrigin: dir > 0 ? '0% 100%' : '100% 100%' }, 0.25);

  gsap.timeline({ scrollTrigger: once(q('[data-sign]'), 'top 70%') })
    .from('[data-sign]', { rotation: -4.5, duration: 0.7, ease: 'elastic.out(1.1,0.45)', transformOrigin: dir > 0 ? '4% 4%' : '96% 4%' }, 0)
    .from('[data-tape]', { scale: 1.8, rotation: 10, opacity: 0, duration: 0.22, stagger: 0.11, ease: 'power3.in' }, 0.3);

  gsap.from('[data-handset]', { y: 90, duration: 0.6, ease: 'power3.out', scrollTrigger: once(q('[data-handset]'), 'top 88%') });
  gsap.from('[data-price]', { rotation: 9 * dir, duration: 0.7, ease: 'elastic.out(1.1,0.4)', transformOrigin: dir > 0 ? '6% 50%' : '94% 50%', scrollTrigger: once(q('[data-price]'), 'top 82%') });
}

/** Runs something while a section is on screen, and stops it when it is not. */
export const whileVisible = (trigger: Element, start: string, enter: () => void, leave: () => void) =>
  ScrollTrigger.create({ trigger, start, end: 'bottom top', onToggle: (self) => (self.isActive ? enter() : leave()) });
