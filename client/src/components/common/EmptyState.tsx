import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

/** Показва се, когато няма резултати (празен списък, нищо намерено и т.н.). */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/15 px-6 py-14 text-center">
      {icon && <div className="text-4xl text-zinc-500">{icon}</div>}
      <h3 className="font-display text-lg text-white">{title}</h3>
      {description && <p className="max-w-md text-sm text-zinc-400">{description}</p>}
      {action}
    </div>
  );
}
