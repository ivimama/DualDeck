// ════════════════════════════════════════════════════════════════
//  „ИЗНЕНАДАТА“: Mashup рулетка + колелото на Camelot
//  • Рулетка: бекендът сравнява ВСИЧКИ двойки песни и избира случайна
//    двойка над минималния резултат (GET /api/match/random)
//  • Ръчно сравнение: избираш две песни (GET /api/match/compare)
// ════════════════════════════════════════════════════════════════
import CasinoRoundedIcon from '@mui/icons-material/CasinoRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Autocomplete,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  TextField,
} from '@mui/material';
import { useState } from 'react';
import { ErrorState } from '../components/common/ErrorState';
import { LoadingState } from '../components/common/LoadingState';
import { PageHeader } from '../components/common/PageHeader';
import { CamelotWheel } from '../components/match/CamelotWheel';
import { MatchResult } from '../components/match/MatchResult';
import { useCompareTracks } from '../hooks/match/useCompareTracks';
import { useGetRandomMatch } from '../hooks/match/useGetRandomMatch';
import { useGetTracks } from '../hooks/tracks/useGetTracks';
import type { Track } from '../types/track';
import { GENRES } from '../utils/constants';

function TrackSelect({ label, value, onChange, tracks }: { label: string; value: Track | null; onChange: (t: Track | null) => void; tracks: Track[] }) {
  return (
    <Autocomplete
      size="small"
      options={tracks}
      value={value}
      onChange={(_, t) => onChange(t)}
      getOptionLabel={(t) => `${t.artist} – ${t.title} (${t.camelotKey}, ${t.bpm})`}
      isOptionEqualToValue={(a, b) => a.id === b.id}
      renderInput={(params) => <TextField {...params} label={label} />}
      className="flex-1"
    />
  );
}

export default function MatchPage() {
  // ── Рулетка ──
  const [genre, setGenre] = useState('');
  const [minScore, setMinScore] = useState(75);
  const [spin, setSpin] = useState(0);
  const random = useGetRandomMatch({ genre, minScore, spin });

  // ── Ръчно сравнение ──
  const library = useGetTracks({ sort: 'artist', order: 'asc' });
  const [manualA, setManualA] = useState<Track | null>(null);
  const [manualB, setManualB] = useState<Track | null>(null);
  const compare = useCompareTracks(manualA?.id, manualB?.id);

  // Колелото показва ръчното сравнение, ако има такова, иначе рулетката
  const shown = (manualA && manualB ? compare.data : undefined) ?? random.data;
  const wheelKeyA = manualA?.camelotKey ?? shown?.trackA.camelotKey;
  const wheelKeyB = manualB?.camelotKey ?? shown?.trackB.camelotKey;

  return (
    <>
      <PageHeader
        eyebrow="Изненадата 🎲"
        title="Mashup рулетка"
        subtitle="DJ-ите миксират по колелото на Camelot: песни със съседни ключове и близко темпо звучат добре заедно. Завърти рулетката и тя ще намери двойка от библиотеката ти."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
        {/* Колелото */}
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-line bg-panel/70 p-5">
          <CamelotWheel
            keyA={wheelKeyA}
            keyB={wheelKeyB}
            rotation={spin * 720}
            centerText={random.isFetching ? '…' : shown ? String(shown.compatibility.total) : '?'}
            centerSubtext={shown ? 'точки' : 'завърти'}
          />
          <div className="flex flex-wrap justify-center gap-4 text-xs text-zinc-400">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm border-2 border-deck-a" /> ключ на дек A</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm border-2 border-deck-b" /> ключ на дек B</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-white/40" /> съвместими с A</span>
          </div>
        </div>

        {/* Контроли + резултат */}
        <div className="space-y-6">
          <section className="space-y-4 rounded-3xl border border-line bg-panel/70 p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormControl size="small">
                <InputLabel id="roulette-genre">Жанр</InputLabel>
                <Select labelId="roulette-genre" label="Жанр" value={genre} onChange={(e) => setGenre(e.target.value)}>
                  <MenuItem value="">Всички жанрове</MenuItem>
                  {GENRES.map((g) => (
                    <MenuItem key={g.value} value={g.value}>
                      {g.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <div>
                <p className="text-sm text-zinc-300">
                  Минимален резултат: <span className="font-mono text-white">{minScore}</span>
                </p>
                <Slider value={minScore} min={0} max={100} step={5} onChange={(_, v) => setMinScore(v as number)} aria-label="Минимален резултат" />
              </div>
            </div>
            <Button
              fullWidth
              size="large"
              variant="contained"
              startIcon={<CasinoRoundedIcon />}
              onClick={() => {
                setManualA(null);
                setManualB(null);
                setSpin((s) => s + 1);
              }}
              disabled={random.isFetching}
              className="bg-gradient-to-r from-deck-a to-deck-b py-3 font-display text-ink"
            >
              {random.isFetching ? 'Въртя…' : spin === 0 ? 'Завърти рулетката' : 'Завърти пак'}
            </Button>
          </section>

          {random.isError && <ErrorState error={random.error} title="Рулетката не намери двойка" />}

          {manualA && manualB ? (
            <>
              {compare.isPending && <LoadingState compact label="Сравнявам…" />}
              {compare.isError && <ErrorState error={compare.error} />}
              {compare.data && <MatchResult match={compare.data} />}
            </>
          ) : (
            random.data && (
              <MatchResult
                match={random.data}
                footnote={`Избрана на случаен принцип от ${random.data.candidates} подходящи двойки`}
              />
            )
          )}

          <section className="space-y-3 rounded-3xl border border-line bg-panel/70 p-5">
            <h2 className="font-display text-base text-white">Или сравни две конкретни песни</h2>
            {library.isError && <ErrorState error={library.error} onRetry={() => library.refetch()} />}
            <div className="flex flex-col gap-3 md:flex-row">
              <TrackSelect label="Песен A" value={manualA} onChange={setManualA} tracks={library.data ?? []} />
              <TrackSelect label="Песен B" value={manualB} onChange={setManualB} tracks={library.data ?? []} />
            </div>
          </section>

          <Accordion disableGutters className="rounded-2xl border border-line before:hidden">
            <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
              <span className="font-semibold">Как се смята резултатът?</span>
            </AccordionSummary>
            <AccordionDetails className="space-y-2 text-sm text-zinc-300">
              <p>
                <b>Тоналност (50%)</b> – по колелото на Camelot. Еднакъв ключ = 100, съсед (±1) = 90, паралелен
                мажор/минор = 85, ±2 позиции („energy boost“) = 65, всичко друго – по-малко.
              </p>
              <p>
                <b>Темпо (35%)</b> – колкото по-близки BPM, толкова по-добре. Отчита се и half/double time: 85 и 170 BPM
                се броят за едно и също темпо.
              </p>
              <p>
                <b>Енергия (15%)</b> – близка енергия (1–10) значи плавен преход.
              </p>
              <p className="text-zinc-500">Логиката е в server/src/utils/camelot.js.</p>
            </AccordionDetails>
          </Accordion>
        </div>
      </div>
    </>
  );
}
