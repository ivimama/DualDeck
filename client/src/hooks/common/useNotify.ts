import { useContext } from 'react';
import { NotificationContext, type Notify } from '../../context/notificationContext';

/** Показва известие долу на екрана: notify('Запазено!') или notify('Грешка', 'error') */
export function useNotify(): Notify {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotify трябва да се ползва вътре в <NotificationProvider>');
  return ctx;
}
