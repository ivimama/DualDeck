// Карта на запазен микс: двете обложки, име, оценка, пускания, резултат.
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import HeadphonesRoundedIcon from '@mui/icons-material/HeadphonesRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import { Button, Card, CardActions, CardContent, Chip, IconButton, Rating, Tooltip } from '@mui/material';
import { Link } from 'react-router';
import { paths } from '../../router/paths';
import type { Mix } from '../../types/mix';
import { scoreVerdict } from '../../utils/camelot';
import { DECK_COLORS } from '../../utils/constants';
import { formatDate } from '../../utils/format';
import { thumbnailUrl } from '../../utils/youtube';

interface MixCardProps {
  mix: Mix;
  onDelete: (mix: Mix) => void;
}

export function MixCard({ mix, onDelete }: MixCardProps) {
  const verdict = scoreVerdict(mix.compatibility.total);

  return (
    <Card className="flex h-full flex-col">
      <Link to={paths.mix(mix.id)} className="relative block aspect-[16/7] overflow-hidden" aria-label={`Отвори ${mix.name}`}>
        {/* Двете обложки, срязани диагонално */}
        <img src={thumbnailUrl(mix.trackA.youtubeId, 'hq')} alt="" className="absolute inset-0 h-full w-full object-cover [clip-path:polygon(0_0,62%_0,38%_100%,0_100%)]" />
        <img src={thumbnailUrl(mix.trackB.youtubeId, 'hq')} alt="" className="absolute inset-0 h-full w-full object-cover [clip-path:polygon(62%_0,100%_0,100%_100%,38%_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-panel via-transparent" />
        <Chip
          size="small"
          label={`${mix.compatibility.total} · ${verdict.label}`}
          className="absolute right-2 top-2 backdrop-blur"
          sx={{ backgroundColor: 'rgba(11,11,16,.75)', color: verdict.color }}
        />
      </Link>

      <CardContent className="flex-1 space-y-2">
        <h3 className="font-display text-lg leading-tight text-white">{mix.name}</h3>
        <div className="space-y-0.5 text-sm">
          <p className="truncate">
            <span className="mr-2 font-mono text-xs font-bold" style={{ color: DECK_COLORS.a }}>A</span>
            {mix.trackA.artist} – {mix.trackA.title}
          </p>
          <p className="truncate">
            <span className="mr-2 font-mono text-xs font-bold" style={{ color: DECK_COLORS.b }}>B</span>
            {mix.trackB.artist} – {mix.trackB.title}
          </p>
        </div>
        {mix.description && <p className="line-clamp-2 text-sm text-zinc-400">{mix.description}</p>}
        <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-zinc-400">
          <Rating value={mix.rating} readOnly size="small" />
          <span className="flex items-center gap-1">
            <HeadphonesRoundedIcon fontSize="inherit" /> {mix.playCount}
          </span>
          <span>{formatDate(mix.createdAt)}</span>
        </div>
      </CardContent>

      <CardActions className="justify-between border-t border-line">
        <Button component={Link} to={paths.mix(mix.id)} startIcon={<PlayArrowRoundedIcon />}>
          Отвори в миксера
        </Button>
        <Tooltip title="Изтрий микса">
          <IconButton onClick={() => onDelete(mix)} aria-label="Изтрий микса" className="hover:text-red-400">
            <DeleteOutlineRoundedIcon />
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );
}
