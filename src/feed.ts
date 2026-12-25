import type { OfficeEvent } from '../../ai-ofis/src/shared/events.ts';

/**
 * Panel güncel hali bir kez ister (`GET /akis`), sonrası servisten itilir. İstek açık tutulmaz:
 * tarayıcı sunucu başına 6 bağlantı açar ve OpenChamber arayüzü bunları kendisi kullanır.
 */
export const FEED_PATH = '/akis';
export const TOPIC = 'ofis';
/** Panel bu aralıkla yeniden sorar: servisi ayakta tutar, kaçan iletiyi yakalar. */
export const REFRESH_MS = 60_000;

interface State {
  /** Ofisin kimliği; servis yeniden başlayınca da değişir. */
  stream: string;
  /** OpenCode olay akışı şu an açık mı? */
  live: boolean;
}
/** `events`, `seq` numaralı olaya kadarki halin özeti. */
export interface Snapshot extends State { seq: number; events: OfficeEvent[] }
/** `events`, `from` numaralı olaydan sonra gelenler. */
export interface Push extends State { from: number; events: OfficeEvent[] }
