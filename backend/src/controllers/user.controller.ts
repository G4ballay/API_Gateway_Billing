import { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import { Profile } from '../domain/user.js';
import { UserService } from '../services/user.service.js';

export class UserController {
  constructor(private readonly userService = new UserService()) {}

  async getMe(_req: Request, res: Response): Promise<void> {
    res.json(await this.userService.getProfile(res.locals.userId));
  }

  async updateMe(req: Request, res: Response): Promise<void> {
    const { currentPassword, ...profile } = matchedData<Profile & { email: string; currentPassword: string }>(req);
    res.json(await this.userService.updateProfile(res.locals.userId, profile, currentPassword));
  }
}
