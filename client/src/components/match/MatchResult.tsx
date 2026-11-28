// Резултат от рулетката / ръчното сравнение: двете песни + оценка + бутон към миксера.
import AlbumRoundedIcon from '@mui/icons-material/AlbumRounded';
import { Button, Card, CardContent, Chip } from '@mui/material';
import { Link, useNavigate } from 'react-router';
import { paths } from '../../router/paths';
import type { PairMatch } from '../../types/match';
import type { Track } from '../../types/track';
import { RELATION_INFO, scoreVerdict } from '../../utils/camelot';
import { DECK_COLORS } from '../../utils/constants';
import { thumbnailUrl } from '../../utils/youtube';
import { BpmTag, KeyChip } from '../tracks/TrackChips';
import { ScoreBreakdown } from './ScoreBreakdown';
import { ScoreGauge } from './ScoreGauge';

function TrackMini({ track, side }: { track: Track; side: 'a' | 'b' }) {
  const color = DECK_COLORS[side];
  return (
    <Link
      to={paths.track(track.id)}
      className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl border bg-black/20 p-2 transition hover:bg-white/5"
      style={{ borderColor: `${color}55` }}
    >
      <img src={thumbnailUrl(track.youtubeId)} alt="" className="h-14 w-24 shrink-0 rounded-lg object-cover" />
      <div className="min-w-0">
        <div className="font-mono text-[10px] font-bold uppercase" style={{ color }}>
          Дек {side.toUpperCase()}
        </div>
        <div className="truncate font-semibold text-white">{track.title}</div>
        <div className="truncate text-xs text-zinc-400">{track.artist}</div>
        <div className="mt-1 flex items-center gap-2">
          <BpmTag bpm={track.bpm} />
          <KeyChip camelotKey={track.camelotKey} />
        </div>
      </div>
    </Link>
  );
}

export function MatchResult({ match, footnote }: { match: PairMatch; footnote?: string }) {
  const navigate = useNavigate();
  const { trackA, trackB, compatibility } = match;
  const verdict = scoreVerdict(compatibility.total);
  const relation = RELATION_INFO[compatibility.relation];

  return (
    <Card>
      <CardContent className="space-y-5">
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <TrackMini track={trackA} side="a" />
          <span className="self-center font-display text-xl text-zinc-500">×</span>
          <TrackMini track={trackB} side="b" />
        </div>

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <ScoreGauge score={compatibility.total} size={110} />
          <div className="flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-xl" style={{ color: verdict.color }}>
                {verdict.label}
              </span>
              <Chip size="small" variant="outlined" label={relation.label} />
            </div>
            <p className="text-sm text-zinc-400">{relation.description}</p>
            <ScoreBreakdown compatibility={compatibility} />
          </div>
        </div>

        <div className="flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          {footnote ? <span className="text-xs text-zinc-500">{footnote}</span> : <span />}
          <Button
            variant="contained"
            size="large"
            startIcon={<AlbumRoundedIcon />}
            onClick={() => navigate(paths.mixer({ a: trackA.id, b: trackB.id }))}
          >
            Зареди в миксера
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
