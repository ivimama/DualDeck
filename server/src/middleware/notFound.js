// Хваща всички заявки към несъществуващи адреси под /api.
export function notFoundHandler(req, res) {
  res.status(404).json({ message: `Няма такъв адрес: ${req.method} ${req.originalUrl}` });
}
