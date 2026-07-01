
-- ENUM untuk role dan sumber perolehan
CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TYPE public.sumber_perolehan AS ENUM ('beli', 'wakaf', 'donasi');

-- =========== PROFILES ===========
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles viewable by everyone"
  ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users insert own profile"
  ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = user_id);

-- =========== USER ROLES ===========
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- =========== BOOKS ===========
CREATE TABLE public.books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul TEXT NOT NULL,
  penulis TEXT NOT NULL,
  cover_image TEXT NOT NULL DEFAULT '',
  sumber_perolehan public.sumber_perolehan NOT NULL DEFAULT 'beli',
  penanggung_jawab TEXT NOT NULL DEFAULT '',
  keterangan TEXT NOT NULL DEFAULT '',
  kuantitas INTEGER NOT NULL DEFAULT 1 CHECK (kuantitas >= 1),
  genres TEXT[] NOT NULL DEFAULT '{}',
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Books viewable by everyone"
  ON public.books FOR SELECT USING (true);
CREATE POLICY "Admins insert books"
  ON public.books FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins update books"
  ON public.books FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins delete books"
  ON public.books FOR DELETE USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_books_created_at ON public.books (created_at DESC);

-- =========== TRIGGERS ===========
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_books_updated_at
  BEFORE UPDATE ON public.books
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =========== REALTIME ===========
ALTER TABLE public.books REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.books;

-- =========== SAMPLE DATA ===========
INSERT INTO public.books (judul, penulis, sumber_perolehan, keterangan, kuantitas, genres, created_at) VALUES
('Laskar Pelangi', 'Andrea Hirata', 'donasi', 'Donasi dari komunitas literasi Bandung', 2, ARRAY['Sastra / Novel'], '2025-12-01T10:00:00Z'),
('Bumi Manusia', 'Pramoedya Ananta Toer', 'beli', 'Pembelian batch pertama', 1, ARRAY['Sastra / Novel','Sejarah'], '2025-12-05T10:00:00Z'),
('Filosofi Teras', 'Henry Manampiring', 'wakaf', 'Wakaf dari Pak Ahmad', 1, ARRAY['Filsafat','Self-Improvement'], '2025-12-10T10:00:00Z'),
('Atomic Habits', 'James Clear', 'beli', 'Pembelian online', 3, ARRAY['Self-Improvement','Psikologi'], '2026-01-02T10:00:00Z'),
('Sang Pemimpi', 'Andrea Hirata', 'donasi', 'Donasi dari teman komunitas', 1, ARRAY['Sastra / Novel'], '2026-01-15T10:00:00Z'),
('Negeri 5 Menara', 'Ahmad Fuadi', 'wakaf', 'Wakaf dari donatur tetap', 2, ARRAY['Sastra / Novel','Agama'], '2026-02-01T10:00:00Z');
