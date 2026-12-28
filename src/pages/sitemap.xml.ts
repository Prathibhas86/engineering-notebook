import type { APIRoute } from 'astro';
import { published, url } from '../posts';
import { categories, slug } from '../categories';
import { escapeXml, xml } from '../xml';
export const GET: APIRoute = async ({ site }) => {
  const paths = [
    '',
    'about/',
    'articles/',
    ...categories.map((c) => 'articles/' + slug(c) + '/'),
    ...(await published()).map((post) => 'blog/' + post.id + '/'),
  ];
  return xml(
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((path) => `<url><loc>${escapeXml(new URL(url(path), site).href)}</loc></url>`).join('')}</urlset>`,
  );
};
