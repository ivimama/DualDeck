// Хоризонтални ленти за разпределение (напр. песни по жанр) – чист Tailwind.
interface DistributionItem {
  key: string;
  label: string;
  count: number;
  color: string;
  extra?: string;
}

export function DistributionBars({ title, items }: { title: string; items: DistributionItem[] }) {
  const max = Math.max(1, ...items.map((i) => i.count));

  return (
    <div>
      <h3 className="mb-3 font-display text-base text-white">{title}</h3>
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item.key}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-zinc-300">{item.label}</span>
              <span className="font-mono text-zinc-400">
                {item.count}
                {item.extra && <span className="ml-2 text-xs text-zinc-500">{item.extra}</span>}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/5">
              <div
                className="h-full rounded-full transition-[width] duration-700"
                style={{ width: `${(item.count / max) * 100}%`, backgroundColor: item.color }}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
