import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/server';
import { formatDay, todayISO } from '@/lib/format';

export type StoreNotice = {
  is_enabled: boolean;
  title: string;
  message: string;
  show_from: string;   // YYYY-MM-DD
  show_until: string;
  resume_on: string;
  version: number;
  updated_at: string;
};

/** What shoppers see: the title and message with the placeholders filled in. */
export type ActiveNotice = { key: string; title: string; message: string; resumeOn: string };

export const DEFAULT_MESSAGE =
  'The store is closed for the holidays from {from} to {until}.\n\n' +
  'You can still place orders as usual, but they will only be processed from {resume}. ' +
  'Thank you for your patience, and enjoy the holidays!';

/** Replaces {from}, {until} and {resume} with readable dates, e.g. "5 Jan 2027". */
export function fillPlaceholders(text: string, n: Pick<StoreNotice, 'show_from' | 'show_until' | 'resume_on'>) {
  return text
    .replace(/\{from\}/gi, formatDay(n.show_from))
    .replace(/\{until\}/gi, formatDay(n.show_until))
    .replace(/\{resume\}/gi, formatDay(n.resume_on));
}

export async function getStoreNotice(): Promise<StoreNotice | null> {
  const { data } = await supabaseAdmin().from('store_notice').select('*').eq('id', true).maybeSingle();
  return (data as StoreNotice | null) ?? null;
}

/** The notice to show today, or null when switched off or outside its dates. */
export async function getActiveNotice(): Promise<ActiveNotice | null> {
  const n = await getStoreNotice();
  if (!n || !n.is_enabled) return null;
  const today = todayISO();
  if (today < n.show_from || today > n.show_until) return null;
  return {
    key: String(n.version),          // raised by the admin's "show it again" option
    title: fillPlaceholders(n.title, n),
    message: fillPlaceholders(n.message || DEFAULT_MESSAGE, n),
    resumeOn: formatDay(n.resume_on),
  };
}
