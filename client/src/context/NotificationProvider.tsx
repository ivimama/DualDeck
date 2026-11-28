// Глобални известия („Песента е добавена“, „Грешка…“) чрез MUI Snackbar.
// Всеки компонент вика: const notify = useNotify(); notify('Текст', 'success');
import { Alert, Snackbar, type AlertColor } from '@mui/material';
import { useCallback, useState, type ReactNode } from 'react';
import { NotificationContext, type Notify } from './notificationContext';

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; message: string; severity: AlertColor; key: number }>({
    open: false,
    message: '',
    severity: 'success',
    key: 0,
  });

  const notify = useCallback<Notify>((message, severity = 'success') => {
    setState((s) => ({ open: true, message, severity, key: s.key + 1 }));
  }, []);

  const handleClose = () => setState((s) => ({ ...s, open: false }));

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      <Snackbar
        key={state.key}
        open={state.open}
        autoHideDuration={4000}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleClose} severity={state.severity} variant="filled" className="w-full">
          {state.message}
        </Alert>
      </Snackbar>
    </NotificationContext.Provider>
  );
}
