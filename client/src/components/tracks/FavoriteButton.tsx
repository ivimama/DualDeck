import StarBorderRoundedIcon from '@mui/icons-material/StarBorderRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { IconButton, Tooltip } from '@mui/material';
import { getErrorMessage } from '../../api/getErrorMessage';
import { useNotify } from '../../hooks/common/useNotify';
import { useToggleFavorite } from '../../hooks/tracks/useToggleFavorite';

/** Звезда „любима“ – ползва PATCH с оптимистично обновяване. */
export function FavoriteButton({ id, isFavorite, size = 'small' }: { id: number; isFavorite: boolean; size?: 'small' | 'medium' }) {
  const toggle = useToggleFavorite();
  const notify = useNotify();

  return (
    <Tooltip title={isFavorite ? 'Махни от любими' : 'Добави в любими'}>
      <IconButton
        size={size}
        onClick={(e) => {
          e.stopPropagation(); // да не отваря реда/картата
          toggle.mutate(id, { onError: (err) => notify(getErrorMessage(err), 'error') });
        }}
        aria-label={isFavorite ? 'Махни от любими' : 'Добави в любими'}
        className={isFavorite ? 'text-amber-400' : 'text-zinc-500'}
      >
        {isFavorite ? <StarRoundedIcon fontSize="inherit" /> : <StarBorderRoundedIcon fontSize="inherit" />}
      </IconButton>
    </Tooltip>
  );
}
