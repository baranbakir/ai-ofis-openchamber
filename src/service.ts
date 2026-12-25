import http from 'node:http';
import { createServiceHost, type JsonValue } from '@openchamber/sdk';
import { FEED_PATH, TOPIC } from './feed.ts';
import { OfficeService, type OpenCodeReader } from './office.ts';
import type { OpenCodeEvent } from './translate.ts';

const port = Number(process.env.OPENCHAMBER_SERVICE_PORT);
const token = process.env.OPENCHAMBER_SERVICE_TOKEN;
const upstream = process.env.OPENCHAMBER_OPENCODE_URL;
if (!port || !token) throw new Error('OPENCHAMBER_SERVICE_PORT ve OPENCHAMBER_SERVICE_TOKEN gerekli.');
if (!upstream) throw new Error('OpenCode okuma izni verilmemiş (OPENCHAMBER_OPENCODE_URL yok).');

const headers = { Authorization: `Bearer ${token}` };

const reader: OpenCodeReader = {
  async get(path) {
    const res = await fetch(new URL(path, upstream), { headers, signal: AbortSignal.timeout(15_000) });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
    return res.json();
  },
  async events(types, onOpen, onEvent) {
    const url = new URL('/api/event', upstream);
    for (const type of types) url.searchParams.append('types', type);
    const res = await fetch(url, { headers: { ...headers, Accept: 'text/event-stream' } });
    if (!res.ok || !res.body) throw new Error(`/api/event: HTTP ${res.status}`);
    onOpen();
    let buffer = '';
    for await (const chunk of res.body.pipeThrough(new TextDecoderStream())) {
      buffer += chunk;
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop()!;
      for (const block of blocks) {
        const data = block.split(/\r?\n/).filter((l) => l.startsWith('data:')).map((l) => l.slice(5)).join('\n');
        if (!data) continue;
        const event = JSON.parse(data) as Partial<OpenCodeEvent>;
        if (typeof event.type === 'string' && event.data) onEvent(event as OpenCodeEvent);
      }
    }
  },
};

const host = createServiceHost({ env: process.env });
// Ulaşmayan ileti sıra numarasında boşluk bırakır; panel bunu görüp güncel hali yeniden ister.
const office = new OfficeService(reader, (push) => {
  host.emit(TOPIC, push as unknown as JsonValue).catch((e: Error) => console.error(`Panele iletilemedi: ${e.message}`));
});
void office.run();

http.createServer((req, res) => {
  const reply = (status: number, body: unknown) => res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
  if (req.headers.authorization !== `Bearer ${token}`) { reply(401, { error: 'yetkisiz' }); return; }
  const url = new URL(req.url ?? '/', 'http://127.0.0.1');
  if (req.method === 'GET' && url.pathname === '/health') { reply(200, { ok: true }); return; }
  if (req.method === 'GET' && url.pathname === FEED_PATH) {
    office.snapshot(url.searchParams.get('session') ?? '').then((r) => reply(200, r), (e: Error) => reply(500, { error: e.message }));
    return;
  }
  reply(404, { error: 'yok' });
}).listen(port, '127.0.0.1');
