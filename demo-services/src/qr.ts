import express from 'express';
import QRCode from 'qrcode';

const app = express();

app.get('/generar', async (req, res) => {
  const { text } = req.query;

  if (typeof text !== 'string' || !text || text.length > 500) {
    res.status(400).json({ error: 'Mandá ?text= con 1 a 500 caracteres' });
    return;
  }

  res.type('png').send(await QRCode.toBuffer(text));
});

app.listen(4103, '127.0.0.1', () => console.log('qr en el puerto 4103'));