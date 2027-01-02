import bcrypt from 'bcryptjs';
import { Role } from '../enums/role.enum.js';
import { Data } from './data.js';

export class User {
  readonly _id!: string;
  readonly email!: string;
  readonly username?: string;
  readonly firstName?: string;
  readonly lastName?: string;
  readonly dni?: string;
  readonly passwordHash!: string;
  readonly sessionVersion!: number;
  readonly creditsBalance!: number;
  readonly role!: Role;
  readonly createdAt!: Date;
  readonly updatedAt!: Date;

  constructor(data: Data<User>) {
    Object.assign(this, data);
  }

  comparePassword(password: string): Promise<boolean> {
    return bcrypt.compare(password, this.passwordHash);
  }

  // Mercado Pago pide estos datos, y las cuentas viejas pueden no tenerlos
  canPay(): boolean {
    return Boolean(this.firstName && this.lastName && this.dni);
  }
}

// Lo que la persona puede cambiar de su cuenta
export interface Profile {
  username: string;
  firstName: string;
  lastName: string;
  dni: string;
}

// Lo que sale por la API: sin passwordHash ni sessionVersion
export type PublicUser = Pick<
  User,
  '_id' | 'email' | 'username' | 'firstName' | 'lastName' | 'dni' | 'creditsBalance' | 'role' | 'updatedAt'
>;
