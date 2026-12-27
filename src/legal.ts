/**
 * Privacy and Terms. Neither has approved text yet, so both are switched off:
 * no page, no footer link and nothing in the sitemap.
 * To add one: put each approved paragraph in `body`, then set `published: true` and `draft: false`.
 * The final build stops if a published page is still a draft.
 */
export const legal = {
  privacy: {
    published: false,
    draft: true,
    ar: { title: 'سياسة الخصوصية', body: ['الصفحة دي لسه مسودة، والنص النهائي لسه ماتكتبش.'] },
    en: { title: 'Privacy policy', body: ['This page is a draft. The final text has not been written yet.'] },
  },
  terms: {
    published: false,
    draft: true,
    ar: { title: 'الشروط', body: ['الصفحة دي لسه مسودة، والنص النهائي لسه ماتكتبش.'] },
    en: { title: 'Terms', body: ['This page is a draft. The final text has not been written yet.'] },
  },
};
export type LegalPage = keyof typeof legal;
export const publishedLegal = (Object.keys(legal) as LegalPage[]).filter((page) => legal[page].published);
