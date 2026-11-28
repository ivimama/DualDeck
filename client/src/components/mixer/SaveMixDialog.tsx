// Диалог за запазване на микс: име, описание, оценка (MUI Rating).
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Rating, TextField } from '@mui/material';
import { useState, type FormEvent } from 'react';
import { getErrorMessage } from '../../api/getErrorMessage';

export interface SaveMixValues {
  name: string;
  description: string;
  rating: number | null;
}

interface SaveMixDialogProps {
  initial: SaveMixValues;
  isUpdate: boolean;
  saving: boolean;
  error: unknown;
  onSubmit: (values: SaveMixValues) => void;
  onClose: () => void;
}

export function SaveMixDialog({ initial, isUpdate, saving, error, onSubmit, onClose }: SaveMixDialogProps) {
  const [values, setValues] = useState(initial);
  const [nameError, setNameError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!values.name.trim()) {
      setNameError('Дай име на микса');
      return;
    }
    onSubmit({ ...values, name: values.name.trim() });
  };

  return (
    <Dialog open onClose={saving ? undefined : onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle className="font-display">{isUpdate ? 'Обнови микса' : 'Запази микса'}</DialogTitle>
        <DialogContent className="space-y-4">
          <p className="text-sm text-zinc-400">
            Запазват се двете песни, кросфейдърът, силата на звука и старт точките на двата дека.
          </p>
          <TextField
            label="Име"
            fullWidth
            required
            autoFocus
            value={values.name}
            onChange={(e) => {
              setValues({ ...values, name: e.target.value });
              setNameError('');
            }}
            error={Boolean(nameError)}
            helperText={nameError}
            slotProps={{ htmlInput: { maxLength: 120 } }}
          />
          <TextField
            label="Описание"
            fullWidth
            multiline
            minRows={2}
            value={values.description}
            onChange={(e) => setValues({ ...values, description: e.target.value })}
          />
          <div className="flex items-center gap-3">
            <span className="text-sm text-zinc-300">Оценка:</span>
            <Rating value={values.rating} onChange={(_, v) => setValues({ ...values, rating: v })} />
          </div>
          {Boolean(error) && <Alert severity="error">{getErrorMessage(error)}</Alert>}
        </DialogContent>
        <DialogActions className="px-6 pb-4">
          <Button onClick={onClose} color="inherit" disabled={saving}>
            Отказ
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? 'Запазване…' : isUpdate ? 'Обнови' : 'Запази'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
