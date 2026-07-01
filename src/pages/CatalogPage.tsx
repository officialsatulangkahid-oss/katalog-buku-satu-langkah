import { useState, useMemo } from 'react';
import { getAllUsedGenres } from '@/lib/books-store';
import { useBooks } from '@/hooks/useBooks';
import { Book } from '@/lib/types';
import BookCard from '@/components/BookCard';
import BookDetailDialog from '@/components/BookDetailDialog';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, BookOpen, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

const CatalogPage = () => {
  const { books: allBooks, loading } = useBooks();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('semua');
  const [genreFilter, setGenreFilter] = useState<string>('semua');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [page, setPage] = useState(1);
  const perPage = 12;

  const allGenres = useMemo(() => getAllUsedGenres(allBooks), [allBooks]);

  const filtered = useMemo(() => {
    return allBooks.filter(b => {
      const matchSearch = b.judul.toLowerCase().includes(search.toLowerCase()) ||
        b.penulis.toLowerCase().includes(search.toLowerCase());
      const matchFilter = filter === 'semua' || b.sumber_perolehan === filter;
      const matchGenre = genreFilter === 'semua' || (b.genres || []).includes(genreFilter);
      return matchSearch && matchFilter && matchGenre;
    });
  }, [allBooks, search, filter, genreFilter]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const handleBookClick = (book: Book) => {
    setSelectedBook(book);
    setDetailOpen(true);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      <div className="gradient-navy px-4 py-12 text-center">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="text-2xl font-bold text-primary-foreground sm:text-3xl">Katalog Perpustakaan</h1>
          <p className="mt-2 text-sm text-primary-foreground/70">Jelajahi koleksi buku Satu Langkah Books</p>
        </motion.div>
      </div>

      <div className="container mx-auto px-4 py-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari judul atau penulis..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="pl-10"
            />
          </div>
          <Select value={genreFilter} onValueChange={v => { setGenreFilter(v); setPage(1); }}>
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue placeholder="Semua Genre" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semua">Semua Genre</SelectItem>
              {allGenres.map(g => (
                <SelectItem key={g} value={g}>{g}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filter} onValueChange={v => { setFilter(v); setPage(1); }}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Semua Sumber" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="semua">Semua Sumber</SelectItem>
              <SelectItem value="beli">Beli</SelectItem>
              <SelectItem value="wakaf">Wakaf</SelectItem>
              <SelectItem value="donasi">Donasi</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            <p className="mt-3 text-sm text-muted-foreground">Memuat koleksi...</p>
          </div>
        ) : paginated.length > 0 ? (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
              {paginated.map((book, i) => (
                <BookCard key={book.id} book={book} onClick={handleBookClick} index={i} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`h-8 w-8 rounded-md text-sm font-medium transition-colors ${
                      page === i + 1 ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20 text-center">
            <BookOpen className="h-16 w-16 text-muted-foreground/30" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">Tidak Ada Buku Ditemukan</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {search || filter !== 'semua' || genreFilter !== 'semua' ? 'Coba ubah kata kunci atau filter pencarian.' : 'Belum ada buku dalam koleksi.'}
            </p>
          </motion.div>
        )}
      </div>

      <BookDetailDialog book={selectedBook} open={detailOpen} onOpenChange={setDetailOpen} />
    </div>
  );
};

export default CatalogPage;
