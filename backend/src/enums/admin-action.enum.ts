export const AdminActionType = {
  CREATE: 'create',
  UPDATE: 'update',
  DISABLE: 'disable',
  ENABLE: 'enable',
  RESET_PASSWORD: 'reset_password',
} as const;
export type AdminActionType = (typeof AdminActionType)[keyof typeof AdminActionType];

export const AdminEntity = { SERVICE: 'service', PACK: 'pack', USER: 'user' } as const;
export type AdminEntity = (typeof AdminEntity)[keyof typeof AdminEntity];
