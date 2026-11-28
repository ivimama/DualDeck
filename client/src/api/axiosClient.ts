// Единствената Axios инстанция в приложението.
// Всички hooks в src/hooks/ ползват нея – baseURL се сменя само тук.
import axios from 'axios';

export const http = axios.create({
  // '/api' → Vite го препраща към http://localhost:4000/api (виж vite.config.ts)
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});
