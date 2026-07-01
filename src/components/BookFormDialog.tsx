import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Book, BookFormData, SumberPerolehan, GENRE_OPTIONS } from '@/lib/types';
import { Check, ChevronDown, Plus, X } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: BookFormData) => void;
  editBook?: Book | null;
}

const BookFormDialog = ({ open, onOpenChange, onSubmit, editBook }: Props) => {
  const [judul, setJudul] = useState('');
  const [penulis, setPenulis] = useState('');
  const [sumber, setSumber] = useState<SumberPerolehan>('beli');
  const [penanggungJawab, setPenanggungJawab] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [coverPreview, setCoverPreview] = useState('');
  const [kuantitas, setKuantitas] = useState<number>(1);
  const [genres, setGenres] = useState<string[]>([]);
  const [customGenre, setCustomGenre] = useState('');
  const [genreOpen, setGenreOpen] = useState(false);

  useEffect(() => {
    if (editBook) {
      setJudul(editBook.judul);
      setPenulis(editBook.penulis);
      setSumber(editBook.sumber_perolehan);
      setPenanggungJawab(editBook.penanggung_jawab || '');
      setKeterangan(editBook.keterangan);
      setCoverPreview(editBook.cover_image);
      setKuantitas(editBook.kuantitas || 1);
      setGenres(editBook.genres || []);
    } else {
      setJudul('');
      setPenulis('');
      setSumber('beli');
      setPenanggungJawab('');
      setKeterangan('');
      setCoverPreview('');
      setKuantitas(1);
      setGenres([]);
    }
    setCustomGenre('');
  }, [editBook, open]);

  const toggleGenre = (g: string) => {
    setGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
  };

  const removeGenre = (g: string) => setGenres(prev => prev.filter(x => x !== g));

  const addCustomGenre = () => {
    const g = customGenre.trim();
    if (!g) return;
    if (genres.includes(g)) {
      toast.error('Genre sudah ditambahkan');
      return;
    }
    setGenres(prev => [...prev, g]);
    setCustomGenre('');
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCoverPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!judul.trim() || !penulis.trim()) {
      toast.error('Judul dan Penulis wajib diisi');
      return;
    }
    const qty = Math.max(1, Math.floor(Number(kuantitas) || 1));
    onSubmit({
      judul: judul.trim(),
      penulis: penulis.trim(),
      cover_image: coverPreview,
      sumber_perolehan: sumber,
      penanggung_jawab: penanggungJawab.trim(),
      keterangan: keterangan.trim(),
      kuantitas: qty,
      genres,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editBook ? 'Edit Buku' : 'Tambah Buku Baru'}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="cover">Cover Buku</Label>
            <Input id="cover" type="file" accept="image/*" onChange={handleCoverChange} className="mt-1" />
            {coverPreview && (
              <img src={coverPreview} alt="Preview" className="mt-2 h-24 rounded-md object-contain" />
            )}
          </div>

          <div>
            <Label htmlFor="judul">Judul Buku *</Label>
            <Input id="judul" value={judul} onChange={e => setJudul(e.target.value)} placeholder="Masukkan judul buku" className="mt-1" maxLength={200} />
          </div>

          <div>
            <Label htmlFor="penulis">Penulis *</Label>
            <Input id="penulis" value={penulis} onChange={e => setPenulis(e.target.value)} placeholder="Nama penulis" className="mt-1" maxLength={100} />
          </div>

          <div>
            <Label>Genre Buku (bisa pilih lebih dari satu)</Label>
            <Popover open={genreOpen} onOpenChange={setGenreOpen}>
              <PopoverTrigger asChild>
                <Button type="button" variant="outline" className="mt-1 w-full justify-between font-normal">
                  <span className="text-muted-foreground">
                    {genres.length > 0 ? `${genres.length} genre dipilih` : 'Pilih genre...'}
                  </span>
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
                <ScrollArea className="h-56">
                  <div className="p-2">
                    {GENRE_OPTIONS.map(g => {
                      const checked = genres.includes(g);
                      return (
                        <button
                          type="button"
                          key={g}
                          onClick={() => toggleGenre(g)}
                          className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted"
                        >
                          <Checkbox checked={checked} className="pointer-events-none" />
                          <span className="flex-1 text-left">{g}</span>
                          {checked && <Check className="h-3.5 w-3.5 text-primary" />}
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
                <div className="border-t p-2">
                  <div className="flex gap-1">
                    <Input
                      value={customGenre}
                      onChange={e => setCustomGenre(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomGenre(); } }}
                      placeholder="Genre lain..."
                      className="h-8 text-xs"
                      maxLength={40}
                    />
                    <Button type="button" size="icon" className="h-8 w-8 shrink-0" onClick={addCustomGenre}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {genres.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {genres.map(g => (
                  <Badge key={g} variant="secondary" className="gap-1 pr-1 text-[11px]">
                    {g}
                    <button type="button" onClick={() => removeGenre(g)} className="rounded-full p-0.5 hover:bg-muted-foreground/20">
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="sumber">Sumber Perolehan</Label>
            <Select value={sumber} onValueChange={v => setSumber(v as SumberPerolehan)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="beli">Beli</SelectItem>
                <SelectItem value="wakaf">Wakaf</SelectItem>
                <SelectItem value="donasi">Donasi</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="kuantitas">Kuantitas (jumlah eksemplar) *</Label>
            <Input
              id="kuantitas"
              type="number"
              min={1}
              step={1}
              value={kuantitas}
              onChange={e => setKuantitas(parseInt(e.target.value) || 1)}
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="penanggung_jawab">Penanggung Jawab</Label>
            <Input id="penanggung_jawab" value={penanggungJawab} onChange={e => setPenanggungJawab(e.target.value)} placeholder="Nama penanggung jawab" className="mt-1" maxLength={100} />
          </div>

          <div>
            <Label htmlFor="keterangan">Keterangan</Label>
            <Textarea id="keterangan" value={keterangan} onChange={e => setKeterangan(e.target.value)} placeholder="Catatan tambahan..." className="mt-1" rows={3} maxLength={500} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Batal</Button>
            <Button type="submit">{editBook ? 'Simpan Perubahan' : 'Tambah Buku'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default BookFormDialog;
