import type { APIRoute } from 'astro';
import { published, url } from '../posts';
import { escapeXml as escape, xml } from '../xml';
export const GET: APIRoute = async ({ site }) => {
  const items = (await published()).map(({ data, id }) => {
    const link = escape(new URL(url('blog/' + id + '/'), site).href);
    return `<item><title>${escape(data.title)}</title><description>${escape(data.description)}</description><link>${link}</link><guid>${link}</guid><category>${escape(data.category)}</category><pubDate>${data.pubDate.toUTCString()}</pubDate></item>`;
  });
  return xml(
    `<rss version="2.0"><channel><title>The Engineering Notebook</title><description>Software engineering and agentic AI</description><link>${escape(new URL(url(), site).href)}</link>${items.join('')}</channel></rss>`,
    'application/rss+xml',
  );
};
