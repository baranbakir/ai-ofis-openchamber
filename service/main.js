// src/service.ts
import http from "node:http";

// node_modules/@openchamber/sdk/dist/scrollbar-style.js
var GUEST_SCROLLING_ATTRIBUTE = "data-oc-scrolling";
var GUEST_SCROLLBAR_CSS = `
:root {
  /* Quiet at rest like the app's own thumbs; hover gives a clear grab target. */
  --oc-scrollbar-thumb: color-mix(in srgb, var(--oc-muted, currentColor) 18%, transparent);
  --oc-scrollbar-thumb-hover: color-mix(in srgb, var(--oc-muted, currentColor) 36%, transparent);
  scrollbar-gutter: stable;
}
* {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
:hover, [${GUEST_SCROLLING_ATTRIBUTE}] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [${GUEST_SCROLLING_ATTRIBUTE}] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [${GUEST_SCROLLING_ATTRIBUTE}]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [${GUEST_SCROLLING_ATTRIBUTE}] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;
function installGuestScrollbarActivity(doc) {
  const root = doc.documentElement;
  if (root.hasAttribute("data-oc-scrollbar-activity"))
    return;
  root.setAttribute("data-oc-scrollbar-activity", "");
  const timers = /* @__PURE__ */ new WeakMap();
  doc.addEventListener("scroll", (event) => {
    const target = event.target === doc ? root : event.target;
    if (!(target instanceof Element))
      return;
    if (!target.hasAttribute("data-oc-scrolling"))
      target.setAttribute("data-oc-scrolling", "");
    const pending = timers.get(target);
    if (pending !== void 0)
      clearTimeout(pending);
    timers.set(target, setTimeout(() => {
      timers.delete(target);
      target.removeAttribute("data-oc-scrolling");
    }, 1e3));
  }, { capture: true, passive: true });
}
var GUEST_SCROLLBAR_SCRIPT = `(${installGuestScrollbarActivity.toString()})(document);`;

// node_modules/@openchamber/sdk/dist/manifest.js
var GUEST_PROVIDER_LOGO_BYTES_MAX = 1024 * 1024;
var TRACKER_URL_TOKENS = ["{id}", "{segment}", "{segments+}"];
var TRACKER_URL_TOKEN_SET = new Set(TRACKER_URL_TOKENS);

// node_modules/@openchamber/sdk/dist/session-events.js
var GUEST_SESSION_EVENT_TYPES = [
  "turn-finished",
  "turn-failed",
  "permission-asked",
  "question-asked",
  "turn-started",
  "session-created",
  "session-archived",
  "session-deleted"
];
var SESSION_EVENTS_IDLE_MS = 10 * 6e4;
var EVENT_TYPES = new Set(GUEST_SESSION_EVENT_TYPES);

// node_modules/@openchamber/sdk/dist/service-host.js
var SERVICE_HOST_PATH = "/service/call";
var OPENCHAMBER_HOST_CALLBACK_URL_ENV = "OPENCHAMBER_HOST_CALLBACK_URL";
var SERVICE_HOST_TIMEOUT_MS = 3e4;
var SERVICE_SCHEDULE_IDLE_MS = 10 * 6e4;
var MENTIONS_IDLE_MS = 10 * 6e4;
var ServiceHostError = class extends Error {
  code;
  status;
  constructor(message, code, status) {
    super(message);
    this.name = "ServiceHostError";
    this.code = code;
    this.status = status;
  }
};
var createServiceHost = ({ env }) => {
  const call = async (method, input) => {
    const base = env[OPENCHAMBER_HOST_CALLBACK_URL_ENV];
    const token2 = env.OPENCHAMBER_SERVICE_TOKEN;
    if (!base || !token2)
      throw new ServiceHostError("This service was not started by OpenChamber.", "HOST_UNAVAILABLE", 0);
    let response;
    try {
      response = await fetch(`${base.replace(/\/+$/, "")}${SERVICE_HOST_PATH}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token2}`, "Content-Type": "application/json" },
        body: JSON.stringify({ method, input }),
        signal: AbortSignal.timeout(SERVICE_HOST_TIMEOUT_MS)
      });
    } catch {
      throw new ServiceHostError("OpenChamber did not answer.", "HOST_UNAVAILABLE", 0);
    }
    const body = await response.json().catch(() => null);
    if (response.ok && body?.result !== void 0)
      return body.result;
    throw new ServiceHostError(body?.error?.message ?? `OpenChamber answered HTTP ${response.status}.`, body?.error?.code ?? "HOST_UNAVAILABLE", response.status);
  };
  return {
    sessions: {
      start: (input) => call("sessions.start", input),
      send: (sessionId, prompt) => call("sessions.send", { sessionId, prompt }),
      retry: (sessionId) => call("sessions.retry", { sessionId }),
      status: (sessionId) => call("sessions.status", { sessionId }),
      lastReply: (sessionId) => call("sessions.lastReply", { sessionId }),
      stop: (sessionId) => call("sessions.stop", { sessionId }),
      answerPermission: (sessionId, requestId, answer) => call("sessions.answerPermission", { sessionId, requestId, ...answer }),
      answerForm: (sessionId, formId, values, message) => call("sessions.answerForm", { sessionId, formId, values, ...message === void 0 ? {} : { message } })
    },
    setInstructions: (directory, text2) => call("instructions.set", { directory, text: text2 }),
    emit: (topic, data) => call("panels.emit", { topic, data }),
    readSettings: () => call("settings.read", {}).then(({ settings }) => settings),
    readLocale: () => call("locale.read", {}).then(({ locale }) => locale),
    opencodePlugin: {
      getOptions: () => call("opencodePlugin.getOptions", {}),
      setOptions: (options, update) => {
        const input = { options };
        if (update?.unset !== void 0)
          input.unset = update.unset;
        if (update?.replace !== void 0)
          input.replace = update.replace;
        return call("opencodePlugin.setOptions", input);
      }
    },
    needsConfiguration: (message) => call("status.set", { needsConfiguration: message }),
    setMark: (target, mark) => call("marks.set", { target, mark }),
    notify: (input) => call("notifications.send", input),
    providerAccounts: {
      list: () => call("providerAccounts.list", {}).then(({ providers }) => providers),
      activate: (input) => call("providerAccounts.activate", input)
    }
  };
};

// node_modules/@openchamber/sdk/dist/contract.js
var GUEST_FILE_STAT_KINDS = ["file", "directory", "other", "missing"];
var GUEST_GENERATE_LATE_KEEP_MS = 60 * 6e4;
var HOST_REQUEST_ERROR_CODES = [
  "HOST_UNAVAILABLE",
  "HOST_TIMEOUT",
  "HOST_REJECTED",
  "DISCONNECTED",
  "DISABLED",
  "BAD_PATH",
  "NO_INTEGRATION",
  "NO_SERVICE",
  "SERVICE_FAILED",
  "REQUEST_FAILED",
  "RESPONSE_TOO_LARGE",
  "NO_SESSION",
  "SESSION_BUSY",
  "NOT_GRANTED",
  "NO_DIRECTORY",
  "NOT_FOUND",
  "FILE_TOO_LARGE",
  "DENIED",
  "NO_MODEL",
  "MODEL_FAILED",
  "TOO_MANY_NOTIFICATIONS",
  "UNSUPPORTED"
];
var SERVICE_STATUS_VALUES = ["stopped", "starting", "ready", "failed"];
var hostRequestErrorCodeSet = new Set(HOST_REQUEST_ERROR_CODES);
var serviceStatusSet = new Set(SERVICE_STATUS_VALUES);
var fileStatKindSet = new Set(GUEST_FILE_STAT_KINDS);

// node_modules/@openchamber/sdk/dist/service-providers.js
var BROWSER_CONTROL_ACTIONS = [
  "browser.open",
  "browser.snapshot",
  "browser.click",
  "browser.type",
  "browser.select",
  "browser.scroll",
  "browser.back",
  "browser.forward",
  "browser.inspect",
  "browser.capture",
  "browser.resize",
  "browser.close"
];
var BROWSER_PROVIDER_IDLE_MS = 10 * 6e4;
var CONTROL_ACTIONS = new Set(BROWSER_CONTROL_ACTIONS);
var SOURCE_CONTROL_PROVIDER_IDLE_MS = 10 * 6e4;
var NOTIFICATIONS_PROVIDER_IDLE_MS = 10 * 6e4;
var TRACKER_PROVIDER_IDLE_MS = 10 * 6e4;
var QUOTA_PROVIDER_IDLE_MS = 10 * 6e4;

// node_modules/@openchamber/sdk/dist/service-surface.js
var SURFACE_CONTROLLERS = ["none", "agent", "user"];
var CONTROLLERS = new Set(SURFACE_CONTROLLERS);

// src/feed.ts
var FEED_PATH = "/akis";
var TOPIC = "ofis";
var REFRESH_MS = 6e4;

// ../ai-ofis/src/shared/events.ts
var MANAGER_ID = "manager";
var MANAGER_STATES = ["planning", "delegating", "waiting_decision", "idle"];
var AGENT_STATES = ["working", "thinking", "qa_review", "coffee_break", "library", "idle"];
var BASH_STATUSES = ["running", "done", "error"];
var SYSTEM_ACTIONS = ["add_server", "pulse", "remove_server"];
var DEPARTMENT_WORDS = [
  ["qa", /qa|test|denet|review|kalite|audit|security|güven/],
  ["design", /design|tasar|content|içerik|icerik|ui|ux|doc|yaz/],
  ["research", /research|araş|aras|plan|explore|analy|analiz/],
  ["dev", /dev|geliş|gelis|uygul|impl|code|kod|build|engineer/]
];
function normalizeDepartment(value) {
  const text2 = typeof value === "string" ? value.toLocaleLowerCase("tr") : "";
  return DEPARTMENT_WORDS.find(([, words]) => words.test(text2))?.[0] ?? "dev";
}
var FieldError = class extends Error {
};
function parseEvent(raw) {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { ok: false, error: "Olay bir JSON nesnesi olmal\u0131." };
  }
  const src = raw;
  const optional = (key2, max = 240) => {
    const v = src[key2];
    if (typeof v === "number") return String(v);
    if (typeof v !== "string") return void 0;
    const clean = v.replace(/\s+/g, " ").trim();
    if (!clean) return void 0;
    return clean.length > max ? clean.slice(0, max - 1) + "\u2026" : clean;
  };
  const required = (key2, max) => {
    const v = optional(key2, max);
    if (v === void 0) throw new FieldError(`"${key2}" alan\u0131 zorunlu.`);
    return v;
  };
  const oneOf = (key2, allowed) => {
    const v = src[key2];
    if (!allowed.includes(v)) throw new FieldError(`"${key2}" \u015Funlardan biri olmal\u0131: ${allowed.join(", ")}.`);
    return v;
  };
  try {
    return { ok: true, event: build() };
  } catch (e) {
    if (e instanceof FieldError) return { ok: false, error: `${String(src.type)}: ${e.message}` };
    throw e;
  }
  function build() {
    switch (src.type) {
      case "session_start":
        return { type: "session_start", id: optional("id"), title: optional("title") };
      case "session_title":
        return { type: "session_title", title: required("title") };
      case "session_end":
        return { type: "session_end", id: optional("id"), summary: optional("summary") };
      case "manager_state":
        return { type: "manager_state", state: oneOf("state", MANAGER_STATES), label: optional("label") };
      case "agent_spawn": {
        const id = required("id", 80);
        if (id === MANAGER_ID) throw new FieldError(`"${MANAGER_ID}" kimli\u011Fi M\xFCd\xFCr i\xE7in ayr\u0131lm\u0131\u015Ft\u0131r.`);
        const role = optional("role", 80) ?? "Subagent";
        return {
          type: "agent_spawn",
          id,
          role,
          name: optional("name", 40) ?? id,
          department: normalizeDepartment(src.department ?? role)
        };
      }
      case "agent_state":
        return { type: "agent_state", id: required("id", 80), state: oneOf("state", AGENT_STATES), label: optional("label") };
      case "task_delegate":
        return { type: "task_delegate", fromId: optional("fromId", 80) ?? MANAGER_ID, toId: required("toId", 80), title: required("title") };
      case "decision_required":
        return { type: "decision_required", title: required("title"), summary: optional("summary", 600) ?? "" };
      case "tool_bash": {
        const status = oneOf("status", BASH_STATUSES);
        return { type: "tool_bash", id: required("id", 80), status, command: status === "running" ? required("command") : optional("command") ?? "" };
      }
      case "tool_system":
        return { type: "tool_system", id: required("id", 80), label: optional("label", 80) ?? "Sunucu", action: oneOf("action", SYSTEM_ACTIONS) };
      case "thinking": {
        if (typeof src.active !== "boolean") throw new FieldError('"active" true ya da false olmal\u0131.');
        return { type: "thinking", targetId: optional("targetId", 80) ?? MANAGER_ID, active: src.active, summary: optional("summary") };
      }
      case "knowledge_archive":
        return { type: "knowledge_archive", id: required("id", 80), title: required("title") };
      default:
        throw new FieldError("bilinmeyen olay tipi.");
    }
  }
}

// ../ai-ofis/src/shared/snapshot.ts
var SessionSnapshot = class {
  entries = /* @__PURE__ */ new Map();
  apply(event) {
    switch (event.type) {
      case "session_start":
        this.entries.clear();
        this.put("session", event);
        break;
      case "session_title": {
        const start = this.entries.get("session");
        if (start?.type === "session_start") this.entries.set("session", { ...start, title: event.title });
        break;
      }
      case "session_end":
        for (const key2 of [...this.entries.keys()]) if (!key2.startsWith("server:")) this.entries.delete(key2);
        break;
      case "manager_state":
        if (event.state !== "waiting_decision") this.entries.delete("decision");
        this.put("manager", event);
        break;
      case "decision_required":
        this.put("decision", event);
        break;
      case "agent_spawn":
        this.put(`spawn:${event.id}`, event);
        break;
      case "task_delegate":
        this.put(`task:${event.toId}`, event);
        break;
      case "agent_state":
        if (event.state === "idle") {
          for (const k of ["spawn", "task", "state", "think"]) this.entries.delete(`${k}:${event.id}`);
        } else this.put(`state:${event.id}`, event);
        break;
      case "tool_bash":
        if (event.status === "running") this.put(`bash:${event.id}`, event);
        else this.entries.delete(`bash:${event.id}`);
        break;
      case "tool_system":
        if (event.action === "add_server") this.put(`server:${event.id}`, event);
        else if (event.action === "pulse") {
          if (!this.entries.has(`server:${event.id}`)) this.put(`server:${event.id}`, { ...event, action: "add_server" });
        } else if (event.action === "remove_server") this.entries.delete(`server:${event.id}`);
        break;
      case "thinking":
        if (event.active) this.put(`think:${event.targetId}`, event);
        else this.entries.delete(`think:${event.targetId}`);
        break;
      case "knowledge_archive":
        break;
    }
  }
  events() {
    return [...this.entries.values()];
  }
  /** Silip eklemek girdiyi sona taşır: karar, kendisinden önceki müdür durumundan sonra kalır. */
  put(key2, event) {
    this.entries.delete(key2);
    this.entries.set(key2, event);
  }
};

// ../ai-ofis/src/server/hub.ts
var EventHub = class {
  snapshot = new SessionSnapshot();
  listeners = /* @__PURE__ */ new Set();
  submit(raw) {
    const result = parseEvent(raw);
    if (result.ok) {
      this.snapshot.apply(result.event);
      for (const listener of this.listeners) listener(result.event);
    }
    return result;
  }
  onEvent(listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  current() {
    return this.snapshot.events();
  }
};

// ../ai-ofis/plugin/scripts/translate.mjs
function department(type, title = "") {
  const guess = (text2) => {
    const t = text2.toLocaleLowerCase("tr");
    if (/review|test|audit|verif|debug|security|denet|kontrol|doğrula|incele|\bqa\b/.test(t)) return "qa";
    if (/design|\bui\b|\bux\b|docs?\b|writ|tasar|arayüz|içerik|belge|metin/.test(t)) return "design";
    if (/explore|plan|research|search|guide|fetch|find|analy|araştır|bul|tara/.test(t)) return "research";
    return null;
  };
  return guess(type) ?? guess(title) ?? "dev";
}

// src/translate.ts
var EVENT_TYPES2 = [
  "session.created",
  "session.deleted",
  "session.renamed",
  "session.inbox.enqueued",
  "session.execution.started",
  "session.execution.succeeded",
  "session.execution.failed",
  "session.execution.interrupted",
  "session.reasoning.started",
  "session.reasoning.ended",
  "session.tool.input.started",
  "session.tool.called",
  "session.tool.success",
  "session.tool.failed",
  "session.compaction.started",
  "session.compaction.ended",
  "session.compaction.failed",
  "permission.asked",
  "permission.replied",
  "form.created",
  "form.replied",
  "form.cancelled"
];
var LABELS = {
  read: "Okuyor:",
  write: "Yaz\u0131yor:",
  edit: "D\xFCzenliyor:",
  patch: "D\xFCzenliyor:",
  apply_patch: "D\xFCzenliyor:",
  grep: "Ar\u0131yor:",
  glob: "Dosya ar\u0131yor:",
  webfetch: "Sayfa okuyor:",
  websearch: "Web aramas\u0131:",
  skill: "Beceri:",
  execute: "Betik \xE7al\u0131\u015Ft\u0131r\u0131yor:"
};
var OfficeTranslator = class {
  sessions = /* @__PURE__ */ new Map();
  /** Ofis -> yanıt bekleyen izin ve sorular. */
  asks = /* @__PURE__ */ new Map();
  /** Karar beklenirken tutulan müdür durumu; hemen gönderilse karar kartını kapatırdı. */
  held = /* @__PURE__ */ new Map();
  out = [];
  knows(id) {
    return this.sessions.has(id);
  }
  /** Oturumu tanıtır. Üst oturumu bilinmiyorsa önce o tanıtılmalıdır. */
  link(info) {
    return this.collect(() => {
      if (this.sessions.has(info.id)) return;
      const session = { ...info, busy: false, thinking: false, shown: false, tools: /* @__PURE__ */ new Map() };
      this.sessions.set(info.id, session);
      if (!info.parentID) {
        session.shown = true;
        this.emit(session, { type: "session_start", id: info.id, title: info.title || "Yeni oturum" });
      }
    });
  }
  rootOf(id) {
    let session = this.sessions.get(id);
    for (let i = 0; session?.parentID && i < 50; i++) {
      id = session.parentID;
      session = this.sessions.get(id);
    }
    return id;
  }
  /** Bağlantı kurulunca, kaçırılan başlangıç ve bitişleri çalışan oturumların listesiyle eşitler. */
  sync(active) {
    return this.collect(() => {
      for (const session of [...this.sessions.values()]) {
        if (active.has(session.id)) this.started(session);
        else if (session.busy) this.ended(session, "Bitti");
      }
    });
  }
  translate(e) {
    return this.collect(() => {
      const session = this.sessions.get(sessionOf(e) ?? "");
      if (session) this.apply(session, e.type, e.data);
    });
  }
  /** Ofisi ve personelini unutur. */
  forget(room) {
    for (const id of [...this.sessions.keys()].filter((id2) => this.rootOf(id2) === room)) this.sessions.delete(id);
    this.asks.delete(room);
    this.held.delete(room);
  }
  apply(s, type, data) {
    const root = !s.parentID;
    switch (type) {
      case "session.created":
        if (!root) this.show(s);
        break;
      case "session.deleted":
        if (root) this.emit(s, { type: "session_end", id: s.id, summary: "Oturum silindi" });
        else if (s.shown) this.emit(s, { type: "agent_state", id: s.id, state: "idle" });
        break;
      case "session.renamed":
        s.title = text(data.title);
        if (root && s.title) this.emit(s, { type: "session_title", title: s.title });
        break;
      case "session.inbox.enqueued": {
        const item = record(data.item);
        if (!root || item.type !== "user") break;
        s.busy = true;
        this.emit(s, { type: "manager_state", state: "planning", label: short(record(item.payload).text, 90) || "Yeni istek" });
        break;
      }
      case "session.execution.started":
        this.started(s);
        break;
      case "session.execution.succeeded":
        this.ended(s, root ? "Yan\u0131t haz\u0131r" : "G\xF6rev bitti, mola");
        break;
      case "session.execution.failed":
        this.ended(s, "Hata ile durdu");
        break;
      case "session.execution.interrupted":
        this.ended(s, "Durduruldu");
        break;
      case "session.reasoning.started":
        this.started(s);
        this.think(s, true);
        break;
      case "session.reasoning.ended":
        this.think(s, false);
        break;
      case "session.compaction.started":
        this.emit(s, { type: "thinking", targetId: "tech", active: true, summary: "Ba\u011Flam s\u0131k\u0131\u015Ft\u0131r\u0131l\u0131yor" });
        break;
      case "session.compaction.ended":
      case "session.compaction.failed":
        this.emit(s, { type: "thinking", targetId: "tech", active: false });
        break;
      case "session.tool.input.started":
        s.tools.set(text(data.id), { name: text(data.name), input: {} });
        break;
      case "session.tool.called":
        this.called(s, text(data.id), record(data.input));
        break;
      case "session.tool.success":
      case "session.tool.failed":
        this.finished(s, text(data.id), type.endsWith("failed"), data);
        break;
      case "permission.asked": {
        const what = [data.action, ...Array.isArray(data.resources) ? data.resources : []].map(text);
        this.ask(s, text(data.id), { type: "decision_required", title: `\u0130zin gerekli: ${what[0]}`, summary: short(text(data.message) || what.slice(1).join(", "), 300) });
        break;
      }
      case "permission.replied":
        this.answered(s, text(data.requestID), data.reply === "reject" ? "Reddedildi, devam" : "Yan\u0131t al\u0131nd\u0131, devam");
        break;
      case "form.created": {
        const form = record(data.form), field = record(Array.isArray(form.fields) ? form.fields[0] : null);
        const options = Array.isArray(field.options) ? field.options.map((o) => text(record(o).label)) : [];
        this.ask(s, text(form.id), { type: "decision_required", title: short(field.description || field.title || form.title, 240) || "Yan\u0131t bekleniyor", summary: options.join(" / ") });
        break;
      }
      case "form.replied":
        this.answered(s, text(data.id), "Yan\u0131t al\u0131nd\u0131, devam");
        break;
      case "form.cancelled":
        this.answered(s, text(data.id), "Soru kapat\u0131ld\u0131, devam");
        break;
    }
  }
  started(s) {
    if (s.busy) return;
    s.busy = true;
    if (!s.parentID) {
      this.emit(s, { type: "manager_state", state: "planning", label: "\xC7al\u0131\u015F\u0131yor" });
      return;
    }
    this.show(s);
    this.emit(s, { type: "agent_state", id: s.id, state: "working", label: short(s.title, 90) || "\xC7al\u0131\u015F\u0131yor" });
  }
  ended(s, label) {
    s.busy = false;
    for (const [id, ask] of this.asks.get(this.rootOf(s.id)) ?? []) if (ask.session === s.id) this.answered(s, id, label);
    this.think(s, false);
    for (const [id, tool] of s.tools) if (tool.name === "shell" && tool.input.command) this.emit(s, { type: "tool_bash", id: key(s, id), command: "Yar\u0131da kald\u0131", status: "error" });
    s.tools.clear();
    if (!s.parentID) this.emit(s, { type: "manager_state", state: "idle", label });
    else if (s.shown) this.emit(s, { type: "agent_state", id: s.id, state: "coffee_break", label });
  }
  show(s) {
    if (s.shown || !s.parentID) return;
    s.shown = true;
    const role = s.agent || "subagent", title = s.title ?? "";
    this.emit(s, { type: "agent_spawn", id: s.id, name: short(title, 26) || role, role, department: department(role, title) });
    if (title) this.emit(s, { type: "task_delegate", fromId: this.sessions.get(s.parentID)?.parentID ? s.parentID : "manager", toId: s.id, title });
  }
  think(s, active) {
    if (s.thinking === active) return;
    s.thinking = active;
    const targetId = s.parentID ? s.id : "manager";
    this.emit(s, active ? { type: "thinking", targetId, active, summary: "D\xFC\u015F\xFCn\xFCyor" } : { type: "thinking", targetId, active });
  }
  called(s, id, input) {
    this.started(s);
    const name = s.tools.get(id)?.name || (typeof input.command === "string" ? "shell" : "ara\xE7");
    s.tools.set(id, { name, input });
    if (name === "question") return;
    if (name === "subagent") {
      if (!s.parentID) this.emit(s, { type: "manager_state", state: "delegating", label: short(input.description, 90) || "G\xF6rev da\u011F\u0131t\u0131l\u0131yor" });
      return;
    }
    if (name === "shell") this.emit(s, { type: "tool_bash", id: key(s, id), command: short(input.command, 200) || "shell", status: "running" });
    const server = serverOf(name);
    if (server) this.emit(s, { type: "tool_system", id: `mcp-${server}`, label: server, action: "pulse" });
    const label = short(name === "shell" ? input.description || input.command : `${LABELS[name] ?? name} ${subject(input)}`, 90);
    this.emit(s, s.parentID ? { type: "agent_state", id: s.id, state: "working", label } : { type: "manager_state", state: "planning", label });
  }
  finished(s, id, failed, data) {
    const tool = s.tools.get(id);
    if (!tool) return;
    s.tools.delete(id);
    if (tool.name === "shell") {
      const exit = record(data.metadata).exit;
      this.emit(s, { type: "tool_bash", id: key(s, id), command: short(tool.input.command, 200), status: failed || typeof exit === "number" && exit !== 0 ? "error" : "done" });
    }
    const file = basename(tool.input.path);
    if (tool.name === "write" && !failed && /\.(md|mdx|txt|rst|adoc)$/i.test(file)) {
      this.emit(s, { type: "knowledge_archive", id: s.parentID ? s.id : key(s, id), title: file });
    }
  }
  ask(s, id, event) {
    const room = this.rootOf(s.id);
    let open = this.asks.get(room);
    if (!open) this.asks.set(room, open = /* @__PURE__ */ new Map());
    open.set(id, { session: s.id, event });
    this.emit(s, event);
  }
  /** Karar kartı, bekleyen son soru da yanıtlanınca kalkar. */
  answered(s, id, label) {
    const room = this.rootOf(s.id), open = this.asks.get(room);
    if (!open?.delete(id)) return;
    const next = [...open.values()].at(-1);
    if (next) {
      this.emit(s, next.event);
      return;
    }
    const state = this.held.get(room) ?? { type: "manager_state", state: "planning", label };
    this.held.delete(room);
    this.emit(s, state);
  }
  emit(s, event) {
    const room = this.rootOf(s.id);
    if (event.type === "manager_state" && this.asks.get(room)?.size) this.held.set(room, event);
    else this.out.push({ room, event });
  }
  collect(run) {
    this.out = [];
    run();
    return this.out;
  }
};
function sessionOf(e) {
  const id = e.data.sessionID ?? record(e.data.form).sessionID;
  return typeof id === "string" && id.startsWith("ses") ? id : null;
}
function serverOf(name) {
  return name in LABELS || !name.includes("_") ? null : name.split("_")[0];
}
var key = (s, id) => `${s.id.slice(-8)}-${id.slice(-60)}`;
var record = (v) => typeof v === "object" && v !== null ? v : {};
var text = (v) => typeof v === "string" ? v : "";
var basename = (v) => text(v).split(/[\\/]/).pop() ?? "";
function subject(input) {
  return basename(input.path) || text(input.pattern ?? input.query ?? input.url ?? input.id ?? input.description);
}
function short(value, max) {
  const clean = text(value).replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}\u2026` : clean;
}

// src/office.ts
var ROOM_LIMIT = 40;
var BATCH_MS = 100;
var Room = class {
  hub = new EventHub();
  seq = 0;
  pending = [];
  /** Bu ana kadar bakan bir panel var sayılır. */
  watchedUntil = 0;
  push(event) {
    if (!this.hub.submit(event).ok) return;
    this.seq++;
    this.pending.push(event);
  }
};
var OfficeService = class {
  translator = new OfficeTranslator();
  rooms = /* @__PURE__ */ new Map();
  reader;
  emit;
  /** Olaylar sırayla işlenir; bilinmeyen oturum sorulurken arkadan gelenler bekler. */
  queue = Promise.resolve();
  /** En son hareket eden ofis; oturum açık değilken panel onu gösterir. */
  latest = "";
  latestWatchedUntil = 0;
  timer = null;
  live = false;
  boot = Date.now().toString(36);
  ready;
  markReady;
  constructor(reader2, emit) {
    this.reader = reader2;
    this.emit = emit;
    this.ready = new Promise((resolve) => {
      this.markReady = resolve;
    });
  }
  async run() {
    for (let wait = 500; ; ) {
      const began = Date.now();
      try {
        await this.reader.events(EVENT_TYPES2, () => {
          this.setLive(true);
          void this.enqueue(() => this.sync());
        }, (e) => void this.enqueue(() => this.handle(e)));
      } catch (error) {
        console.error(`OpenCode olay ak\u0131\u015F\u0131 koptu: ${error.message}`);
      }
      this.setLive(false);
      this.markReady();
      wait = Date.now() - began > 1e4 ? 500 : Math.min(wait * 2, 1e4);
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  /** `session` boşsa en son hareket eden ofis. */
  async snapshot(session) {
    await Promise.race([this.ready, new Promise((r) => setTimeout(r, 3e3))]);
    if (session) await this.enqueue(() => this.resolve(session));
    const id = session ? this.translator.rootOf(session) : this.latest;
    this.flush();
    const room = this.rooms.get(id), until = Date.now() + 2 * REFRESH_MS;
    if (room) room.watchedUntil = until;
    if (!session) this.latestWatchedUntil = until;
    return { stream: this.nameOf(id), live: this.live, seq: room?.seq ?? 0, events: room?.hub.current() ?? [] };
  }
  nameOf(id) {
    return `${this.boot}:${id}`;
  }
  setLive(live) {
    this.live = live;
    for (const [id, room] of this.rooms) if (room.watchedUntil > Date.now()) this.emit({ stream: this.nameOf(id), live, from: room.seq - room.pending.length, events: room.pending.splice(0) });
  }
  flush() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    const now = Date.now();
    for (const [id, room] of this.rooms) {
      const events = room.pending.splice(0);
      if (!events.length || !(room.watchedUntil > now || id === this.latest && this.latestWatchedUntil > now)) continue;
      this.emit({ stream: this.nameOf(id), live: this.live, from: room.seq - events.length, events });
    }
  }
  enqueue(job) {
    return this.queue = this.queue.then(job).catch((error) => console.error(error.message));
  }
  async sync() {
    try {
      const active = Object.keys(dataOf(await this.reader.get("/api/session/active")));
      for (const id of active) await this.resolve(id);
      this.publish(this.translator.sync(new Set(active)));
    } finally {
      this.markReady();
    }
  }
  async handle(e) {
    const id = sessionOf(e);
    if (!id) return;
    if (e.type === "session.created") await this.link({ ...e.data, id });
    else if (e.type !== "session.deleted") await this.resolve(id);
    const out = this.translator.translate(e);
    this.publish(out);
    if (e.type === "session.deleted" && this.rooms.has(id)) this.drop(id);
  }
  /** Olayı görülmemiş oturumu ve üstlerini OpenCode'dan öğrenir. */
  async resolve(id) {
    if (this.translator.knows(id)) return;
    const reply = await this.reader.get(`/api/session/${encodeURIComponent(id)}`);
    if (reply) await this.link({ ...dataOf(reply), id });
  }
  async link(info) {
    if (info.parentID) await this.resolve(info.parentID);
    this.publish(this.translator.link(info));
  }
  publish(events) {
    for (const { room: id, event } of events) {
      let room = this.rooms.get(id);
      if (!room) this.rooms.set(id, room = new Room());
      room.push(event);
      if (event.type !== "session_start" || !this.latest) this.latest = id;
    }
    if (events.length) this.timer ??= setTimeout(() => this.flush(), BATCH_MS);
    for (const [id, room] of this.rooms) {
      if (this.rooms.size <= ROOM_LIMIT) break;
      if (room.watchedUntil < Date.now() && id !== this.latest) this.drop(id);
    }
  }
  drop(id) {
    this.flush();
    this.rooms.delete(id);
    this.translator.forget(id);
    if (this.latest === id) this.latest = [...this.rooms.keys()].at(-1) ?? "";
  }
};
function dataOf(reply) {
  return reply?.data ?? {};
}

// src/service.ts
var port = Number(process.env.OPENCHAMBER_SERVICE_PORT);
var token = process.env.OPENCHAMBER_SERVICE_TOKEN;
var upstream = process.env.OPENCHAMBER_OPENCODE_URL;
if (!port || !token) throw new Error("OPENCHAMBER_SERVICE_PORT ve OPENCHAMBER_SERVICE_TOKEN gerekli.");
if (!upstream) throw new Error("OpenCode okuma izni verilmemi\u015F (OPENCHAMBER_OPENCODE_URL yok).");
var headers = { Authorization: `Bearer ${token}` };
var reader = {
  async get(path) {
    const res = await fetch(new URL(path, upstream), { headers, signal: AbortSignal.timeout(15e3) });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
    return res.json();
  },
  async events(types, onOpen, onEvent) {
    const url = new URL("/api/event", upstream);
    for (const type of types) url.searchParams.append("types", type);
    const res = await fetch(url, { headers: { ...headers, Accept: "text/event-stream" } });
    if (!res.ok || !res.body) throw new Error(`/api/event: HTTP ${res.status}`);
    onOpen();
    let buffer = "";
    for await (const chunk of res.body.pipeThrough(new TextDecoderStream())) {
      buffer += chunk;
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop();
      for (const block of blocks) {
        const data = block.split(/\r?\n/).filter((l) => l.startsWith("data:")).map((l) => l.slice(5)).join("\n");
        if (!data) continue;
        const event = JSON.parse(data);
        if (typeof event.type === "string" && event.data) onEvent(event);
      }
    }
  }
};
var host = createServiceHost({ env: process.env });
var office = new OfficeService(reader, (push) => {
  host.emit(TOPIC, push).catch((e) => console.error(`Panele iletilemedi: ${e.message}`));
});
void office.run();
http.createServer((req, res) => {
  const reply = (status, body) => res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body));
  if (req.headers.authorization !== `Bearer ${token}`) {
    reply(401, { error: "yetkisiz" });
    return;
  }
  const url = new URL(req.url ?? "/", "http://127.0.0.1");
  if (req.method === "GET" && url.pathname === "/health") {
    reply(200, { ok: true });
    return;
  }
  if (req.method === "GET" && url.pathname === FEED_PATH) {
    office.snapshot(url.searchParams.get("session") ?? "").then((r) => reply(200, r), (e) => reply(500, { error: e.message }));
    return;
  }
  reply(404, { error: "yok" });
}).listen(port, "127.0.0.1");
