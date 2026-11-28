// Таблица с песни (MUI Table). На малък екран се скролва хоризонтално.
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { useNavigate } from 'react-router';
import { paths } from '../../router/paths';
import type { Track } from '../../types/track';
import { thumbnailUrl } from '../../utils/youtube';
import { FavoriteButton } from './FavoriteButton';
import { TrackActions } from './TrackActions';
import { BpmTag, EnergyMeter, GenreChip, KeyChip, MoodChip } from './TrackChips';

interface TrackTableProps {
  tracks: Track[];
  onEdit: (track: Track) => void;
  onDelete: (track: Track) => void;
}

export function TrackTable({ tracks, onEdit, onDelete }: TrackTableProps) {
  const navigate = useNavigate();

  return (
    <TableContainer className="rounded-2xl border border-line bg-panel">
      <Table size="small" className="min-w-[860px]">
        <TableHead>
          <TableRow>
            <TableCell width={48} />
            <TableCell>Песен</TableCell>
            <TableCell>Жанр</TableCell>
            <TableCell>Настроение</TableCell>
            <TableCell align="right">Темпо</TableCell>
            <TableCell align="center">Ключ</TableCell>
            <TableCell>Енергия</TableCell>
            <TableCell align="right">Действия</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {tracks.map((t) => (
            <TableRow
              key={t.id}
              hover
              className="cursor-pointer"
              onClick={() => navigate(paths.track(t.id))}
            >
              <TableCell>
                <FavoriteButton id={t.id} isFavorite={t.isFavorite} />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3">
                  <img
                    src={thumbnailUrl(t.youtubeId)}
                    alt=""
                    loading="lazy"
                    className="h-10 w-16 shrink-0 rounded-md object-cover"
                  />
                  <div className="min-w-0">
                    <div className="truncate font-semibold text-white">{t.title}</div>
                    <div className="truncate text-xs text-zinc-400">{t.artist}</div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <GenreChip genre={t.genre} />
              </TableCell>
              <TableCell>
                <MoodChip mood={t.mood} />
              </TableCell>
              <TableCell align="right">
                <BpmTag bpm={t.bpm} />
              </TableCell>
              <TableCell align="center">
                <KeyChip camelotKey={t.camelotKey} />
              </TableCell>
              <TableCell>
                <EnergyMeter energy={t.energy} />
              </TableCell>
              <TableCell align="right">
                <TrackActions track={t} onEdit={onEdit} onDelete={onDelete} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
