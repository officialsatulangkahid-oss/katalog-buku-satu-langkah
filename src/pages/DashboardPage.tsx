import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { addBook, updateBook, deleteBook, exportBooksCSV } from '@/lib/books-store';
import { useAuth } from '@/hooks/useAuth';
import { useBooks } from '@/hooks/useBooks';
import { Book, BookFormData } from '@/lib/types';
import BookFormDialog from '@/components/BookFormDialog';
import StatsCard from '@/components/StatsCard';
import DashboardCharts from '@/components/DashboardCharts';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from '@/components/ui/table';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { BookOpen, ShoppingCart, Heart, HandHeart, Plus, Pencil, Trash2, Download, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { motion } from 'framer-motion';

const sumberLabels: Record<string, string> = { beli: 'Beli', wakaf: 'Wakaf', donasi: 'Donasi' };
const sumberColors: Record<string, string> = {
  beli: 'bg-info/10 text-info border-info/20',
  wakaf: 'bg-success/10 text-success border-success/20',
  donasi: 'bg-secondary/20 text-secondary-foreground border-secondary/30',
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { books, loading: booksLoading } = useBooks();
  const [formOpen, setFormOpen] = useState(false);
  const [editBook, setEditBook] = useState<Book | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [authLoading, user, navigate]);

  const stats = useMemo(() => ({
    total: books.length,
    totalEks: books.reduce((sum, b) => sum + (b.kuantitas || 1), 0),
    beli: books.filter(b => b.sumber_perolehan === 'beli').reduce((s, b) => s + (b.kuantitas || 1), 0),
    wakaf: books.filter(b => b.sumber_perolehan === 'wakaf').reduce((s, b) => s + (b.kuantitas || 1), 0),
    donasi: books.filter(b => b.sumber_perolehan === 'donasi').reduce((s, b) => s + (b.kuantitas || 1), 0),
  }), [books]);

  const handleAdd = async (data: BookFormData) => {
    try { await addBook(data); toast.success('Buku berhasil ditambahkan!'); }
    catch (e: any) { toast.error(e.message ?? 'Gagal menambah buku'); }
  };

  const handleEdit = async (data: BookFormData) => {
    if (!editBook) return;
    try { await updateBook(editBook.id, data); setEditBook(null); toast.success('Buku berhasil diperbarui!'); }
    catch (e: any) { toast.error(e.message ?? 'Gagal memperbarui'); }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try { await deleteBook(deleteId); setDeleteId(null); toast.success('Buku berhasil dihapus!'); }
    catch (e: any) { toast.error(e.message ?? 'Gagal menghapus'); }
  };

  const handleExport = () => {
    const csv = exportBooksCSV(books);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `koleksi-buku-satu-langkah-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data berhasil diekspor!');
  };

  if (authLoading || booksLoading) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        <p className="mt-3 text-sm text-muted-foreground">Memuat dashboard...</p>
      </div>
    );
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-8 text-center">
          <h2 className="text-xl font-bold">Akses Terbatas</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Akun Anda belum memiliki hak admin. Hubungi pengelola untuk meminta akses kelola koleksi.
          </p>
          <p className="mt-4 text-xs text-muted-foreground">Login sebagai: {user.email}</p>
        </div>
      </div>
    );
  }

  const recentBooks = books.slice(0, 5);

  return (
    <div className="container mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard Admin</h1>
          <p className="text-sm text-muted-foreground">Kelola koleksi perpustakaan Satu Langkah</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="mr-1 h-4 w-4" /> Export CSV
          </Button>
          <Button size="sm" onClick={() => { setEditBook(null); setFormOpen(true); }}>
            <Plus className="mr-1 h-4 w-4" /> Tambah Buku
          </Button>
        </div>
      </motion.div>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatsCard title="Judul Buku" value={stats.total} icon={BookOpen} colorClass="bg-primary/10 text-primary" index={0} />
        <StatsCard title="Total Eksemplar" value={stats.totalEks} icon={BookOpen} colorClass="bg-primary/10 text-primary" index={1} />
        <StatsCard title="Beli" value={stats.beli} icon={ShoppingCart} colorClass="bg-info/10 text-info" index={2} />
        <StatsCard title="Wakaf" value={stats.wakaf} icon={HandHeart} colorClass="bg-success/10 text-success" index={3} />
        <StatsCard title="Donasi" value={stats.donasi} icon={Heart} colorClass="bg-secondary/20 text-secondary-foreground" index={4} />
      </div>

      <DashboardCharts books={books} />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <h2 className="mb-3 text-lg font-semibold">Buku Terbaru</h2>
        {books.length > 0 ? (
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead className="hidden sm:table-cell">Penulis</TableHead>
                  <TableHead>Sumber</TableHead>
                  <TableHead className="text-center">Jml</TableHead>
                  <TableHead className="hidden md:table-cell">Tanggal</TableHead>
                  <TableHead className="w-24 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentBooks.map(book => (
                  <TableRow key={book.id}>
                    <TableCell className="font-medium max-w-[200px] truncate">{book.judul}</TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{book.penulis}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-[10px] ${sumberColors[book.sumber_perolehan]}`}>
                        {sumberLabels[book.sumber_perolehan]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center text-sm font-medium">{book.kuantitas}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground text-xs">
                      {format(new Date(book.created_at), 'dd MMM yyyy', { locale: idLocale })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditBook(book); setFormOpen(true); }}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => setDeleteId(book.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-16 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground/30" />
            <p className="mt-3 text-sm font-medium text-muted-foreground">Belum ada buku dalam koleksi</p>
            <Button size="sm" className="mt-4" onClick={() => { setEditBook(null); setFormOpen(true); }}>
              <Plus className="mr-1 h-4 w-4" /> Tambah Buku Pertama
            </Button>
          </div>
        )}
      </motion.div>

      {books.length > 5 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-8">
          <h2 className="mb-3 text-lg font-semibold">Semua Buku ({books.length})</h2>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead className="hidden sm:table-cell">Penulis</TableHead>
                  <TableHead>Sumber</TableHead>
                  <TableHead className="text-center">Jml</TableHead>
                  <TableHead className="hidden md:table-cell">Tanggal</TableHead>
                  <TableHead className="w-24 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {books.map(book => (
                  <TableRow key={book.id}>
                    <TableCell className="font-medium max-w-[200px] truncate">{book.judul}</TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">{book.penulis}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-[10px] ${sumberColors[book.sumber_perolehan]}`}>
                        {sumberLabels[book.sumber_perolehan]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center text-sm font-medium">{book.kuantitas}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground text-xs">
                      {format(new Date(book.created_at), 'dd MMM yyyy', { locale: idLocale })}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setEditBook(book); setFormOpen(true); }}>
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive" onClick={() => setDeleteId(book.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </motion.div>
      )}

      <BookFormDialog
        open={formOpen}
        onOpenChange={o => { setFormOpen(o); if (!o) setEditBook(null); }}
        onSubmit={editBook ? handleEdit : handleAdd}
        editBook={editBook}
      />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Buku?</AlertDialogTitle>
            <AlertDialogDescription>Data buku akan dihapus secara permanen dan tidak dapat dikembalikan.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default DashboardPage;
