import React, { useEffect, useState } from 'react';
import type { CreatePaymentResponse, CreditPack } from '../types';
import { fetchWithAuth } from '../services/api';

export const BuyCredits: React.FC = () => {
  const [packs, setPacks] = useState<CreditPack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWithAuth('/payments/packs')
      .then(setPacks)
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(() => {
    // Al volver con "atrás", el navegador restaura la página como estaba, con loading en true
    const onPageShow = (event: PageTransitionEvent) => {
        if (event.persisted) setLoading(false);
    };

    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
   }, []);

  const handleBuy = async (packId: string) => {
    setLoading(true);
    setError(null);

    try {
      const res: CreatePaymentResponse = await fetchWithAuth('/payments', {
        method: 'POST',
        body: JSON.stringify({ packId }),
      });
      window.location.assign(res.checkoutUrl); // salimos del panel hacia Mercado Pago
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar el pago');
      setLoading(false);
    }
  };

  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold text-white mb-4">Recargar créditos</h2>
      {error && <p className="mb-4 text-sm text-rose-400">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {packs.map((pack) => (
          <div key={pack._id} className="p-6 bg-slate-900 border border-slate-800 rounded-xl">
            <p className="text-sm text-slate-400">{pack.name}</p>
            <p className="mt-2 text-2xl font-bold text-white">{pack.credits} créditos</p>
            <button
              onClick={() => handleBuy(pack._id)}
              disabled={loading}
              className="mt-4 w-full py-2 bg-red-600 hover:bg-red-500 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
            >
              Pagar $ {(pack.amount / 100).toLocaleString('es-AR')}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};