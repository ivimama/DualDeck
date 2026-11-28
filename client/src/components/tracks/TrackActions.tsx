import AlbumRoundedIcon from '@mui/icons-material/AlbumRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import { IconButton, Tooltip } from '@mui/material';
import { useNavigate } from 'react-router';
import { paths } from '../../router/paths';
import type { Track } from '../../types/track';

interface TrackActionsProps {
  track: Track;
  onEdit: (track: Track) => void;
  onDelete: (track: Track) => void;
}

/** Бутоните до всяка песен: към миксера, редакция, изтриване. */
export function TrackActions({ track, onEdit, onDelete }: TrackActionsProps) {
  const navigate = useNavigate();
  const stop = (fn: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation();
    fn();
  };

  return (
    <div className="flex items-center justify-end">
      <Tooltip title="Зареди в миксера (дек A)">
        <IconButton size="small" onClick={stop(() => navigate(paths.mixer({ a: track.id })))} aria-label="Зареди в миксера">
          <AlbumRoundedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Редактирай">
        <IconButton size="small" onClick={stop(() => onEdit(track))} aria-label="Редактирай">
          <EditRoundedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Изтрий">
        <IconButton size="small" onClick={stop(() => onDelete(track))} aria-label="Изтрий" className="hover:text-red-400">
          <DeleteOutlineRoundedIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </div>
  );
}
