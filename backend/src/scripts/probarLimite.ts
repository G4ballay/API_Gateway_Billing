// Uso: npx tsx src/scripts/probarLimite.ts <clave1> <clave2> ... (todas de texto)
const claves = process.argv.slice(2);

const pedir = async (_: unknown, i: number): Promise<number> => {
  const res = await fetch('http://localhost:4000/gateway/texto/analizar', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': claves[i % claves.length] ?? '' },
    body: JSON.stringify({ text: 'hola mundo' }),
  });
  return res.status;
};

const probar = async (): Promise<void> => {
  // Los 70 salen a la vez, para probar también la concurrencia
  const estados = await Promise.all(Array.from({ length: 70 }, pedir));

  const total: Record<number, number> = {};
  for (const estado of estados) {
    total[estado] = (total[estado] ?? 0) + 1;
  }
  console.log(total);
};

probar();