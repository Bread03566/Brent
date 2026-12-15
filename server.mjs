import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { DatabaseSync } from 'node:sqlite';
import rsvp from './birthday-rsvp-99556/dist/server/index.js';

const publicFiles = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/album.css', ['album.css', 'text/css; charset=utf-8']],
  ['/album.js', ['album.js', 'text/javascript; charset=utf-8']],
  ['/photos.js', ['photos.js', 'text/javascript; charset=utf-8']],
  ['/music.mp3', ['music.mp3', 'audio/mpeg']],
  ['/qr-church.svg', ['qr-church.svg', 'image/svg+xml; charset=utf-8']],
  ['/qr-reception.svg', ['qr-reception.svg', 'image/svg+xml; charset=utf-8']],
]);
const root = new URL('./', import.meta.url);
const schema = await readFile(new URL('birthday-rsvp-99556/drizzle/0000_replies.sql', root), 'utf8');
const database = new DatabaseSync(process.env.RSVP_DATABASE || new URL('replies.sqlite', root));
database.exec(schema.replace('CREATE TABLE replies', 'CREATE TABLE IF NOT EXISTS replies'));

// Match the D1 binding consumed by the supplied guest form.
const env = {
  DB: {
    prepare(sql) {
      const statement = database.prepare(sql);
      return { bind: (...values) => ({ run: () => statement.run(...values) }) };
    },
  },
};

async function handle(request) {
  const url = new URL(request.url, 'http://localhost');
  if (url.pathname === '/rsvp' || url.pathname === '/rsvp/' || url.pathname === '/rsvp/index.html') {
    if (request.method === 'GET' || request.method === 'HEAD') {
      const bytes = await readFile(new URL('rsvp/index.html', root));
      return new Response(request.method === 'HEAD' ? null : bytes, {
        headers: { 'content-type': 'text/html; charset=utf-8', 'content-length': String(bytes.length) },
      });
    }
    const options = { method: request.method, headers: request.headers };
    if (request.method === 'POST') {
      const chunks = [];
      let size = 0;
      for await (const chunk of request) {
        size += chunk.length;
        if (size > 16384) return new Response('Form is too large', { status: 413 });
        chunks.push(chunk);
      }
      options.body = Buffer.concat(chunks);
    }
    return rsvp.fetch(new Request(url, options), env);
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method unavailable', { status: 405 });
  }
  if (url.pathname === '/favicon.ico') {
    return new Response(null, { status: 204 });
  }
  const assetMatch = /^\/assets\/[\w.-]+\.(webp|png|svg)$/i.exec(url.pathname);
  const assetMime = assetMatch && ({
    webp: 'image/webp',
    png: 'image/png',
    svg: 'image/svg+xml; charset=utf-8',
  })[assetMatch[1].toLowerCase()];
  const asset = publicFiles.get(url.pathname) ||
    (/^\/photos\/[\w.-]+\.webp$/i.test(url.pathname) ? [url.pathname.slice(1), 'image/webp'] : null) ||
    (assetMatch ? [url.pathname.slice(1), assetMime] : null);
  if (!asset) return new Response('Page unavailable', { status: 404 });
  const bytes = await readFile(new URL(asset[0], root));
  const range = request.headers.range;
  if (range && /^bytes=\d*-\d*$/.test(range)) {
    const [rawStart, rawEnd] = range.slice(6).split('-');
    const start = rawStart ? Number(rawStart) : 0;
    const end = rawEnd ? Math.min(Number(rawEnd), bytes.length - 1) : bytes.length - 1;
    if (start >= 0 && start <= end && end < bytes.length) {
      const slice = bytes.subarray(start, end + 1);
      return new Response(request.method === 'HEAD' ? null : slice, {
        status: 206,
        headers: {
          'content-type': asset[1],
          'content-length': String(slice.length),
          'content-range': `bytes ${start}-${end}/${bytes.length}`,
          'accept-ranges': 'bytes',
        },
      });
    }
  }
  return new Response(request.method === 'HEAD' ? null : bytes, {
    headers: {
      'content-type': asset[1],
      'content-length': String(bytes.length),
      'accept-ranges': 'bytes',
    },
  });
}

const server = createServer(async (request, response) => {
  try {
    const result = await handle(request);
    response.writeHead(result.status, Object.fromEntries(result.headers));
    response.end(Buffer.from(await result.arrayBuffer()));
  } catch (error) {
    const missing = error.code === 'ENOENT';
    if (!missing) console.error(error.message);
    response.writeHead(missing ? 404 : 500, { 'content-type': 'text/plain; charset=utf-8' });
    response.end(missing ? 'Page unavailable' : 'Unable to complete your request');
  }
});
server.listen(Number(process.env.PORT || 3000), process.env.HOST || '127.0.0.1', () => {
  const { address, port } = server.address();
  console.log(`Birthday album listening at http://${address}:${port}`);
});
