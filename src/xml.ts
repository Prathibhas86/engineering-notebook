export function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}
export function xml(body: string, type = 'application/xml') {
  return new Response('<?xml version="1.0" encoding="UTF-8"?>' + body, {
    headers: { 'Content-Type': type + '; charset=utf-8' },
  });
}
