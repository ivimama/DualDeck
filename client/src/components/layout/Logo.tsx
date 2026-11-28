export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="relative flex h-7 w-11 items-center">
        <span className="absolute left-0 h-7 w-7 rounded-full border-[3px] border-deck-a" />
        <span className="absolute right-0 h-7 w-7 rounded-full border-[3px] border-deck-b mix-blend-screen" />
      </span>
      <span className="font-display text-lg font-bold tracking-tight text-white">
        Dual<span className="text-deck-b">Deck</span>
      </span>
    </span>
  );
}
