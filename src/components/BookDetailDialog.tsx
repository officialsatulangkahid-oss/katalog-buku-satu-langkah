import { Book } from '@/lib/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Calendar, User, Tag, FileText, UserCheck, Layers } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

const sumberLabels: Record<string, string> = {
  beli: 'Beli',
  wakaf: 'Wakaf',
  donasi: 'Donasi',
};

const sumberColors: Record<string, string> = {
  beli: 'bg-info/10 text-info border-info/20',
  wakaf: 'bg-success/10 text-success border-success/20',
  donasi: 'bg-secondary/20 text-secondary-foreground border-secondary/30',
};

interface Props {
  book: Book | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const BookDetailDialog = ({ book, open, onOpenChange }: Props) => {
  if (!book) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg">{book.judul}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex justify-center rounded-lg bg-muted p-4">
            {book.cover_image ? (
              <img src={book.cover_image} alt={book.judul} className="max-h-48 rounded-md object-contain" />
            ) : (
              <div className="flex h-48 w-32 flex-col items-center justify-center gap-2 text-muted-foreground/40">
                <BookOpen className="h-12 w-12" />
                <span className="text-xs">No Cover</span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Penulis</p>
                <p className="text-sm font-medium">{book.penulis}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Tag className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Sumber Perolehan</p>
                <Badge variant="outline" className={`mt-0.5 ${sumberColors[book.sumber_perolehan]}`}>
                  {sumberLabels[book.sumber_perolehan]}
                </Badge>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Layers className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Kuantitas</p>
                <p className="text-sm font-medium">{book.kuantitas} eksemplar</p>
              </div>
            </div>

            {book.genres && book.genres.length > 0 && (
              <div className="flex items-start gap-3">
                <Tag className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Genre</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {book.genres.map(g => (
                      <Badge key={g} variant="secondary" className="text-[10px]">{g}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {book.penanggung_jawab && (
              <div className="flex items-center gap-3">
                <UserCheck className="h-4 w-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Penanggung Jawab</p>
                  <p className="text-sm font-medium">{book.penanggung_jawab}</p>
                </div>
              </div>
            )}

            {book.keterangan && (
              <div className="flex items-start gap-3">
                <FileText className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Keterangan</p>
                  <p className="text-sm">{book.keterangan}</p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Tanggal Input</p>
                <p className="text-sm">{format(new Date(book.created_at), 'dd MMMM yyyy, HH:mm', { locale: idLocale })}</p>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BookDetailDialog;
