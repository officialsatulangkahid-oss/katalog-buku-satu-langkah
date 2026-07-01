import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Book } from '@/lib/types';
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { format, parseISO, startOfMonth } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

interface Props {
  books: Book[];
}

const SUMBER_COLORS = {
  beli: 'hsl(var(--info))',
  wakaf: 'hsl(var(--success))',
  donasi: 'hsl(var(--secondary-foreground))',
};

const ChartCard = ({ title, subtitle, children, delay = 0 }: { title: string; subtitle?: string; children: React.ReactNode; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay }}
    className="rounded-xl border border-border bg-card p-5 shadow-sm"
  >
    <div className="mb-4">
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
    </div>
    <div className="h-[260px] w-full">{children}</div>
  </motion.div>
);

const tooltipStyle = {
  backgroundColor: 'hsl(var(--background))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '0.5rem',
  fontSize: '12px',
  color: 'hsl(var(--foreground))',
};

const DashboardCharts = ({ books }: Props) => {
  // Pie data: sumber perolehan (by eksemplar)
  const pieData = useMemo(() => {
    const counts = { beli: 0, wakaf: 0, donasi: 0 };
    books.forEach(b => { counts[b.sumber_perolehan] += (b.kuantitas || 1); });
    return [
      { name: 'Beli', value: counts.beli, key: 'beli' as const },
      { name: 'Wakaf', value: counts.wakaf, key: 'wakaf' as const },
      { name: 'Donasi', value: counts.donasi, key: 'donasi' as const },
    ].filter(d => d.value > 0);
  }, [books]);

  // Bar data: jumlah buku per genre (by eksemplar) — buku bisa punya beberapa genre
  const barData = useMemo(() => {
    const map = new Map<string, number>();
    books.forEach(b => {
      const qty = b.kuantitas || 1;
      const list = (b.genres && b.genres.length > 0) ? b.genres : ['Tanpa Genre'];
      list.forEach(g => map.set(g, (map.get(g) || 0) + qty));
    });
    return Array.from(map.entries())
      .map(([name, jumlah]) => ({ name, jumlah }))
      .sort((a, b) => b.jumlah - a.jumlah);
  }, [books]);

  // Line data: tren per bulan (by eksemplar)
  const lineData = useMemo(() => {
    const map = new Map<string, number>();
    books.forEach(b => {
      const monthKey = format(startOfMonth(parseISO(b.created_at)), 'yyyy-MM');
      map.set(monthKey, (map.get(monthKey) || 0) + (b.kuantitas || 1));
    });
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, jumlah]) => ({
        bulan: format(parseISO(key + '-01'), 'MMM yy', { locale: idLocale }),
        jumlah,
      }));
  }, [books]);

  if (books.length === 0) return null;

  return (
    <div className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ChartCard title="Proporsi Sumber Perolehan" subtitle="Distribusi buku berdasarkan cara perolehan" delay={0}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={3}
              label={({ name, value }) => `${name}: ${value}`}
              labelLine={false}
              style={{ fontSize: 11, fill: 'hsl(var(--foreground))' }}
            >
              {pieData.map(entry => (
                <Cell key={entry.key} fill={SUMBER_COLORS[entry.key]} stroke="hsl(var(--card))" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Jumlah Eksemplar per Genre" subtitle="Distribusi koleksi berdasarkan genre" delay={0.1}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} allowDecimals={false} />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
              width={110}
            />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'hsl(var(--muted) / 0.4)' }} />
            <Bar dataKey="jumlah" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Tren Penambahan Buku per Bulan" subtitle="Pertumbuhan koleksi dari waktu ke waktu" delay={0.2}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={lineData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
            <YAxis tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} allowDecimals={false} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line
              type="monotone"
              dataKey="jumlah"
              stroke="hsl(var(--primary))"
              strokeWidth={2.5}
              dot={{ fill: 'hsl(var(--primary))', r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
};

export default DashboardCharts;
