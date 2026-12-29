import React, { useCallback, useEffect, useState } from 'react';
import type { CreditUsage, UsagePage } from '../types';
import { fetchWithAuth } from '../services/api';

const STATUS_LABEL = {
  pending: 'En curso',
  charged: 'Cobrado',
  refunded: 'Reintegrado',
};

interface UsageHistoryProps {
  onRefresh: () => Promise<void>; // vuelve a pedir el saldo
}

export const UsageHistory: React.FC<UsageHistoryProps> = ({ onRefresh }) => {
  const [items, setItems] = useState<CreditUsage[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Sin cursor trae la primera página; con cursor, agrega la siguiente
  const load = useCallback(
    (cursor?: string): Promise<void> =>
      fetchWithAuth(cursor ? `/usage?before=${cursor}` : '/usage')
        .then((page: UsagePage) => {
          setItems((prev) => (cursor ? [...prev, ...page.items] : page.items));
          setNextCursor(page.nextCursor);
          setError(null);
        })
        .catch((err: Error) => setError(err.message))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const handleMore = (cursor: string) => {
    setLoading(true);
    load(cursor);
  };

  const handleRefresh = () => {
    setLoading(true);
    load();
    onRefresh().catch((err: Error) => setError(err.message));
  };

  return (
    <section className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">Historial de gastos</h2>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="text-xs text-slate-400 hover:text-white transition-colors disabled:opacity-50"
        >
          Actualizar
        </button>
      </div>

      {error && <p className="mb-4 text-sm text-rose-400">{error}</p>}

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/50 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
            <tr>
              <th className="px-6 py-4">Fecha</th>
              <th className="px-6 py-4">Servicio</th>
              <th className="px-6 py-4">Estado</th>
              <th className="px-6 py-4 text-right">Créditos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {items.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                  {loading ? 'Cargando...' : 'Todavía no gastaste créditos.'}
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item._id}>
                  <td className="px-6 py-4 text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleString('es-AR')}
                  </td>
                  <td className="px-6 py-4 text-white">{item.serviceSlug}</td>
                  <td className="px-6 py-4 text-xs">{STATUS_LABEL[item.status]}</td>
                  <td className="px-6 py-4 text-right font-mono">
                    {item.status === 'refunded' ? (
                      <s className="text-slate-500">-{item.credits}</s>
                    ) : (
                      `-${item.credits}`
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {nextCursor && (
        <button
          onClick={() => handleMore(nextCursor)}
          disabled={loading}
          className="mt-4 w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm rounded-lg transition-colors disabled:opacity-50"
        >
          Ver más
        </button>
      )}
    </section>
  );
};