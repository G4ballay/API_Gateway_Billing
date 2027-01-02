import { createHash, randomBytes } from 'crypto';

// Se usa al crear la clave y, más adelante, en el gateway para buscarla
export const hashApiKey = (apiKey: string): string => {
  return createHash('sha256').update(apiKey).digest('hex');
};

export const generateApiKey = () => {
  // 32 bytes al azar = 256 bits, escritos con caracteres seguros para una URL
  const apiKey = `agb_${randomBytes(32).toString('base64url')}`;

  return {
    apiKey, // completa: solo viaja en la respuesta de creación
    keyPrefix: apiKey.slice(0, 12), // para reconocerla en la tabla
    keyHash: hashApiKey(apiKey), // lo único que sirve para validarla
  };
};
