import { settings } from '../settings';
import { publishedLegal } from '../legal';
import { copy, type Lang } from '../copy';

export const isPreview = process.env.PREVIEW === '1';
export const origin = settings.siteUrl.startsWith('https://') ? settings.siteUrl.replace(/\/$/, '') : 'https://preview.invalid';
export const url = (path: string) => origin + path;
export const path = (lang: Lang, page = '') => (lang === 'en' ? '/en/' : '/') + (page ? page + '/' : '');
const digits = /^\d+$/.test(settings.whatsapp) ? settings.whatsapp : '';
/** The same WhatsApp chat, with nothing written in advance. */
export const chatUrl = `https://wa.me/${digits}`;
export const bookUrl = (lang: Lang) => {
  return `https://wa.me/${digits}?text=${encodeURIComponent(copy[lang].bookMessage)}`;
};
export const pages = ['', ...publishedLegal];
