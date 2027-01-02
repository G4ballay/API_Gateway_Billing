// Uso: npx tsx src/scripts/probar-limite.ts <clave1> <clave2> ... (todas de texto)
const claves = process.argv.slice(2);

const pedir = async (_: unknown, i: number): Promise<number> => {
  const res = await fetch('http://localhost:4000/gateway/texto/analizar', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': claves[i % claves.length] ?? '' },
    body: JSON.stringify({ text: 'hola mundo' }),
  });
  return res.status;
};

// Manda varios pedidos a la vez y cuenta las respuestas
const rafaga = async (cantidad: number): Promise<Record<number, number>> => {
  const estados = await Promise.all(Array.from({ length: cantidad }, pedir));

  const total: Record<number, number> = {};
  for (const estado of estados) {
    total[estado] = (total[estado] ?? 0) + 1;
  }
  return total;
};

const probar = async (): Promise<void> => {
  console.log('Balde lleno:', await rafaga(40));
  await new Promise((resolve) => setTimeout(resolve, 3000));
  console.log('3 segundos después:', await rafaga(40));
};

probar();
