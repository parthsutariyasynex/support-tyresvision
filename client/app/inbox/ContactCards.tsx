'use client';

import { useState } from 'react';
import { dialable, parseContactCards } from '@/lib/contactCards';

// A contact card the customer shared (WhatsApp "Contact"): the person's name and numbers, each number with Copy.
// Several contacts shared together are one card each. A card received before names and numbers were kept shows
// "Contact" with "Details not available".
export function ContactCards({ body }: { body: string }) {
  const cards = parseContactCards(body);
  if (!cards.length)
    return (
      <div className="w-64 max-w-full">
        <Card name="Contact" note="Details not available" phones={[]} />
      </div>
    );
  return (
    <div className="flex w-64 max-w-full flex-col gap-1.5">
      {cards.map((c, i) => (
        <Card key={i} name={c.name ?? (c.phones.length ? 'No name' : 'Contact')} unnamed={!c.name} phones={c.phones} />
      ))}
    </div>
  );
}

function Card({ name, phones, note, unnamed }: { name: string; phones: string[]; note?: string; unnamed?: boolean }) {
  return (
    <div className="rounded-lg bg-surface/70 px-3 py-2.5">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary" aria-hidden="true">
          <svg className="h-[18px] w-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className={`block truncate text-[13px] font-semibold ${unnamed ? 'italic text-muted' : 'text-ink'}`} title={name}>
            {name}
          </span>
          <span className="block text-[11px] text-muted">{note ?? 'Shared contact'}</span>
        </span>
      </div>
      {phones.length > 0 && (
        <ul className="mt-2 space-y-1 border-t border-line-soft pt-2">
          {phones.map((p, i) => (
            <PhoneRow key={i} phone={p} />
          ))}
        </ul>
      )}
    </div>
  );
}

function PhoneRow({ phone }: { phone: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(dialable(phone));
      setFailed(false);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setFailed(true);
    }
  }
  return (
    <li className="flex items-center justify-between gap-2">
      <span className="truncate font-mono text-[12px] text-body" title={phone}>
        {phone}
      </span>
      <button type="button" onClick={copy} className="shrink-0 text-[11px] font-semibold text-primary hover:underline" title={`Copy ${dialable(phone)}`}>
        {copied ? 'Copied' : failed ? "Couldn't copy" : 'Copy number'}
      </button>
    </li>
  );
}
