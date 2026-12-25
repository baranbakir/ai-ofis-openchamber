import { known, setLang } from '../../ai-ofis/src/shared/i18n.ts';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parseEvent, type OfficeEvent } from '../../ai-ofis/src/shared/events.ts';
import { Director } from '../../ai-ofis/src/webview/simulation/director.ts';
import { OfficeTranslator, type OpenCodeEvent, type RoomEvent } from '../src/translate.ts';

/** OpenCode 2.5.1'den kaydedilmiş üç oturum: iki subagent, reddedilen izin, yanıtlanan soru. */
const recorded = readFileSync(new URL('./opencode-2.5.1.jsonl', import.meta.url), 'utf8').trim().split('\n').map((l) => JSON.parse(l) as OpenCodeEvent);

function play(events: OpenCodeEvent[], t = new OfficeTranslator()): RoomEvent[] {
  return events.flatMap((e) => {
    const linked = e.type === 'session.created' ? t.link({ ...e.data, id: String(e.data.sessionID) }) : [];
    return [...linked, ...t.translate(e)];
  });
}
const rooms = Map.groupBy(play(recorded), (r) => r.room);
const roomWith = (label: string) => [...rooms.values()].map((r) => r.map((x) => x.event)).find((r) => r.some((e) => e.type === 'manager_state' && e.label === label))!;
const count = (list: OfficeEvent[], type: string) => list.filter((e) => e.type === type).length;
const ev = (type: string, data: Record<string, unknown>): OpenCodeEvent => ({ type, data });

test('her kök oturum ayrı ofis olur ve tüm olaylar şemaya uyar', () => {
  assert.equal(rooms.size, 3);
  for (const list of rooms.values()) for (const { event } of list) assert.deepEqual(parseEvent(event).ok, true, JSON.stringify(event));
});

test('iki subagent, komutlar ve arşiv doğru çevrilir', () => {
  const list = roomWith('ANA denemesi');
  assert.equal(count(list, 'agent_spawn'), 2);
  assert.equal(count(list, 'task_delegate'), 2);
  const bash = list.filter((e) => e.type === 'tool_bash');
  assert.equal(bash.filter((e) => e.status === 'running').length, 3);
  assert.deepEqual(bash.filter((e) => e.status !== 'running').map((e) => e.status).sort(), ['done', 'done', 'error']);
  assert.ok(list.some((e) => e.type === 'knowledge_archive' && e.title === 'not.md'));
  assert.equal(list.filter((e) => e.type === 'agent_state' && e.state === 'coffee_break').length, 2);
  assert.deepEqual(list.at(-1), { type: 'manager_state', state: 'idle', label: 'Yanıt hazır' });
});

test('izin ve soru karar kartı açar, sonuçlanınca kapanır', () => {
  for (const [label, title] of [['IZIN denemesi', /İzin gerekli: shell/], ['SORU denemesi', /Hangi renk/]] as const) {
    const d = new Director();
    let seen = '';
    for (const e of roomWith(label)) { d.apply(e); if (d.decision) seen = d.decision.title; }
    assert.match(seen, title);
    assert.equal(d.decision, null);
    assert.equal(d.managerState, 'idle');
  }
});

test('subagent izin beklerken müdürün işi karar kartını kapatmaz', () => {
  const t = new OfficeTranslator();
  t.link({ id: 'ses_kok' }); t.link({ id: 'ses_alt', parentID: 'ses_kok', title: 'Alt' });
  const d = new Director();
  const send = (e: OpenCodeEvent) => { for (const r of t.translate(e)) d.apply(r.event); };
  send(ev('permission.asked', { sessionID: 'ses_alt', id: 'per_1', action: 'shell', resources: ['curl x'] }));
  send(ev('permission.asked', { sessionID: 'ses_alt', id: 'per_2', action: 'edit', resources: ['a.ts'] }));
  send(ev('session.execution.succeeded', { sessionID: 'ses_kok' }));
  assert.match(d.decision!.title, /edit/);
  send(ev('permission.replied', { sessionID: 'ses_alt', requestID: 'per_2', reply: 'once' }));
  assert.match(d.decision!.title, /shell/);
  send(ev('permission.replied', { sessionID: 'ses_alt', requestID: 'per_1', reply: 'once' }));
  assert.equal(d.decision, null);
  assert.equal(d.managerState, 'idle');
});

test('sonradan bağlanınca çalışanlar gelir, kaçırılan bitişler kapanır', () => {
  const t = new OfficeTranslator();
  t.link({ id: 'ses_kok', title: 'İş' }); t.link({ id: 'ses_alt', parentID: 'ses_kok', title: 'Alt', agent: 'explore' });
  const first = t.sync(new Set(['ses_kok', 'ses_alt'])).map((r) => r.event);
  assert.ok(first.some((e) => e.type === 'agent_spawn' && e.department === 'research'));
  t.translate(ev('session.tool.called', { sessionID: 'ses_alt', id: 'c1', input: { command: 'npm test' } }));
  const second = t.sync(new Set(['ses_kok'])).map((r) => r.event);
  assert.ok(second.some((e) => e.type === 'tool_bash' && e.status === 'error'));
  assert.ok(second.some((e) => e.type === 'agent_state' && e.state === 'coffee_break'));
  assert.equal(second.some((e) => e.type === 'manager_state'), false);
});

test('alt ajanın alt ajanı aynı ofiste, görevi kendi üstünden alır; MCP aracı sunucuyu tetikler', () => {
  const t = new OfficeTranslator();
  t.link({ id: 'ses_a' }); t.link({ id: 'ses_b', parentID: 'ses_a', title: 'B' }); t.link({ id: 'ses_c', parentID: 'ses_b', title: 'C' });
  const out = t.translate(ev('session.execution.started', { sessionID: 'ses_c' }));
  assert.ok(out.every((r) => r.room === 'ses_a'));
  assert.ok(out.some(({ event: e }) => e.type === 'task_delegate' && e.fromId === 'ses_b'));
  t.translate(ev('session.tool.input.started', { sessionID: 'ses_c', id: 'x', name: 'github_list_issues' }));
  assert.ok(t.translate(ev('session.tool.called', { sessionID: 'ses_c', id: 'x', input: {} })).some(({ event: e }) => e.type === 'tool_system' && e.label === 'github'));
});

test('servisin yazdığı her sabit metnin İngilizcesi vardır', () => {
  const source = fs.readFileSync(new URL('../src/translate.ts', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/ .*/g, '');
  const texts = [...source.matchAll(/'([^'\n]*)'|`([^`$\n]*)/g)].map((m) => (m[1] ?? m[2]).trim()).filter((s) => /[çğıöşüÇĞİÖŞÜ]/.test(s));
  assert.ok(texts.length > 15);
  setLang('en');
  try { for (const s of [...texts, 'Durduruldu', 'Bitti', 'Beceri:']) assert.notEqual(known(s), s, `İngilizcesi yok: ${s}`); } finally { setLang('tr'); }
});
