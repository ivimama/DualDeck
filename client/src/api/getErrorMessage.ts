import axios from 'axios';

interface ApiErrorBody {
  message?: string;
  details?: Record<string, string>;
}

/** Превръща всяка грешка (Axios, мрежа, JS) в разбираемо съобщение на български. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (error.code === 'ECONNABORTED') return 'Сървърът не отговори навреме. Опитай отново.';
    if (!error.response) {
      return 'Няма връзка със сървъра. Стартиран ли е бекендът (npm run dev в папка server)?';
    }
    // Vite проксито връща 500/502/504 без JSON, когато бекендът е спрял
    if (error.response.status >= 500 && !error.response.data?.message) {
      return 'Бекендът не отговаря. Провери терминала, в който върви сървърът.';
    }
    return error.response.data?.message ?? `Грешка ${error.response.status}`;
  }
  if (error instanceof Error) return error.message;
  return 'Възникна неочаквана грешка.';
}

/** Грешките по полета (400 от валидацията на бекенда), ако има такива. */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (axios.isAxiosError<ApiErrorBody>(error)) return error.response?.data?.details ?? {};
  return {};
}

export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}
