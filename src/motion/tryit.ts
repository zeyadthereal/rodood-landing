import gsap from 'gsap';

type Exchange = { el: HTMLElement; asked: HTMLElement; dots: HTMLElement; reply: HTMLElement; tag: HTMLElement | null };

/** Fixed examples only: nothing is sent anywhere. */
export function tryIt(root: HTMLElement) {
  const picks = [...root.querySelectorAll<HTMLButtonElement>('[data-pick]')];
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const chat = root.querySelector<HTMLElement>('[data-chat]')!;
  const halt = root.querySelector<HTMLElement>('[data-halt]')!;
  const list: Exchange[] = [...root.querySelectorAll<HTMLElement>('[data-exchange]')].map((el) => ({
    el,
    asked: el.querySelector('[data-asked]')!,
    dots: el.querySelector('[data-dots]')!,
    reply: el.querySelector('[data-reply]')!,
    tag: el.querySelector('[data-tag]'),
  }));
  let current = 0;
  let scene: gsap.core.Timeline | null = null;
  let ctx: gsap.Context | null = null;

  const clear = () => { scene = null; ctx?.revert(); ctx = null; };

  const show = (i: number) => {
    clear();
    current = i;
    chat.classList.toggle('is-halted', !!list[i].tag);
    list.forEach((x, n) => x.el.classList.toggle('is-on', n === i));
    picks.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
  };

  const pop = { opacity: 0, y: 16, scale: 0.94 };
  const popped = { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: 'back.out(1.9)' };

  const play = (i: number) => {
    show(i);
    chat.classList.remove('is-halted'); // the timeline turns the screen yellow at the right moment
    const x = list[i];
    ctx = gsap.context(() => {
      const tl = gsap.timeline();
      const dot = x.dots.children;
      const typing = (at: number, loops: number) => {
        tl.set(x.dots, { visibility: 'visible' }, at);
        tl.fromTo(x.dots, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'back.out(2)', transformOrigin: '100% 100%' }, at);
        tl.fromTo(dot, { opacity: 0.25, y: 0 }, { opacity: 1, y: -4, duration: 0.2, repeat: loops, yoyo: true, stagger: 0.1, ease: 'sine.inOut' }, at);
      };
      if (!x.tag) {
        tl.fromTo(x.asked, { ...pop, transformOrigin: '0% 100%' }, popped, 0);
        tl.set(x.reply, { opacity: 0 }, 0);
        typing(0.35, 3);
        tl.set(x.dots, { visibility: 'hidden' }, 1.2);
        tl.fromTo(x.reply, { ...pop, transformOrigin: '100% 0%' }, { ...popped, immediateRender: false }, 1.2);
      } else {
        // The question starts where every follower message starts, on the other side of the chat.
        const across = -(x.el.offsetWidth - x.asked.offsetWidth);
        const hand = x.reply.querySelector('[data-hand]');
        const text = x.reply.querySelector('[data-halt-text]');
        tl.set([hand, text, x.tag], { opacity: 0 }, 0);
        tl.fromTo(x.asked, { ...pop, x: across, transformOrigin: '0% 100%' }, { ...popped, x: across }, 0);
        typing(0.35, 2);
        // Stop: the dots freeze and are knocked away, the phone jolts, the screen changes.
        tl.to(x.dots, { x: 70, rotation: 24, opacity: 0, duration: 0.25, ease: 'power2.in' }, 1.02);
        tl.to(halt, { opacity: 1, duration: 0.12, ease: 'none' }, 1.0);
        tl.to(chat, { keyframes: { x: [0, -9, 7, -4, 2, 0], rotation: [0, -0.8, 0.6, -0.3, 0, 0] }, duration: 0.42, ease: 'none' }, 1.0);
        tl.fromTo(hand, { opacity: 0, y: 90, scale: 0.6, rotation: -14 }, { opacity: 1, y: 0, scale: 1, rotation: 0, duration: 0.34, ease: 'back.out(2.4)', transformOrigin: '50% 100%', immediateRender: false }, 1.0);
        tl.fromTo(text, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.22, ease: 'back.out(2)', immediateRender: false }, 1.24);
        // Hand over: the question crosses to the coach's side and is tagged.
        tl.to(x.asked, { x: 0, duration: 0.6, ease: 'power3.inOut' }, 1.6);
        tl.fromTo(x.tag, { opacity: 0, scale: 1.7, rotation: 8 }, { opacity: 1, scale: 1, rotation: -4, duration: 0.24, ease: 'power3.in', immediateRender: false }, 2.08);
      }
      scene = tl;
    });
  };

  const moving = () => document.documentElement.classList.contains('moving');
  const say = (i: number) => { status.textContent = ''; setTimeout(() => { if (current === i) status.textContent = list[i].reply.textContent!.replace(/\s+/g, ' ').trim(); }, moving() ? 1300 : 50); };

  picks.forEach((b, i) => b.addEventListener('click', () => { moving() ? play(i) : show(i); say(i); }));

  return {
    intro: () => play(current),
    pause: () => scene?.pause(),
    resume: () => scene?.play(),
    settle: () => show(current),
  };
}
