import express from 'express';

const app = express();
app.use(express.json());

app.post('/analizar', (req, res) => {
  const text = req.body?.text;

  if (typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'Mandá un campo "text" con contenido' });
    return;
  }

  const words = text.trim().split(/\s+/).length;

  res.json({
    words,
    characters: text.length,
    readingMinutes: Math.ceil(words / 200), // unas 200 palabras por minuto
  });
});

app.listen(4101, '127.0.0.1', () => console.log('texto en el puerto 4101'));