import { getPublishedArticles } from '../lib/public-api';

export async function GET() {
  const articles = await getPublishedArticles();
  const lines = [
    '# Satrya Pudja',
    '',
    '> Tulisan reflektif tentang filsafat, psikologi, dan kondisi manusia.',
    '',
    '## Artikel',
    ...articles.map((article) => `- [${article.title}](https://satryapudja.site/artikel/${article.slug}/): ${article.meta_description}`),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
