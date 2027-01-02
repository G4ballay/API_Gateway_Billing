import { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import { NotificationService } from '../services/notification.service.js';

export class NotificationController {
  constructor(private readonly notificationService = new NotificationService()) {}

  async list(req: Request, res: Response): Promise<void> {
    res.json(await this.notificationService.list(res.locals.userId, matchedData(req).page));
  }

  async markAsRead(req: Request<{ id: string }>, res: Response): Promise<void> {
    await this.notificationService.markAsRead(res.locals.userId, req.params.id);
    res.json({ message: 'Notificación leída' });
  }

  async markAllAsRead(_req: Request, res: Response): Promise<void> {
    await this.notificationService.markAllAsRead(res.locals.userId);
    res.json({ message: 'Notificaciones leídas' });
  }
}
