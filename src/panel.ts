import '../../ai-ofis/src/webview/ui/style.css';
import { connectHost, type HostClient } from '@openchamber/sdk';
import { App } from '../../ai-ofis/src/webview/app.ts';
import type { LinkListener, OfficeSource } from '../../ai-ofis/src/webview/source.ts';
import { getLang, langOf, setLang, t } from '../../ai-ofis/src/shared/i18n.ts';
import type { HostMessage } from '../../ai-ofis/src/shared/events.ts';
import { FEED_PATH, REFRESH_MS, TOPIC, type Push, type Snapshot } from './feed.ts';

/** Ofisi OpenChamber'da açık olan oturuma bağlar. */
class OpenChamberSource implements OfficeSource {
  onSwitch: () => void = () => {};
  private host: HostClient;
  private onMessage: (m: HostMessage) => void = () => {};
  private onLink: LinkListener = () => {};
  private session = '';
  private stream = '';
  private seq = 0;
  /** Artınca süren istek kendini bırakır: oturum değişti, yenilendi ya da duraklatıldı. */
  private turn = 0;
  private wanted = false;
  /** Güncel hal beklenirken gelen iletiler; null ise bekleyen istek yok. */
  private early: Push[] | null = null;
  private timer = 0;

  constructor(host: HostClient) {
    this.host = host;
    host.onServiceEvent(({ topic, data }) => { if (topic === TOPIC && this.wanted) this.receive(data as unknown as Push); });
  }

  /** Yeni kurulan ofisi bağlar; izlenen bir oturum varsa güncel halini ona da verir. */
  attach(onMessage: (m: HostMessage) => void, onLink: LinkListener): this {
    this.onMessage = onMessage;
    this.onLink = onLink;
    onLink('connecting', t('OpenCode bekleniyor…'));
    this.requestSnapshot();
    return this;
  }

  /** Oturum yoksa servis en son hareket eden ofisi gösterir. */
  follow(session: string): void {
    if (this.wanted && session === this.session) return;
    this.session = session;
    this.wanted = true;
    void this.refresh();
  }

  toggle(): void {
    this.wanted = !this.wanted;
    if (this.wanted) { void this.refresh(); return; }
    this.turn++;
    clearTimeout(this.timer);
    this.onLink('off', t('Duraklatıldı'));
  }

  requestSnapshot(): void {
    this.stream = '';
    if (this.wanted) void this.refresh();
  }

  private async refresh(): Promise<void> {
    const turn = ++this.turn;
    clearTimeout(this.timer);
    this.early = [];
    for (let wait = 1000; turn === this.turn; wait = Math.min(wait * 2, 15_000)) {
      try {
        const { status, body } = await this.host.serviceRequest({ method: 'GET', path: FEED_PATH, query: { session: this.session } });
        if (turn !== this.turn) return;
        if (status !== 200) throw new Error(t('Servis HTTP {0} döndü', status));
        this.restore(JSON.parse(body) as Snapshot);
        this.timer = window.setTimeout(() => void this.refresh(), REFRESH_MS);
        return;
      } catch (error) {
        if (turn !== this.turn) return;
        const denied = (error as { code?: string }).code === 'NO_SERVICE';
        this.onLink('connecting', denied ? t('Settings → Extensions içinden izin verin') : t('Servise ulaşılamıyor, yeniden deneniyor'));
        await new Promise((r) => setTimeout(r, wait));
      }
    }
  }

  private restore(s: Snapshot): void {
    // Zaten bu haldeysek karakterleri yerinden oynatma.
    if (s.stream !== this.stream || s.seq !== this.seq) {
      if (s.stream !== this.stream) this.onSwitch();
      this.stream = s.stream;
      this.seq = s.seq;
      this.onMessage({ kind: 'snapshot', events: s.events });
    }
    this.showLive(s.live);
    const early = this.early ?? [];
    this.early = null;
    for (const push of early) this.receive(push);
  }

  private receive(push: Push): void {
    if (this.early) { this.early.push(push); return; }
    if (push.stream !== this.stream) {
      if (!this.session) void this.refresh(); // Başka bir ofis hareketlendi; onu göster.
      return;
    }
    if (push.from > this.seq) { void this.refresh(); return; } // Arada ileti kaçmış.
    for (const event of push.events.slice(this.seq - push.from)) this.onMessage({ kind: 'event', event });
    this.seq = Math.max(this.seq, push.from + push.events.length);
    this.showLive(push.live);
  }

  private showLive(live: boolean): void {
    this.onLink(live ? 'on' : 'connecting', live ? t('Canlı: {0}', 'OpenChamber') : t('OpenCode bekleniyor…'));
  }
}

const root = document.getElementById('app')!;
const host = connectHost();
const source = new OpenChamberSource(host);
let app: App | null = null;
let mode = '';
source.onSwitch = () => app?.clear();

host.onReady((ready) => {
  open(ready.locale);
  // Kullanıcının ofiste seçtiği tema, OpenChamber'ınki değişene kadar kalır.
  if (ready.theme.mode !== mode) app!.setTheme((mode = ready.theme.mode) === 'dark' ? 'night' : 'day', true);
  source.follow(ready.session?.id ?? '');
});
host.onSession((session) => { if (app) source.follow(session?.id ?? ''); });
host.onLocale?.((locale) => { if (app) open(locale); });

/** Ofisi OpenChamber'ın dilinde kurar; dil değiştiyse yeniden kurar. Panel sayfası yenilenemez, OpenChamber bağlantısı kopar. */
function open(locale: string | undefined): void {
  const lang = langOf(locale ?? navigator.language);
  if (app && lang === getLang()) return;
  setLang(lang);
  app?.dispose();
  try {
    app = new App(root, (onMessage, onLink) => source.attach(onMessage, onLink));
    if (mode) app.setTheme(mode === 'dark' ? 'night' : 'day', true);
    app.start();
  } catch (error) {
    root.className = 'fatal';
    root.textContent = `${t('AI Ofis açılamadı')}: ${(error as Error).message}`;
    throw error;
  }
}
