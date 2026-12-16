export const CHAT_NAME_MIN = 2;
export const CHAT_NAME_MAX = 24;
export const CHAT_BODY_MAX = 300;
export const CHAT_PAGE_SIZE = 50;

export type ChatMessage = {
  id: number;
  name: string;
  body: string;
  createdAt: string;
};

export type ChatValidation =
  { ok: true; value: { name: string; body: string } } | { ok: false; error: string };

function stripControlCharacters(value: string): string {
  let result = "";
  for (const char of value) {
    const code = char.charCodeAt(0);
    const isAllowedWhitespace = code === 9 || code === 10 || code === 13;
    const isControl = (code < 32 && !isAllowedWhitespace) || code === 127;
    if (!isControl) result += char;
  }
  return result;
}

function cleanText(value: string): string {
  return stripControlCharacters(value).replace(/\r\n?/g, "\n").trim();
}

export function normalizeChatName(value: string): string {
  return cleanText(value).replace(/\s+/g, " ");
}

export function normalizeChatBody(value: string): string {
  return cleanText(value)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n");
}

/** Shared by the chat form and the API route so both enforce the same limits. */
export function validateChatMessage(nameInput: string, bodyInput: string): ChatValidation {
  const name = normalizeChatName(nameInput);
  const body = normalizeChatBody(bodyInput);

  if (name.length < CHAT_NAME_MIN) {
    return { ok: false, error: `Add a name with at least ${CHAT_NAME_MIN} characters.` };
  }
  if (name.length > CHAT_NAME_MAX) {
    return { ok: false, error: `Keep your name under ${CHAT_NAME_MAX} characters.` };
  }
  if (!body) {
    return { ok: false, error: "Write a message first." };
  }
  if (body.length > CHAT_BODY_MAX) {
    return { ok: false, error: `Keep messages under ${CHAT_BODY_MAX} characters.` };
  }

  return { ok: true, value: { name, body } };
}
