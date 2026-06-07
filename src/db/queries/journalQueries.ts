import { getSupabaseAdmin } from '../supabaseAdmin';
import type { JournalEntry } from '../../types/database';
import { AppError } from '../../utils/responseHelpers';

export async function getJournalEntries(
  userId: string,
  limit = 30,
  offset = 0,
): Promise<JournalEntry[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    throw new AppError('Failed to fetch journal entries', 500, 'DB_ERROR', error.message);
  }

  return data ?? [];
}

export async function getJournalByDate(
  userId: string,
  date: string,
): Promise<JournalEntry | null> {
  const supabase = getSupabaseAdmin();
  const { data } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('user_id', userId)
    .eq('date', date)
    .maybeSingle();

  return data;
}

export async function upsertJournalEntry(
  userId: string,
  date: string,
  content: string,
): Promise<JournalEntry> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('journal_entries')
    .upsert({ user_id: userId, date, content }, { onConflict: 'user_id,date' })
    .select()
    .single();

  if (error) {
    throw new AppError('Failed to save journal entry', 500, 'DB_ERROR', error.message);
  }

  return data;
}

export async function deleteJournalEntry(userId: string, date: string): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('journal_entries')
    .delete()
    .eq('user_id', userId)
    .eq('date', date);

  if (error) {
    throw new AppError('Failed to delete journal entry', 500, 'DB_ERROR', error.message);
  }
}
