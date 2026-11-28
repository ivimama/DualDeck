// Грешка с HTTP статус. Хвърляме я от services/controllers,
// а middleware/errorHandler.js я превръща в JSON отговор.
export class HttpError extends Error {
  /**
   * @param {number} status   HTTP статус (400, 404, 409 ...)
   * @param {string} message  съобщение за потребителя
   * @param {object} [details] допълнителна информация (напр. грешки по полета)
   */
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const notFound = (message = 'Ресурсът не е намерен') => new HttpError(404, message);
