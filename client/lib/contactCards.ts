// A contact card the customer shared (WhatsApp "Contact"). The server saves it as text, one line per contact: its
// name then its phone numbers, "John Doe · +971 50 123 4567 · +971 4 123 4567" (server/src/messages.ts). Cards
// received before that was saved, or with nothing usable, are just "[contacts]".

export type ContactCard = { name: string | null; phones: string[] };

const SEPARATOR = ' · ';
const looksLikePhone = (s: string) => /^\+?[\d\s().-]{5,}$/.test(s) && /\d{5,}/.test(s.replace(/\D/g, ''));

export function parseContactCards(body: string | null | undefined): ContactCard[] {
  const text = (body ?? '').trim();
  if (!text || text === '[contacts]') return [];
  return text
    .split('\n')
    .map((line) => line.split(SEPARATOR).map((p) => p.trim()).filter(Boolean))
    .filter((parts) => parts.length > 0)
    .map((parts) => (looksLikePhone(parts[0]) ? { name: null, phones: parts } : { name: parts[0], phones: parts.slice(1) }));
}

// One line for the chat list, a reply quote or a notification: "👤 John Doe", "👤 John Doe +1", "👤 Contact"
export function contactPreview(body: string | null | undefined) {
  const cards = parseContactCards(body);
  const first = cards[0];
  const label = first ? (first.name ?? first.phones[0]) : 'Contact';
  return `👤 ${label}${cards.length > 1 ? ` +${cards.length - 1}` : ''}`;
}

// The number as digits for copying / tel: links ("+971 50 123 4567" -> "+971501234567")
export const dialable = (phone: string) => (phone.trim().startsWith('+') ? '+' : '') + phone.replace(/\D/g, '');
