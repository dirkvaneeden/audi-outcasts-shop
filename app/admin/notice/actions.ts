'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase/server';

export type NoticeFormState = {
  message?: string;
  saved?: boolean;
  fieldErrors?: Partial<Record<'title' | 'message' | 'show_from' | 'show_until' | 'resume_on', string>>;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function saveStoreNotice(_prev: NoticeFormState, fd: FormData): Promise<NoticeFormState> {
  const admin = await requireAdmin();
  const fieldErrors: NonNullable<NoticeFormState['fieldErrors']> = {};

  const is_enabled = fd.get('is_enabled') === 'on';
  const title = String(fd.get('title') ?? '').trim();
  const message = String(fd.get('message') ?? '').trim();
  const show_from = String(fd.get('show_from') ?? '');
  const show_until = String(fd.get('show_until') ?? '');
  const resume_on = String(fd.get('resume_on') ?? '');
  const showAgain = fd.get('show_again') === 'on';

  if (title.length < 2 || title.length > 80) fieldErrors.title = 'Enter a title of 2 to 80 characters.';
  if (message.length < 5 || message.length > 1500) fieldErrors.message = 'Enter the message shoppers will see (up to 1500 characters).';
  if (!DATE_RE.test(show_from)) fieldErrors.show_from = 'Choose the first day to show the message.';
  if (!DATE_RE.test(show_until)) fieldErrors.show_until = 'Choose the last day to show the message.';
  else if (DATE_RE.test(show_from) && show_until < show_from) fieldErrors.show_until = 'The last day can’t be before the first day.';
  if (!DATE_RE.test(resume_on)) fieldErrors.resume_on = 'Choose the date orders will be processed from.';
  else if (DATE_RE.test(show_from) && resume_on < show_from) fieldErrors.resume_on = 'This date can’t be before the message starts showing.';

  if (Object.keys(fieldErrors).length) return { fieldErrors, message: 'Check the highlighted fields and save again.' };

  const supabase = supabaseAdmin();
  const { data: current } = await supabase.from('store_notice').select('version').eq('id', true).maybeSingle();
  const version = Number(current?.version ?? 0) + (showAgain || !current ? 1 : 0);

  const { error } = await supabase.from('store_notice').upsert({
    id: true, is_enabled, title, message, show_from, show_until, resume_on, version, updated_by: admin.id,
  });
  if (error) return { message: `The notice could not be saved: ${error.message}` };

  revalidatePath('/admin/notice');
  revalidatePath('/', 'layout');
  return {
    saved: true,
    message: is_enabled
      ? 'Notice saved. Shoppers see it between the dates you chose.'
      : 'Notice saved but switched off. Tick “Show this notice” to turn it on.',
  };
}
