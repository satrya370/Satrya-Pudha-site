export const CATEGORIES = {
  'Classical & Modern Philosophy': 'Filsafat Klasik & Modern',
  'Philosophy of Science': 'Filsafat Ilmu',
  'Psychological Opinion & Perspective': 'Opini & Perspektif Psikologi',
} as const;

export type CategoryName = keyof typeof CATEGORIES;

export function categorySlug(category: CategoryName): string {
  return category
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function categoryGloss(category: CategoryName): string {
  return CATEGORIES[category];
}

export function categoryFromSlug(slug: string): CategoryName | undefined {
  return (Object.keys(CATEGORIES) as CategoryName[]).find((category) => categorySlug(category) === slug);
}
