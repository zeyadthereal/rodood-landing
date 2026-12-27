/**
 * Privacy and Terms. Both are drafts: there is no legal text here yet.
 * When the approved text is ready, put each paragraph in `body`
 * and change `draft` to false. The final build stops while any `draft` is true.
 */
export const legal = {
  privacy: {
    draft: true,
    ar: { title: 'سياسة الخصوصية', body: ['الصفحة دي لسه مسودة، والنص النهائي لسه ماتكتبش.'] },
    en: { title: 'Privacy policy', body: ['This page is a draft. The final text has not been written yet.'] },
  },
  terms: {
    draft: true,
    ar: { title: 'الشروط', body: ['الصفحة دي لسه مسودة، والنص النهائي لسه ماتكتبش.'] },
    en: { title: 'Terms', body: ['This page is a draft. The final text has not been written yet.'] },
  },
};
export type LegalPage = keyof typeof legal;
