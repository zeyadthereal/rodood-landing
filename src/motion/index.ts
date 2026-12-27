import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { hero } from './hero';
import { final } from './final';
import { losses, small, steps, whileVisible } from './scroll';
import { tryIt } from './tryit';

gsap.registerPlugin(ScrollTrigger);
// Phone browsers, Instagram's included, resize the page when their bars hide.
ScrollTrigger.config({ ignoreMobileResize: true });

const html = document.documentElement;
const dir = html.dir === 'rtl' ? -1 : 1;
const $ = (s: string) => document.querySelector<HTMLElement>(s)!;
const chat = tryIt($('[data-try]'));
const KEY = 'rodood-motion';

let mm: gsap.MatchMedia | null = null;
const seen = { try: false, final: false };

function start() {
  mm = gsap.matchMedia();
  mm.add({ phone: '(max-width: 899.98px)', desktop: '(min-width: 900px)', reduced: '(prefers-reduced-motion: reduce)' }, (ctx) => {
    if (ctx.conditions!.reduced) {
      html.classList.remove('moving');
      chat.settle();
      return;
    }
    html.classList.add('moving');

    if (!html.classList.contains('hero-done')) {
      const scene = hero($('.stage-hero'), () => html.classList.add('hero-done'));
      whileVisible($('[data-hero]'), 'top bottom', () => scene.play(), () => scene.pause());
    }

    losses($('[data-losses]'));

    whileVisible($('[data-chat]'), 'top 72%', () => { if (seen.try) chat.resume(); else { seen.try = true; chat.intro(); } }, chat.pause);

    steps($('[data-steps]'), dir);
    small(dir);

    if (!seen.final) {
      const scene = final($('.stage-final'));
      scene.eventCallback('onComplete', () => { seen.final = true; });
      whileVisible($('.stage-final'), ctx.conditions!.desktop ? 'top 45%' : 'top 62%', () => scene.play(), () => scene.pause());
    }
    return () => chat.settle();
  });
}

function stop() {
  mm?.revert();
  mm = null;
  html.classList.remove('moving');
  chat.settle();
}

const remember = (value: string | null) => {
  try { value ? localStorage.setItem(KEY, value) : localStorage.removeItem(KEY); } catch { /* storage may be blocked */ }
};

$('[data-motion-button]').addEventListener('click', () => {
  if (html.classList.contains('moving')) {
    stop();
    remember('off');
  } else {
    remember(null);
    html.classList.remove('hero-done');
    seen.try = seen.final = false;
    html.classList.add('moving');
    start();
  }
});

$('[data-glide]').addEventListener('click', (event) => {
  event.preventDefault();
  $('#try').scrollIntoView({ behavior: html.classList.contains('moving') ? 'smooth' : 'auto', block: 'start' });
  history.replaceState(null, '', '#try');
});

// Questions: the first is open in the page. Wide screens have room for all of them.
const questions = [...document.querySelectorAll<HTMLDetailsElement>('[data-question]')];
if (matchMedia('(min-width: 900px)').matches) questions.forEach((d) => { d.open = true; });
questions.forEach((d) => d.addEventListener('toggle', () => { if (mm) ScrollTrigger.refresh(); }));

html.dataset.ready = 'true';
html.classList.add('js');
if (html.classList.contains('moving')) start();
document.fonts?.ready.then(() => { if (mm) ScrollTrigger.refresh(); });
