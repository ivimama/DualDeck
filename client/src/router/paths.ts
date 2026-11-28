// Всички адреси на едно място – ако сменим URL, сменяме го само тук.
export const paths = {
  home: '/',
  library: '/library',
  track: (id: number | string = ':id') => `/tracks/${id}`,
  mixer: (deck?: { a?: number; b?: number }) => {
    const params = new URLSearchParams();
    if (deck?.a) params.set('a', String(deck.a));
    if (deck?.b) params.set('b', String(deck.b));
    const qs = params.toString();
    return qs ? `/mixer?${qs}` : '/mixer';
  },
  mix: (id: number | string = ':mixId') => `/mixer/${id}`,
  mixes: '/mixes',
  match: '/match',
};
