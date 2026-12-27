import gsap from 'gsap';
import { bend, count, drop, lift, resolve, stageParts } from './stage';

const TILT = [-5, 4, 3, -6, -4, 5];

/** Six messages pile up. Five are answered, one goes to the coach. Once, about 8 seconds. */
export function hero(root: HTMLElement, done: () => void) {
  const p = stageParts(root);
  const tl = gsap.timeline({ paused: true, onComplete: done });

  p.dms.forEach((dm, i) => {
    const at = 0.4 + i * 0.45;
    const land = at + 0.36;
    const force = i + 1;
    drop(tl, dm, TILT[i], at);
    count(tl, p, i + 1, land);
    bend(tl, p, i + 1, land);
    // Every landing knocks the phone harder than the one before.
    tl.to(p.phone, {
      keyframes: { x: [0, -force, force * 0.8, -force * 0.4, 0], y: [0, force * 0.9, -force * 0.3, 0, 0], rotation: [0, -force * 0.25, force * 0.2, 0, 0] },
      duration: 0.3, ease: 'none',
    }, land);
    // Earlier messages feel the weight.
    if (i) tl.to(p.dms.slice(0, i), { keyframes: { y: [0, 3, 0] }, duration: 0.2, ease: 'power1.out' }, land);
  });

  // Full: a steady shake, then it stops as the first answer goes out.
  tl.to(p.phone, { keyframes: { x: [0, -2.5, 2.5, 0], rotation: [0, -0.7, 0.7, 0] }, duration: 0.15, repeat: 3, ease: 'none' }, 3.08);

  for (let i = 0; i < 5; i++) {
    const land = resolve(tl, p, p.dms[i], i, 3.7 + i * 0.5);
    count(tl, p, 5 - i, land);
    bend(tl, p, 5 - i, land);
  }

  // The last one is not for the AI: it turns yellow, waits a beat, then goes to the coach's row.
  const land = resolve(tl, p, p.dms[5], 5, 6.2, 0.55);
  bend(tl, p, 0, land);
  tl.to(p.calm, { opacity: 1, duration: 0.2, ease: 'none' }, land);
  tl.to(p.counts[1], { color: '#0B0D0C', duration: 0.01 }, land);
  lift(tl, p, 6.95);
  return tl;
}
