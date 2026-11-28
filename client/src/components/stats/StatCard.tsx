import { Card, CardContent } from '@mui/material';
import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  accent?: string;
}

/** Карта с едно число (брой песни, миксове ...). */
export function StatCard({ label, value, icon, accent = '#a1a1aa' }: StatCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ backgroundColor: `${accent}1f`, color: accent }}>
          {icon}
        </span>
        <div className="min-w-0">
          <div className="font-display text-2xl font-bold tabular-nums text-white">{value}</div>
          <div className="truncate text-xs uppercase tracking-wider text-zinc-400">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}
