import { department } from '../../ai-ofis/plugin/scripts/translate.mjs';
import type { OfficeEvent } from '../../ai-ofis/src/shared/events.ts';

/** OpenCode olayının kullandığımız kadarı. Alanlar dışarıdan geldiği için okurken denetlenir. */
export interface OpenCodeEvent { type: string; data: Record<string, unknown> }
export interface SessionInfo { id: string; parentID?: string; title?: string; agent?: string }
export interface RoomEvent { room: string; event: OfficeEvent }

/** Servisin dinlediği olaylar. Metin parçaları gibi sık gelenler bilerek yoktur. */
export const EVENT_TYPES = [
  'session.created', 'session.deleted', 'session.renamed', 'session.inbox.enqueued',
  'session.execution.started', 'session.execution.succeeded', 'session.execution.failed', 'session.execution.interrupted',
  'session.reasoning.started', 'session.reasoning.ended',
  'session.tool.input.started', 'session.tool.called', 'session.tool.success', 'session.tool.failed',
  'session.compaction.started', 'session.compaction.ended', 'session.compaction.failed',
  'permission.asked', 'permission.replied', 'form.created', 'form.replied', 'form.cancelled',
] as const;

const LABELS: Record<string, string> = {
  read: 'Okuyor:', write: 'Yazıyor:', edit: 'Düzenliyor:', patch: 'Düzenliyor:', apply_patch: 'Düzenliyor:', grep: 'Arıyor:', glob: 'Dosya arıyor:',
  webfetch: 'Sayfa okuyor:', websearch: 'Web araması:', skill: 'Beceri:', execute: 'Betik çalıştırıyor:',
};

interface Tool { name: string; input: Record<string, unknown> }
interface Session extends SessionInfo {
  busy: boolean;
  thinking: boolean;
  /** Ofise tanıtıldı mı? */
  shown: boolean;
  tools: Map<string, Tool>;
}

/**
 * OpenCode olaylarını ofis olaylarına çevirir. Her kök oturum bir ofistir (room);
 * alt oturumlar o ofisin personelidir.
 */
export class OfficeTranslator {
  private sessions = new Map<string, Session>();
  /** Ofis -> yanıt bekleyen izin ve sorular. */
  private asks = new Map<string, Map<string, { session: string; event: OfficeEvent }>>();
  /** Karar beklenirken tutulan müdür durumu; hemen gönderilse karar kartını kapatırdı. */
  private held = new Map<string, OfficeEvent>();
  private out: RoomEvent[] = [];

  knows(id: string): boolean { return this.sessions.has(id); }

  /** Oturumu tanıtır. Üst oturumu bilinmiyorsa önce o tanıtılmalıdır. */
  link(info: SessionInfo): RoomEvent[] {
    return this.collect(() => {
      if (this.sessions.has(info.id)) return;
      const session: Session = { ...info, busy: false, thinking: false, shown: false, tools: new Map() };
      this.sessions.set(info.id, session);
      if (!info.parentID) {
        session.shown = true;
        this.emit(session, { type: 'session_start', id: info.id, title: info.title || 'Yeni oturum' });
      }
    });
  }

  rootOf(id: string): string {
    let session = this.sessions.get(id);
    // Bozuk bir zincir sonsuz döngüye sokmasın.
    for (let i = 0; session?.parentID && i < 50; i++) { id = session.parentID; session = this.sessions.get(id); }
    return id;
  }

  /** Bağlantı kurulunca, kaçırılan başlangıç ve bitişleri çalışan oturumların listesiyle eşitler. */
  sync(active: ReadonlySet<string>): RoomEvent[] {
    return this.collect(() => {
      for (const session of [...this.sessions.values()]) {
        if (active.has(session.id)) this.started(session);
        else if (session.busy) this.ended(session, 'Bitti');
      }
    });
  }

  translate(e: OpenCodeEvent): RoomEvent[] {
    return this.collect(() => {
      const session = this.sessions.get(sessionOf(e) ?? '');
      if (session) this.apply(session, e.type, e.data);
    });
  }

  /** Ofisi ve personelini unutur. */
  forget(room: string): void {
    for (const id of [...this.sessions.keys()].filter((id) => this.rootOf(id) === room)) this.sessions.delete(id);
    this.asks.delete(room);
    this.held.delete(room);
  }

  private apply(s: Session, type: string, data: Record<string, unknown>): void {
    const root = !s.parentID;
    switch (type) {
      case 'session.created': if (!root) this.show(s); break;
      case 'session.deleted':
        if (root) this.emit(s, { type: 'session_end', id: s.id, summary: 'Oturum silindi' });
        else if (s.shown) this.emit(s, { type: 'agent_state', id: s.id, state: 'idle' });
        break;
      case 'session.renamed':
        s.title = text(data.title);
        if (root && s.title) this.emit(s, { type: 'session_title', title: s.title });
        break;
      case 'session.inbox.enqueued': {
        const item = record(data.item);
        // Subagent sonuçları da kuyruğa düşer; onlar kullanıcı isteği değildir.
        if (!root || item.type !== 'user') break;
        s.busy = true;
        this.emit(s, { type: 'manager_state', state: 'planning', label: short(record(item.payload).text, 90) || 'Yeni istek' });
        break;
      }
      case 'session.execution.started': this.started(s); break;
      case 'session.execution.succeeded': this.ended(s, root ? 'Yanıt hazır' : 'Görev bitti, mola'); break;
      case 'session.execution.failed': this.ended(s, 'Hata ile durdu'); break;
      case 'session.execution.interrupted': this.ended(s, 'Durduruldu'); break;
      case 'session.reasoning.started': this.started(s); this.think(s, true); break;
      case 'session.reasoning.ended': this.think(s, false); break;
      case 'session.compaction.started': this.emit(s, { type: 'thinking', targetId: 'tech', active: true, summary: 'Bağlam sıkıştırılıyor' }); break;
      case 'session.compaction.ended': case 'session.compaction.failed': this.emit(s, { type: 'thinking', targetId: 'tech', active: false }); break;
      case 'session.tool.input.started': s.tools.set(text(data.id), { name: text(data.name), input: {} }); break;
      case 'session.tool.called': this.called(s, text(data.id), record(data.input)); break;
      case 'session.tool.success': case 'session.tool.failed': this.finished(s, text(data.id), type.endsWith('failed'), data); break;
      case 'permission.asked': {
        const what = [data.action, ...(Array.isArray(data.resources) ? data.resources : [])].map(text);
        this.ask(s, text(data.id), { type: 'decision_required', title: `İzin gerekli: ${what[0]}`, summary: short(text(data.message) || what.slice(1).join(', '), 300) });
        break;
      }
      case 'permission.replied': this.answered(s, text(data.requestID), data.reply === 'reject' ? 'Reddedildi, devam' : 'Yanıt alındı, devam'); break;
      case 'form.created': {
        const form = record(data.form), field = record(Array.isArray(form.fields) ? form.fields[0] : null);
        const options = Array.isArray(field.options) ? field.options.map((o) => text(record(o).label)) : [];
        this.ask(s, text(form.id), { type: 'decision_required', title: short(field.description || field.title || form.title, 240) || 'Yanıt bekleniyor', summary: options.join(' / ') });
        break;
      }
      case 'form.replied': this.answered(s, text(data.id), 'Yanıt alındı, devam'); break;
      case 'form.cancelled': this.answered(s, text(data.id), 'Soru kapatıldı, devam'); break;
    }
  }

  private started(s: Session): void {
    if (s.busy) return;
    s.busy = true;
    if (!s.parentID) { this.emit(s, { type: 'manager_state', state: 'planning', label: 'Çalışıyor' }); return; }
    this.show(s);
    this.emit(s, { type: 'agent_state', id: s.id, state: 'working', label: short(s.title, 90) || 'Çalışıyor' });
  }

  private ended(s: Session, label: string): void {
    s.busy = false;
    for (const [id, ask] of this.asks.get(this.rootOf(s.id)) ?? []) if (ask.session === s.id) this.answered(s, id, label);
    this.think(s, false);
    // Yarıda kesilen turda araçların bitiş olayı gelmeyebilir.
    for (const [id, tool] of s.tools) if (tool.name === 'shell' && tool.input.command) this.emit(s, { type: 'tool_bash', id: key(s, id), command: 'Yarıda kaldı', status: 'error' });
    s.tools.clear();
    if (!s.parentID) this.emit(s, { type: 'manager_state', state: 'idle', label });
    else if (s.shown) this.emit(s, { type: 'agent_state', id: s.id, state: 'coffee_break', label });
  }

  private show(s: Session): void {
    if (s.shown || !s.parentID) return;
    s.shown = true;
    const role = s.agent || 'subagent', title = s.title ?? '';
    this.emit(s, { type: 'agent_spawn', id: s.id, name: short(title, 26) || role, role, department: department(role, title) as 'dev' });
    if (title) this.emit(s, { type: 'task_delegate', fromId: this.sessions.get(s.parentID)?.parentID ? s.parentID : 'manager', toId: s.id, title });
  }

  private think(s: Session, active: boolean): void {
    if (s.thinking === active) return;
    s.thinking = active;
    const targetId = s.parentID ? s.id : 'manager';
    this.emit(s, active ? { type: 'thinking', targetId, active, summary: 'Düşünüyor' } : { type: 'thinking', targetId, active });
  }

  private called(s: Session, id: string, input: Record<string, unknown>): void {
    this.started(s);
    // Servis aracın ortasında başladıysa adı görülmemiştir; komut alanı kabuğu ele verir.
    const name = s.tools.get(id)?.name || (typeof input.command === 'string' ? 'shell' : 'araç');
    s.tools.set(id, { name, input });
    if (name === 'question') return; // Kartını form.created açar.
    if (name === 'subagent') {
      if (!s.parentID) this.emit(s, { type: 'manager_state', state: 'delegating', label: short(input.description, 90) || 'Görev dağıtılıyor' });
      return;
    }
    if (name === 'shell') this.emit(s, { type: 'tool_bash', id: key(s, id), command: short(input.command, 200) || 'shell', status: 'running' });
    const server = serverOf(name);
    if (server) this.emit(s, { type: 'tool_system', id: `mcp-${server}`, label: server, action: 'pulse' });
    const label = short(name === 'shell' ? input.description || input.command : `${LABELS[name] ?? name} ${subject(input)}`, 90);
    this.emit(s, s.parentID ? { type: 'agent_state', id: s.id, state: 'working', label } : { type: 'manager_state', state: 'planning', label });
  }

  private finished(s: Session, id: string, failed: boolean, data: Record<string, unknown>): void {
    const tool = s.tools.get(id);
    if (!tool) return;
    s.tools.delete(id);
    if (tool.name === 'shell') {
      // Sıfırdan farklı çıkış kodu OpenCode'da başarılı araç sonucudur; ofiste hatadır.
      const exit = record(data.metadata).exit;
      this.emit(s, { type: 'tool_bash', id: key(s, id), command: short(tool.input.command, 200), status: failed || (typeof exit === 'number' && exit !== 0) ? 'error' : 'done' });
    }
    const file = basename(tool.input.path);
    if (tool.name === 'write' && !failed && /\.(md|mdx|txt|rst|adoc)$/i.test(file)) {
      this.emit(s, { type: 'knowledge_archive', id: s.parentID ? s.id : key(s, id), title: file });
    }
  }

  private ask(s: Session, id: string, event: OfficeEvent): void {
    const room = this.rootOf(s.id);
    let open = this.asks.get(room);
    if (!open) this.asks.set(room, open = new Map());
    open.set(id, { session: s.id, event });
    this.emit(s, event);
  }

  /** Karar kartı, bekleyen son soru da yanıtlanınca kalkar. */
  private answered(s: Session, id: string, label: string): void {
    const room = this.rootOf(s.id), open = this.asks.get(room);
    if (!open?.delete(id)) return;
    const next = [...open.values()].at(-1);
    if (next) { this.emit(s, next.event); return; }
    const state = this.held.get(room) ?? { type: 'manager_state', state: 'planning', label };
    this.held.delete(room);
    this.emit(s, state);
  }

  private emit(s: Session, event: OfficeEvent): void {
    const room = this.rootOf(s.id);
    if (event.type === 'manager_state' && this.asks.get(room)?.size) this.held.set(room, event);
    else this.out.push({ room, event });
  }

  private collect(run: () => void): RoomEvent[] {
    this.out = [];
    run();
    return this.out;
  }
}

export function sessionOf(e: OpenCodeEvent): string | null {
  const id = e.data.sessionID ?? record(e.data.form).sessionID;
  return typeof id === 'string' && id.startsWith('ses') ? id : null;
}

/** MCP araçları `sunucu_arac` biçiminde gelir; yerleşik araçlar tek sözcüktür. */
function serverOf(name: string): string | null {
  return name in LABELS || !name.includes('_') ? null : name.split('_')[0];
}

const key = (s: Session, id: string) => `${s.id.slice(-8)}-${id.slice(-60)}`;
const record = (v: unknown) => (typeof v === 'object' && v !== null ? v : {}) as Record<string, unknown>;
const text = (v: unknown) => (typeof v === 'string' ? v : '');
const basename = (v: unknown) => text(v).split(/[\\/]/).pop() ?? '';

function subject(input: Record<string, unknown>): string {
  return basename(input.path) || text(input.pattern ?? input.query ?? input.url ?? input.id ?? input.description);
}

function short(value: unknown, max: number): string {
  const clean = text(value).replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}
