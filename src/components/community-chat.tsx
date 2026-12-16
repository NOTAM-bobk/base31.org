import { AlertCircle, Loader2, MessageCircle, RefreshCw, Send } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  CHAT_BODY_MAX,
  CHAT_NAME_MAX,
  validateChatMessage,
  type ChatMessage,
} from "@/lib/chat-rules";
import { cn } from "@/lib/utils";

const NAME_STORAGE_KEY = "newbase-chat-name";
const POLL_INTERVAL_MS = 6000;
const MAX_VISIBLE_MESSAGES = 50;

type ChatStatus = "loading" | "ready" | "error";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function parseMessage(value: unknown): ChatMessage | null {
  if (!isRecord(value)) return null;
  const id = typeof value["id"] === "number" ? value["id"] : Number(value["id"]);
  const name = typeof value["name"] === "string" ? value["name"] : "";
  const body = typeof value["body"] === "string" ? value["body"] : "";
  const createdAt = typeof value["createdAt"] === "string" ? value["createdAt"] : "";
  if (!Number.isFinite(id) || !name || !body || !createdAt) return null;
  return { id, name, body, createdAt };
}

function parseMessages(value: unknown): ChatMessage[] | null {
  if (!Array.isArray(value)) return null;
  const messages: ChatMessage[] = [];
  for (const item of value) {
    const message = parseMessage(item);
    if (message) messages.push(message);
  }
  return messages;
}

function readError(value: unknown, fallback: string): string {
  return isRecord(value) && typeof value["error"] === "string" ? value["error"] : fallback;
}

function formatMessageTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function messageInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "?";
}

export function CommunityChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<ChatStatus>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  const loadMessages = useCallback(async (options: { silent?: boolean } = {}) => {
    if (!options.silent) {
      setStatus("loading");
      setLoadError(null);
    }
    try {
      const response = await fetch("/api/chat", {
        headers: { accept: "application/json" },
        cache: "no-store",
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(readError(payload, "Could not load the chat right now."));
      }
      const next = isRecord(payload) ? parseMessages(payload["messages"]) : null;
      if (!next) throw new Error("Could not load the chat right now.");
      setMessages(next);
      setStatus("ready");
      setLoadError(null);
    } catch (error) {
      if (!options.silent) {
        setStatus("error");
        setLoadError(error instanceof Error ? error.message : "Could not load the chat right now.");
      }
    }
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(NAME_STORAGE_KEY);
      if (saved) setName(saved.slice(0, CHAT_NAME_MAX));
    } catch {
      // Storage can be blocked; the chat still works without a saved name.
    }
    void loadMessages();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void loadMessages({ silent: true });
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [loadMessages]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length]);

  const handleNameChange = (value: string) => {
    setName(value);
    try {
      window.localStorage.setItem(NAME_STORAGE_KEY, value);
    } catch {
      // Ignore storage errors.
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending) return;
    const validation = validateChatMessage(name, body);
    if (!validation.ok) {
      setFormError(validation.error);
      return;
    }
    setFormError(null);
    setSending(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(validation.value),
      });
      const payload: unknown = await response.json().catch(() => null);
      if (!response.ok || !isRecord(payload) || payload["ok"] !== true) {
        throw new Error(readError(payload, "Could not send your message right now."));
      }
      const message = parseMessage(payload["message"]);
      if (!message) throw new Error("Could not send your message right now.");
      setMessages((current) => {
        if (current.some((item) => item.id === message.id)) return current;
        return [...current, message].slice(-MAX_VISIBLE_MESSAGES);
      });
      setBody("");
      setStatus("ready");
      setLoadError(null);
      setNotice("Message sent.");
      try {
        window.localStorage.setItem(NAME_STORAGE_KEY, validation.value.name);
      } catch {
        // Ignore storage errors.
      }
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Could not send your message right now.",
      );
    } finally {
      setSending(false);
    }
  };

  const handleMessageKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  const messageCountLabel = `${messages.length} ${messages.length === 1 ? "message" : "messages"}`;

  return (
    <section
      aria-labelledby="community-chat-heading"
      className="mt-14 border-t border-border pt-10"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="community-chat-heading"
            className="font-display text-[1.85rem] font-semibold leading-none tracking-[-0.04em] text-foreground sm:text-[2.35rem]"
          >
            Community chat
          </h2>
          <p className="mt-2 max-w-lg text-sm text-muted-foreground">
            Say hi, share a site you love or ask for a recommendation. Messages are public.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <MessageCircle className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
          {messageCountLabel}
        </span>
      </div>

      <div className="overflow-hidden rounded-[22px] border border-border/80 bg-card shadow-[0_1px_0_0_rgba(255,255,255,0.8)_inset,0_16px_40px_-32px_rgba(21,19,30,0.5)]">
        <div
          ref={listRef}
          role="log"
          aria-live="polite"
          aria-label="Chat messages"
          className="max-h-[26rem] min-h-[11rem] overflow-y-auto px-4 py-5 sm:px-6"
        >
          {status === "loading" && messages.length === 0 ? (
            <p className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
              <Loader2
                className="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              Loading messages…
            </p>
          ) : null}

          {status === "error" && messages.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-700 dark:text-amber-300">
                <AlertCircle className="size-5" strokeWidth={1.9} aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Chat is unavailable right now
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {loadError ?? "Could not load the chat right now."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadMessages()}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <RefreshCw className="size-3.5" strokeWidth={2} aria-hidden="true" />
                Try again
              </button>
            </div>
          ) : null}

          {status === "ready" && messages.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <span className="flex size-10 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <MessageCircle className="size-5" strokeWidth={1.9} aria-hidden="true" />
              </span>
              <p className="text-sm font-semibold text-foreground">No messages yet</p>
              <p className="text-sm text-muted-foreground">Be the first to say hello.</p>
            </div>
          ) : null}

          {messages.length > 0 ? (
            <ul className="space-y-4">
              {messages.map((message) => (
                <li key={message.id} className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft font-display text-sm font-semibold text-brand"
                  >
                    {messageInitial(message.name)}
                  </span>
                  <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md border border-border/70 bg-muted/30 px-3.5 py-2.5">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-[13px] font-semibold text-foreground">
                        {message.name}
                      </span>
                      <time
                        dateTime={message.createdAt}
                        className="text-[11px] text-muted-foreground"
                      >
                        {formatMessageTime(message.createdAt)}
                      </time>
                    </div>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/90">
                      {message.body}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <form onSubmit={handleSubmit} className="border-t border-border/80 bg-muted/20 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            <div className="sm:w-44 sm:shrink-0">
              <label htmlFor="chat-name" className="sr-only">
                Your name
              </label>
              <input
                id="chat-name"
                name="name"
                type="text"
                value={name}
                onChange={(event) => handleNameChange(event.target.value)}
                maxLength={CHAT_NAME_MAX}
                placeholder="Your name"
                autoComplete="nickname"
                className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground outline-none transition-[border-color,box-shadow] duration-200 placeholder:font-normal placeholder:text-muted-foreground/75 focus:border-brand focus:ring-4 focus:ring-brand/10"
              />
            </div>
            <div className="min-w-0 flex-1">
              <label htmlFor="chat-message" className="sr-only">
                Message
              </label>
              <textarea
                id="chat-message"
                name="body"
                value={body}
                onChange={(event) => setBody(event.target.value)}
                onKeyDown={handleMessageKeyDown}
                maxLength={CHAT_BODY_MAX}
                rows={2}
                placeholder="Share a site or say hi…"
                className="min-h-11 w-full resize-none rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted-foreground/75 focus:border-brand focus:ring-4 focus:ring-brand/10"
              />
            </div>
            <button
              type="submit"
              disabled={sending}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-[opacity,transform,scale] duration-200 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60 motion-safe:active:scale-95"
            >
              {sending ? (
                <Loader2
                  className="size-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <Send className="size-4" strokeWidth={2} aria-hidden="true" />
              )}
              {sending ? "Sending…" : "Send"}
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              Enter sends · Shift + Enter adds a line break
            </p>
            <p
              className={cn(
                "text-xs tabular-nums",
                body.length >= CHAT_BODY_MAX
                  ? "text-amber-700 dark:text-amber-300"
                  : "text-muted-foreground",
              )}
            >
              {body.length}/{CHAT_BODY_MAX}
            </p>
          </div>
          {formError ? (
            <p
              role="alert"
              className="mt-2 flex items-start gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              <AlertCircle className="mt-px size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              {formError}
            </p>
          ) : null}
        </form>
      </div>
      <p className="sr-only" aria-live="polite">
        {notice}
      </p>
    </section>
  );
}

export default CommunityChat;
