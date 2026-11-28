/**
 * Кросфейдър с „equal power“ крива – както при истинските DJ пултове.
 * 0 = само A, 50 = двете (по ~71%), 100 = само B.
 * С линейна крива в средата се чува „дупка“ в звука, затова ползваме cos/sin.
 */
export function crossfaderGains(position: number): { gainA: number; gainB: number } {
  const x = Math.min(Math.max(position, 0), 100) / 100;
  return {
    gainA: Math.cos((x * Math.PI) / 2),
    gainB: Math.sin((x * Math.PI) / 2),
  };
}

/** Ефективната сила на звука за всеки дек (0–100), която подаваме на YouTube плейъра. */
export function effectiveVolumes(position: number, volumeA: number, volumeB: number) {
  const { gainA, gainB } = crossfaderGains(position);
  return { a: Math.round(volumeA * gainA), b: Math.round(volumeB * gainB) };
}
