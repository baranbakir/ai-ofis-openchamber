import { EventHub } from '../../ai-ofis/src/server/hub.ts';
import type { OfficeEvent } from '../../ai-ofis/src/shared/events.ts';
import { REFRESH_MS, type Push, type Snapshot } from './feed.ts';
import { EVENT_TYPES, OfficeTranslator, sessionOf, type OpenCodeEvent, type RoomEvent, type SessionInfo } from './translate.ts';

const ROOM_LIMIT = 40;
/** Olaylar bu süre biriktirilip tek iletiyle gönderilir; OpenChamber saniyede 30 ileti kabul eder. */
const BATCH_MS = 100;

/** Bir kök oturumun ofisi: güncel hal ve henüz panele itilmemiş olaylar. */
class Room {
  readonly hub = new EventHub();
  seq = 0;
  pending: OfficeEvent[] = [];
  /** Bu ana kadar bakan bir panel var sayılır. */
  watchedUntil = 0;

  push(event: OfficeEvent): void {
    if (!this.hub.submit(event).ok) return;
    this.seq++;
    this.pending.push(event);
  }
}

/** OpenChamber'ın salt okunur OpenCode bağlantısı. */
export interface OpenCodeReader {
  /** Yanıt 404 ise null. */
  get(path: string): Promise<unknown>;
  /** Akış bitene ya da kopana kadar sürer. */
  events(types: readonly string[], onOpen: () => void, onEvent: (e: OpenCodeEvent) => void): Promise<void>;
}

/** OpenCode olaylarını izler ve her kök oturumun ofisini panellere sunar. */
export class OfficeService {
  private translator = new OfficeTranslator();
  private rooms = new Map<string, Room>();
  private reader: OpenCodeReader;
  private emit: (push: Push) => void;
  /** Olaylar sırayla işlenir; bilinmeyen oturum sorulurken arkadan gelenler bekler. */
  private queue: Promise<void> = Promise.resolve();
  /** En son hareket eden ofis; oturum açık değilken panel onu gösterir. */
  private latest = '';
  private latestWatchedUntil = 0;
  private timer: NodeJS.Timeout | null = null;
  private live = false;
  private readonly boot = Date.now().toString(36);
  private ready: Promise<void>;
  private markReady!: () => void;

  constructor(reader: OpenCodeReader, emit: (push: Push) => void) {
    this.reader = reader;
    this.emit = emit;
    this.ready = new Promise((resolve) => { this.markReady = resolve; });
  }

  async run(): Promise<never> {
    for (let wait = 500; ;) {
      const began = Date.now();
      try {
        await this.reader.events(EVENT_TYPES, () => { this.setLive(true); void this.enqueue(() => this.sync()); }, (e) => void this.enqueue(() => this.handle(e)));
      } catch (error) { console.error(`OpenCode olay akışı koptu: ${(error as Error).message}`); }
      this.setLive(false);
      this.markReady();
      // OpenChamber akışı boyut sınırında kapatır; uzun sürmüş akış hemen yenilenir.
      wait = Date.now() - began > 10_000 ? 500 : Math.min(wait * 2, 10_000);
      await new Promise((r) => setTimeout(r, wait));
    }
  }

  /** `session` boşsa en son hareket eden ofis. */
  async snapshot(session: string): Promise<Snapshot> {
    await Promise.race([this.ready, new Promise((r) => setTimeout(r, 3000))]);
    if (session) await this.enqueue(() => this.resolve(session));
    const id = session ? this.translator.rootOf(session) : this.latest;
    this.flush(); // Özetin içindeki olaylar yeni bakana ayrıca itilmesin.
    const room = this.rooms.get(id), until = Date.now() + 2 * REFRESH_MS;
    if (room) room.watchedUntil = until;
    if (!session) this.latestWatchedUntil = until;
    return { stream: this.nameOf(id), live: this.live, seq: room?.seq ?? 0, events: room?.hub.current() ?? [] };
  }

  private nameOf(id: string): string { return `${this.boot}:${id}`; }

  private setLive(live: boolean): void {
    this.live = live;
    for (const [id, room] of this.rooms) if (room.watchedUntil > Date.now()) this.emit({ stream: this.nameOf(id), live, from: room.seq - room.pending.length, events: room.pending.splice(0) });
  }

  private flush(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    const now = Date.now();
    for (const [id, room] of this.rooms) {
      const events = room.pending.splice(0);
      if (!events.length || !(room.watchedUntil > now || (id === this.latest && this.latestWatchedUntil > now))) continue;
      this.emit({ stream: this.nameOf(id), live: this.live, from: room.seq - events.length, events });
    }
  }

  private enqueue(job: () => Promise<void> | void): Promise<void> {
    return this.queue = this.queue.then(job).catch((error: Error) => console.error(error.message));
  }

  private async sync(): Promise<void> {
    try {
      const active = Object.keys(dataOf(await this.reader.get('/api/session/active')));
      for (const id of active) await this.resolve(id);
      this.publish(this.translator.sync(new Set(active)));
    } finally { this.markReady(); }
  }

  private async handle(e: OpenCodeEvent): Promise<void> {
    const id = sessionOf(e);
    if (!id) return;
    if (e.type === 'session.created') await this.link({ ...e.data, id } as SessionInfo);
    else if (e.type !== 'session.deleted') await this.resolve(id);
    const out = this.translator.translate(e);
    this.publish(out);
    if (e.type === 'session.deleted' && this.rooms.has(id)) this.drop(id);
  }

  /** Olayı görülmemiş oturumu ve üstlerini OpenCode'dan öğrenir. */
  private async resolve(id: string): Promise<void> {
    if (this.translator.knows(id)) return;
    const reply = await this.reader.get(`/api/session/${encodeURIComponent(id)}`);
    if (reply) await this.link({ ...dataOf(reply), id } as SessionInfo);
  }

  private async link(info: SessionInfo): Promise<void> {
    if (info.parentID) await this.resolve(info.parentID);
    this.publish(this.translator.link(info));
  }

  private publish(events: RoomEvent[]): void {
    for (const { room: id, event } of events) {
      let room = this.rooms.get(id);
      if (!room) this.rooms.set(id, room = new Room());
      room.push(event);
      if (event.type !== 'session_start' || !this.latest) this.latest = id;
    }
    if (events.length) this.timer ??= setTimeout(() => this.flush(), BATCH_MS);
    for (const [id, room] of this.rooms) {
      if (this.rooms.size <= ROOM_LIMIT) break;
      if (room.watchedUntil < Date.now() && id !== this.latest) this.drop(id);
    }
  }

  private drop(id: string): void {
    this.flush();
    this.rooms.delete(id);
    this.translator.forget(id);
    if (this.latest === id) this.latest = [...this.rooms.keys()].at(-1) ?? '';
  }
}

function dataOf(reply: unknown): Record<string, unknown> {
  return ((reply as { data?: unknown } | null)?.data ?? {}) as Record<string, unknown>;
}
