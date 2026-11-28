// Конфигурация на Express приложението (без да го стартира).
// Разделено е от index.js, за да може лесно да се тества.
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFoundHandler } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

app.use(cors({ origin: env.clientUrl }));  // позволява заявки от фронтенда
app.use(express.json());                    // парсва JSON тялото → req.body
app.use(morgan('dev'));                     // лог на всяка заявка в терминала

app.get('/', (_req, res) => {
  res.json({ name: 'DualDeck API', docs: 'Всички адреси започват с /api, напр. /api/tracks' });
});

app.use('/api', apiRoutes);

app.use(notFoundHandler);  // 404 – трябва да е СЛЕД всички routes
app.use(errorHandler);     // грешки – винаги последен
