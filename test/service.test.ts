import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, test } from 'node:test';
import type { Push, Snapshot } from '../src/feed.ts';

// Derlenmiş servisi, OpenChamber'ın verdiği ortamla ve sahte bir OpenCode ile çalıştırır.
const TOKEN = 'deneme';
let streams: http.ServerResponse[] = [];
let active: Record<string, unknown> = {};
const seen: string[] = [];
const pushes: Push[] = [];
const sessions: Record<string, unknown> = {
  ses_kok: { id: 'ses_kok', title: 'Kök iş' },
  ses_alt: { id: 'ses_alt', parentID: 'ses_kok', title: 'Alt iş', agent: 'explore' },
};
const upstream = http.createServer((req, res) => {
  const url = new URL(req.url!, 'http://x');
  if (req.headers.authorization !== `Bearer ${TOKEN}`) { res.writeHead(401).end(); return; }
  if (url.pathname === '/api/event') { seen.push(...url.searchParams.getAll('types')); streams.push(res.writeHead(200, { 'content-type': 'text/event-stream' })); res.write(': merhaba\n\n'); return; }
  if (req.method === 'POST') { // OpenChamber'ın servisten gelen çağrıları alan ucu.
    let body = '';
    req.on('data', (c) => { body += c; }).on('end', () => {
      const call = JSON.parse(body);
      if (call.method === 'panels.emit') pushes.push(call.input.data);
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ ok: true, result: { delivered: true }, delivered: true }));
    });
    return;
  }
  const id = url.pathname.split('/').pop()!;
  const data = id === 'active' ? active : sessions[id];
  res.writeHead(data ? 200 : 404).end(JSON.stringify({ data }));
});
const send = (type: string, data: object) => streams.at(-1)!.write(`data: ${JSON.stringify({ type, data })}\n\n`);
let base = '', child: ReturnType<typeof spawn>;
const get = async (path: string, token = TOKEN) => fetch(base + path, { headers: { Authorization: `Bearer ${token}` } });
const feed = async (session: string) => (await (await get(`/akis?session=${session}`)).json()) as Snapshot;
const until = async (ok: () => unknown) => { for (let i = 0; i < 100; i++) { if (await ok()) return; await new Promise((r) => setTimeout(r, 50)); } throw new Error('beklenen olmadı'); };

before(async () => {
  active = { ses_kok: { type: 'running' }, ses_alt: { type: 'running' } };
  await new Promise<void>((r) => upstream.listen(0, '127.0.0.1', r));
  const probe = http.createServer().listen(0, '127.0.0.1');
  await new Promise((r) => probe.once('listening', r));
  const port = (probe.address() as AddressInfo).port;
  await new Promise((r) => probe.close(r));
  base = `http://127.0.0.1:${port}`;
  const up = `http://127.0.0.1:${(upstream.address() as AddressInfo).port}`;
  child = spawn(process.execPath, ['service/main.js'], { stdio: ['ignore', 'inherit', 'ignore'], env: { ...process.env, OPENCHAMBER_SERVICE_PORT: String(port), OPENCHAMBER_SERVICE_TOKEN: TOKEN, OPENCHAMBER_OPENCODE_URL: up, OPENCHAMBER_HOST_CALLBACK_URL: up } });
  await until(async () => (await get('/health').catch(() => null))?.ok);
});
after(() => { child.kill(); upstream.closeAllConnections(); upstream.close(); });

test('yetkisiz istek reddedilir', async () => { assert.equal((await get('/akis', 'yanlis')).status, 401); });

test('çalışan oturum özetle gelir, yeni olaylar sırayla itilir', async () => {
  const first = await feed('ses_alt'); // Alt oturum açıkken kök oturumun ofisi gösterilir.
  assert.ok(first.live);
  assert.equal(first.events[0].type, 'session_start');
  assert.ok(first.events.some((e) => e.type === 'agent_spawn' && e.id === 'ses_alt'));
  assert.ok(seen.includes('permission.asked') && !seen.includes('session.text.delta'));
  assert.equal(pushes.length, 0); // Kimse bakmazken ileti gönderilmez.
  send('session.execution.succeeded', { sessionID: 'ses_alt' });
  await until(() => pushes.length);
  assert.equal(pushes[0].stream, first.stream);
  assert.equal(pushes[0].from, first.seq);
  assert.ok(pushes[0].events.some((e) => e.type === 'agent_state' && e.state === 'coffee_break'));
  assert.equal((await feed('ses_kok')).seq, pushes.reduce((n, p) => n + p.events.length, first.seq));
});

test('akış kopunca yeniden bağlanır ve kaçırılan bitişi yakalar', async () => {
  const before = streams.length;
  active = {};
  streams.at(-1)!.end();
  await until(() => pushes.some((p) => !p.live)); // Panel kopukluğu görür.
  await until(() => streams.length > before);
  await until(async () => (await feed('ses_kok')).events.some((e) => e.type === 'manager_state' && e.state === 'idle'));
});

test('silinen ve bilinmeyen oturum boş ofis verir', async () => {
  sessions.ses_kok = undefined;
  send('session.deleted', { sessionID: 'ses_kok' });
  await until(async () => (await feed('ses_kok')).events.length === 0);
  assert.deepEqual((await feed('ses_yok')).events, []);
});

test('panel OpenChamber kum havuzunda çalışacak biçimde derlenmiştir', () => {
  const html = readFileSync('panel/index.html', 'utf8');
  assert.doesNotMatch(html, /type="module"|https?:/);
  assert.doesNotMatch(readFileSync('panel/main.js', 'utf8').slice(0, 200), /^import /);
});
