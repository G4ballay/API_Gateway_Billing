import express from 'express';

const app = express();
const WEIGHTS = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

const isValidCuit = (cuit: string): boolean => {
  if (!/^\d{11}$/.test(cuit)) return false;

  // Cada uno de los primeros 10 dígitos se multiplica por su peso
  const sum = WEIGHTS.reduce((total, weight, i) => total + weight * Number(cuit[i]), 0);
  const checkDigit = (11 - (sum % 11)) % 11;

  return checkDigit === Number(cuit[10]); // si da 10, nunca coincide
};

app.get('/validar/:cuit', (req, res) => {
  const cuit = req.params.cuit.replace(/-/g, '');
  res.json({ cuit, valid: isValidCuit(cuit) });
});

app.listen(4102, '127.0.0.1', () => console.log('cuit en el puerto 4102'));