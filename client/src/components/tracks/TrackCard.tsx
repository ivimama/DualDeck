// Карта на песен (MUI Card) – ползва се в изгледа „Карти“ и на мобилен.
import { Card, CardActionArea, CardActions, CardContent, CardMedia } from '@mui/material';
import { Link } from 'react-router';
import { paths } from '../../router/paths';
import type { Track } from '../../types/track';
import { thumbnailUrl } from '../../utils/youtube';
import { FavoriteButton } from './FavoriteButton';
import { TrackActions } from './TrackActions';
import { BpmTag, EnergyMeter, GenreChip, KeyChip, MoodChip } from './TrackChips';

interface TrackCardProps {
  track: Track;
  onEdit: (track: Track) => void;
  onDelete: (track: Track) => void;
}

export function TrackCard({ track, onEdit, onDelete }: TrackCardProps) {
  return (
    <Card className="flex h-full flex-col transition hover:-translate-y-0.5 hover:border-white/20">
      <CardActionArea component={Link} to={paths.track(track.id)} className="flex-1">
        <div className="relative">
          <CardMedia component="img" image={thumbnailUrl(track.youtubeId, 'hq')} alt="" className="aspect-video object-cover" />
          <div className="absolute right-2 top-2">
            <KeyChip camelotKey={track.camelotKey} />
          </div>
        </div>
        <CardContent className="space-y-3">
          <div>
            <h3 className="line-clamp-1 font-semibold text-white">{track.title}</h3>
            <p className="line-clamp-1 text-sm text-zinc-400">{track.artist}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <GenreChip genre={track.genre} />
            <MoodChip mood={track.mood} />
          </div>
          <div className="flex items-center justify-between">
            <BpmTag bpm={track.bpm} />
            <EnergyMeter energy={track.energy} />
          </div>
        </CardContent>
      </CardActionArea>
      <CardActions className="justify-between border-t border-line">
        <FavoriteButton id={track.id} isFavorite={track.isFavorite} />
        <TrackActions track={track} onEdit={onEdit} onDelete={onDelete} />
      </CardActions>
    </Card>
  );
}

/** Грид от карти */
export function TrackCardGrid(props: { tracks: Track[]; onEdit: (t: Track) => void; onDelete: (t: Track) => void }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {props.tracks.map((t) => (
        <TrackCard key={t.id} track={t} onEdit={props.onEdit} onDelete={props.onDelete} />
      ))}
    </div>
  );
}
