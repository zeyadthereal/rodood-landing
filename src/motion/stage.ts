import gsap from 'gsap';

/** Parts of one gym scene, and the moves both scenes share. */
export function stageParts(root: HTMLElement) {
  const $ = gsap.utils.selector(root);
  const rows = $('.row').map((row) => ({
    row: row as HTMLElement,
    lit: row.querySelectorAll('[data-lit]'),
    tick: row.querySelector('[data-tick]')!,
  }));
  const counts = $('[data-count]');
  return {
    phone: $('[data-phone]')[0] as HTMLElement,
    arms: $('[data-arms]')[0],
    left: $('[data-plates="left"]')[0],
    right: $('[data-plates="right"]')[0],
    tally: $('[data-tally]')[0],
    calm: $('[data-calm]')[0],
    dms: $('[data-dm]') as HTMLElement[],
    rows,
    counts,
    screen: $('.phone-screen')[0] as HTMLElement,
  };
}
export type Parts = ReturnType<typeof stageParts>;

export const LIFT = -252;

/** Changes the number in the badge. */
export const count = (tl: gsap.core.Timeline, p: Parts, n: number, at: number) =>
  tl.set(p.counts, { opacity: (i: number) => (i === n ? 1 : 0) }, at);

/** Bends the bar: more waiting messages, more bend. */
export function bend(tl: gsap.core.Timeline, p: Parts, load: number, at: number) {
  const deg = load * 1.7;
  tl.to(p.left, { rotation: -deg, duration: 0.45, ease: 'back.out(2.5)', overwrite: 'auto' }, at);
  tl.to(p.right, { rotation: deg, duration: 0.45, ease: 'back.out(2.5)', overwrite: 'auto' }, at);
}

/** A message falls with weight, squashes as it lands, and settles. */
export function drop(tl: gsap.core.Timeline, dm: HTMLElement, tilt: number, at: number) {
  tl.set(dm, { autoAlpha: 1, transformOrigin: '50% 100%' }, at);
  tl.fromTo(dm, { y: -300, rotation: tilt > 0 ? -16 : 18 }, { y: 0, rotation: tilt, duration: 0.36, ease: 'power2.in' }, at);
  tl.fromTo(dm, { opacity: 0 }, { opacity: 1, duration: 0.12, ease: 'none' }, at);
  tl.to(dm, { scaleX: 1.07, scaleY: 0.8, duration: 0.07, ease: 'power1.out' }, at + 0.36);
  tl.to(dm, { scaleX: 1, scaleY: 1, duration: 0.24, ease: 'back.out(3)' }, at + 0.43);
}

/** The message turns into its reply, then goes to its own row on the phone. Returns when it lands. */
export function resolve(tl: gsap.core.Timeline, p: Parts, dm: HTMLElement, row: number, at: number, hold = 0.24) {
  const ask = dm.querySelector<HTMLElement>('[data-ask]')!;
  const answer = dm.querySelector<HTMLElement>('[data-answer]')!;
  const fly = at + hold;
  const land = fly + 0.36;
  const to = p.rows[row];
  // Positions inside the scene, so the desktop scale does not matter.
  const x = p.phone.offsetLeft + p.phone.offsetWidth / 2 - (dm.offsetLeft + answer.offsetWidth / 2);
  const y = p.phone.offsetTop + p.screen.offsetTop + to.row.offsetTop - p.screen.offsetTop + to.row.offsetHeight / 2 - (dm.offsetTop + dm.offsetHeight / 2);
  tl.set(dm, { transformOrigin: `${answer.offsetWidth / 2}px 50%` }, at);
  tl.to(ask, { opacity: 0, duration: 0.1, ease: 'none' }, at);
  tl.to(answer, { opacity: 1, duration: 0.1, ease: 'none' }, at);
  tl.fromTo(dm, { scale: 0.92 }, { scale: 1.08, duration: 0.2, ease: 'back.out(3)', immediateRender: false }, at);
  tl.to(dm, { x, y, scale: 0.22, rotation: 0, duration: 0.36, ease: 'power2.in' }, fly);
  tl.to(dm, { autoAlpha: 0, duration: 0.08, ease: 'none' }, land - 0.06);
  tl.to(to.lit, { opacity: 1, duration: 0.18, ease: 'none' }, land - 0.04);
  tl.fromTo(to.tick, { opacity: 0, scale: 0.2, rotation: -30 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.28, ease: 'back.out(3)' }, land - 0.04);
  return land;
}

/** The bar goes overhead and the tally rises. The scene is still after this. */
export function lift(tl: gsap.core.Timeline, p: Parts, at: number) {
  tl.fromTo(p.arms, { y: 0 }, { y: LIFT, duration: 1.1, ease: 'power3.inOut' }, at);
  tl.fromTo(p.tally, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, at + 0.65);
}
