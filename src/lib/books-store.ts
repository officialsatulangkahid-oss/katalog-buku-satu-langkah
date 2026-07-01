import { Book, BookFormData, SumberPerolehan } from './types';
import { supabase } from '@/integrations/supabase/client';

type DbBook = {
  id: string;
  judul: string;
  penulis: string;
  cover_image: string;
  sumber_perolehan: SumberPerolehan;
  penanggung_jawab: string;
  keterangan: string;
  kuantitas: number;
  genres: string[];
  created_at: string;
  updated_at: string;
};

const mapBook = (b: DbBook): Book => ({
  id: b.id,
  judul: b.judul,
  penulis: b.penulis,
  cover_image: b.cover_image || '',
  sumber_perolehan: b.sumber_perolehan,
  penanggung_jawab: b.penanggung_jawab || '',
  keterangan: b.keterangan || '',
  kuantitas: b.kuantitas || 1,
  genres: b.genres || [],
  created_at: b.created_at,
  updated_at: b.updated_at,
});

export async function getAllBooks(): Promise<Book[]> {
  const { data, error } = await supabase
    .from('books')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data as DbBook[]).map(mapBook);
}

export async function addBook(data: BookFormData): Promise<Book> {
  const { data: user } = await supabase.auth.getUser();
  const { data: inserted, error } = await supabase
    .from('books')
    .insert({
      judul: data.judul,
      penulis: data.penulis,
      cover_image: data.cover_image || '',
      sumber_perolehan: data.sumber_perolehan,
      penanggung_jawab: data.penanggung_jawab || '',
      keterangan: data.keterangan || '',
      kuantitas: data.kuantitas,
      genres: data.genres || [],
      created_by: user.user?.id ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return mapBook(inserted as DbBook);
}

export async function updateBook(id: string, data: BookFormData): Promise<Book | null> {
  const { data: updated, error } = await supabase
    .from('books')
    .update({
      judul: data.judul,
      penulis: data.penulis,
      cover_image: data.cover_image || '',
      sumber_perolehan: data.sumber_perolehan,
      penanggung_jawab: data.penanggung_jawab || '',
      keterangan: data.keterangan || '',
      kuantitas: data.kuantitas,
      genres: data.genres || [],
    })
    .eq('id', id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return updated ? mapBook(updated as DbBook) : null;
}

export async function deleteBook(id: string): Promise<boolean> {
  const { error } = await supabase.from('books').delete().eq('id', id);
  if (error) throw error;
  return true;
}

export function getAllUsedGenres(books: Book[]): string[] {
  const set = new Set<string>();
  books.forEach(b => (b.genres || []).forEach(g => set.add(g)));
  return Array.from(set).sort();
}

export function exportBooksCSV(books: Book[]): string {
  const header = 'ID,Judul,Penulis,Sumber Perolehan,Kuantitas,Genre,Penanggung Jawab,Keterangan,Tanggal Input,Terakhir Diubah';
  const rows = books.map(b =>
    `"${b.id}","${b.judul}","${b.penulis}","${b.sumber_perolehan}","${b.kuantitas}","${(b.genres || []).join('; ')}","${b.penanggung_jawab || ''}","${b.keterangan}","${b.created_at}","${b.updated_at}"`
  );
  return [header, ...rows].join('\n');
}
