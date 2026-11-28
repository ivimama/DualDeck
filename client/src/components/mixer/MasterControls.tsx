// Общите бутони: пусни двете, пауза на двете, синхронен старт, запази.
import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import { Button, Tooltip } from '@mui/material';

interface MasterControlsProps {
  canPlay: boolean;
  canSave: boolean;
  saveHint?: string;
  onPlayBoth: () => void;
  onPauseBoth: () => void;
  onSyncStart: () => void;
  onSave: () => void;
}

export function MasterControls({ canPlay, canSave, saveHint, onPlayBoth, onPauseBoth, onSyncStart, onSave }: MasterControlsProps) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <Button
        variant="contained"
        size="large"
        startIcon={<PlayArrowRoundedIcon />}
        disabled={!canPlay}
        onClick={onPlayBoth}
        className="bg-gradient-to-r from-deck-a to-deck-b text-ink"
      >
        Пусни двете
      </Button>
      <Button variant="outlined" size="large" color="inherit" startIcon={<PauseRoundedIcon />} disabled={!canPlay} onClick={onPauseBoth}>
        Пауза
      </Button>
      <Tooltip title="Връща двата дека на старт точките им и ги пуска заедно">
        <span className="grid">
          <Button variant="outlined" size="large" color="inherit" startIcon={<RestartAltRoundedIcon />} disabled={!canPlay} onClick={onSyncStart}>
            Синхронно
          </Button>
        </span>
      </Tooltip>
      <Tooltip title={saveHint ?? ''}>
        <span className="grid">
          <Button variant="outlined" size="large" startIcon={<SaveRoundedIcon />} disabled={!canSave} onClick={onSave}>
            Запази
          </Button>
        </span>
      </Tooltip>
    </div>
  );
}
