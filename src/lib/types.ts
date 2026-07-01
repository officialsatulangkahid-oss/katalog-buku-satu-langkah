export type SumberPerolehan = 'beli' | 'wakaf' | 'donasi';

export const GENRE_OPTIONS = [
  'Science',
  'Sejarah',
  'Psikologi',
  'Filsafat',
  'Agama',
  'Sastra / Novel',
  'Biografi',
  'Bisnis & Ekonomi',
  'Self-Improvement',
  'Pendidikan',
  'Teknologi',
  'Anak',
  'Komik',
  'Politik',
  'Kesehatan',
  'Seni & Budaya',
] as const;

export type Genre = typeof GENRE_OPTIONS[number];

export interface Book {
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
}

export interface BookFormData {
  judul: string;
  penulis: string;
  cover_image: string;
  sumber_perolehan: SumberPerolehan;
  penanggung_jawab: string;
  keterangan: string;
  kuantitas: number;
  genres: string[];
}
