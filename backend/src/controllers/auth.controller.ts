import { Request, Response } from 'express';
import { matchedData } from 'express-validator';
import { AuthService } from '../services/auth.service.js';
import { PasswordService } from '../services/password.service.js';
import { errorText } from '../utils/error.utils.js';
import { logger } from '../config/logger.js';

export class AuthController {
  constructor(
    private readonly authService = new AuthService(),
    private readonly passwordService = new PasswordService()
  ) {}

  async register(req: Request, res: Response): Promise<void> {
    const session = await this.authService.register(matchedData(req));
    res.status(201).json({ message: 'Usuario registrado exitosamente', ...session });
  }

  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = matchedData(req);
    res.json({ message: 'Login exitoso', ...(await this.authService.login(email, password)) });
  }

  forgotPassword(req: Request, res: Response): void {
    const { email } = matchedData(req);

    // Sin await: si esperara, la demora del mail delataría qué emails tienen cuenta
    this.passwordService.requestReset(email).catch((error) => {
      logger.error({ err: error }, 'Contraseña olvidada')
    });

    res.json({ message: 'Si hay una cuenta con ese email, te mandamos un link para elegir otra contraseña' });
  }

  async resetPassword(req: Request, res: Response): Promise<void> {
    const { token, password } = matchedData(req);
    await this.passwordService.resetPassword(token, password);
    res.json({ message: 'Contraseña cambiada. Ya podés iniciar sesión' });
  }
}
