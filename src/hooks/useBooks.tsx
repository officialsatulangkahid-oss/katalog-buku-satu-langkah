import { useEffect, useState, useCallback } from 'react';
import { Book } from '@/lib/types';
import { getAllBooks } from '@/lib/books-store';
import { supabase } from '@/integrations/supabase/client';

export function useBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await getAllBooks();
      setBooks(data);
      setError(null);
    } catch (e: any) {
      setError(e.message ?? 'Gagal memuat buku');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();

    const channel = supabase
      .channel('books-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'books' },
        () => { refresh(); }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [refresh]);

  return { books, loading, error, refresh };
}
