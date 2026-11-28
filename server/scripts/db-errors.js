// Превежда най-честите грешки при връзка с PostgreSQL на разбираем език.
export function explainDbError(err) {
  const hints = {
    '28P01': 'Грешна парола или потребител. Провери DB_USER и DB_PASSWORD в server/.env.',
    '3D000': 'Базата не съществува. Пусни първо: npm run db:create',
    '42501': 'Потребителят няма права. Виж раздела „Чести грешки“ в README (GRANT ... ON SCHEMA public).',
    ECONNREFUSED: 'PostgreSQL не отговаря. Пусната ли е услугата? Правилни ли са DB_HOST и DB_PORT?',
    ENOTFOUND: 'Не е намерен хостът от DB_HOST. Обикновено трябва да е localhost.',
  };
  const hint = hints[err.code] ?? '';
  return `${err.message}${hint ? `\n👉 ${hint}` : ''}`;
}
