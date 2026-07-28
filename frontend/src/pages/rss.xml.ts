import rss from '@astrojs/rss';
import { getPublishedArticles } from '../lib/public-api';

export async function GET(context: { site: URL | undefined }) {
  const articles = await getPublishedArticles();
  return rss({
    title: 'Satrya Pudja',
    description: 'Tulisan reflektif tentang filsafat, psikologi, dan kondisi manusia.',
    site: context.site ?? 'https://satryapudja.site',
    items: articles.map((article) => ({
      title: article.title,
      link: `/artikel/${article.slug}/`,
      pubDate: new Date(article.created_at),
      description: article.meta_description,
      categories: [article.category, ...article.tags],
    })),
  });
}
