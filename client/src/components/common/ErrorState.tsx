import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import { Alert, AlertTitle, Button } from '@mui/material';
import { getErrorMessage } from '../../api/getErrorMessage';

interface ErrorStateProps {
  error: unknown;
  title?: string;
  onRetry?: () => void;
}

/** Разбираемо съобщение за грешка + бутон „Опитай пак“. */
export function ErrorState({ error, title = 'Нещо се обърка', onRetry }: ErrorStateProps) {
  return (
    <Alert
      severity="error"
      variant="outlined"
      className="my-4"
      action={
        onRetry && (
          <Button color="inherit" size="small" startIcon={<RefreshRoundedIcon />} onClick={onRetry}>
            Опитай пак
          </Button>
        )
      }
    >
      <AlertTitle>{title}</AlertTitle>
      {getErrorMessage(error)}
    </Alert>
  );
}
