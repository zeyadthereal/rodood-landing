import gsap from 'gsap';
import { count, drop, bend, lift, resolve, stageParts } from './stage';

/** One last message lands, gets answered, and everything goes still. */
export function final(root: HTMLElement) {
  const p = stageParts(root);
  gsap.set(p.arms, { y: 0 });
  gsap.set([p.tally, p.calm, ...Array.from(p.rows[0].lit), p.rows[0].tick], { opacity: 0 });
  gsap.set(p.counts, { opacity: (i: number) => (i === 1 ? 1 : 0), color: '#fff' });
  const tl = gsap.timeline({ paused: true });
  drop(tl, p.dms[0], -4, 0.1);
  count(tl, p, 2, 0.46);
  bend(tl, p, 2, 0.46);
  const land = resolve(tl, p, p.dms[0], 0, 1.0, 0.4);
  count(tl, p, 1, land);
  bend(tl, p, 0, land);
  tl.to(p.calm, { opacity: 1, duration: 0.2, ease: 'none' }, land);
  tl.set(p.counts[1], { color: '#0B0D0C' }, land);
  lift(tl, p, land + 0.1);
  return tl;
}
