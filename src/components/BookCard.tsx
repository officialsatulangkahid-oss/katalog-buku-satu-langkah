import { Book } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { motion } from 'framer-motion';

const sumberColors: Record<string, string> = {
  beli: 'bg-info/10 text-info border-info/20',
  wakaf: 'bg-success/10 text-success border-success/20',
  donasi: 'bg-secondary/20 text-secondary-foreground border-secondary/30',
};

const sumberLabels: Record<string, string> = {
  beli: 'Beli',
  wakaf: 'Wakaf',
  donasi: 'Donasi',
};

interface BookCardProps {
  book: Book;
  onClick: (book: Book) => void;
  index?: number;
}

const BookCard = ({ book, onClick, index = 0 }: BookCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      onClick={() => onClick(book)}
      className="group cursor-pointer rounded-xl border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5"
    >
      <div className="mb-3 flex aspect-[3/4] items-center justify-center overflow-hidden rounded-lg bg-muted">
        {book.cover_image ? (
          <img src={book.cover_image} alt={book.judul} className="h-full w-full object-cover" />
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground/50">
            <BookOpen className="h-10 w-10" />
            <span className="text-xs">No Cover</span>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <h3 className="text-sm font-semibold leading-tight text-foreground line-clamp-2 group-hover:text-primary transition-colors">
          {book.judul}
        </h3>
        <p className="text-xs text-muted-foreground line-clamp-1">{book.penulis}</p>

        {book.genres && book.genres.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {book.genres.slice(0, 2).map(g => (
              <Badge key={g} variant="secondary" className="text-[9px] px-1.5 py-0 font-normal">{g}</Badge>
            ))}
            {book.genres.length > 2 && (
              <Badge variant="secondary" className="text-[9px] px-1.5 py-0 font-normal">+{book.genres.length - 2}</Badge>
            )}
          </div>
        )}
        <div className="flex items-center justify-between pt-1">
          <Badge variant="outline" className={`text-[10px] font-medium ${sumberColors[book.sumber_perolehan]}`}>
            {sumberLabels[book.sumber_perolehan]}
          </Badge>
          <Badge variant="secondary" className="text-[10px] font-medium">
            {book.kuantitas} eks
          </Badge>
        </div>
        <div className="flex items-center justify-end">
          <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
            <Calendar className="h-3 w-3" />
            {format(new Date(book.created_at), 'dd MMM yy', { locale: idLocale })}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default BookCard;
