const intentar = async (): Promise<number> => {
  const res = await fetch('http://localhost:4000/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'nadie@ejemplo.com', password: 'incorrecta' }),
  });
  return res.status;
};

Promise.all(Array.from({ length: 10 }, intentar)).then((estados) => console.log(estados));
