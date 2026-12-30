import React, { useEffect, useState } from 'react';
import type { ApiKey, Service, UsagePage } from '../types';
import { fetchWithAuth } from '../services/api';
import { Pagination } from './Pagination';

const STATUS_LABEL = {
  pending: 'En curso',
  charged: 'Cobrado',
  refunded: 'Reintegrado',
};

const FIELD =
  'px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-sm text-slate-300 focus:outline-none focus:border-red-500 [color-scheme:dark]';

const NO_FILTERS = { day: '', serviceSlug: '', apiKeyId: '' };
const FIRST_PAGE = { ...NO_FILTERS, page: 1 };

// Convierte lo elegido en ?page=2&serviceSlug=qr...
const toQueryString = ({ day, serviceSlug, apiKeyId, page }: typeof FIRST_PAGE): string => {
  const params = new URLSearchParams({ page: String(page) });
  if (serviceSlug) params.set('serviceSlug', serviceSlug);
  if (apiKeyId) params.set('apiKeyId', apiKeyId);

  if (day) {
    // Sin Z al final: medianoche en la hora de quien mira, no en UTC
    const from = new Date(`${day}T00:00:00`);
    const to = new Date(from);
    to.setDate(to.getDate() + 1);
    params.set('from', from.toISOString());
    params.set('to', to.toISOString());
  }

  return params.toString();
};

interface UsageHistoryProps {
  services: Service[];
  keys: ApiKey[];
  onRefresh: () => Promise<void>; // vuelve a pedir el saldo
}

export const UsageHistory: React.FC<UsageHistoryProps> = ({ services, keys, onRefresh }) => {
  const [query, setQuery] = useState(FIRST_PAGE);
  const [data, setData] = useState<UsagePage | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Cada vez que cambia la página o un filtro, pide de nuevo
  useEffect(() => {
    let current = true;

    fetchWithAuth(`/usage?${toQueryString(query)}`)
      .then((page: UsagePage) => {
        if (!current) return; // ya se pidió otra cosa: esta respuesta quedó vieja
        setData(page);
        setError(null);
      })
      .catch((err: Error) => {
        if (current) setError(err.message);
      });

    return () => {
      current = false;
    };
  }, [query]);

  // Cambiar un filtro vuelve siempre a la página 1
  const handleFilter = (change: Partial<typeof NO_FILTERS>) =>
    setQuery((prev) => ({ ...prev, ...change, page: 1 }));

  const handleRefresh = () => {
    setQuery((prev) => ({ ...prev })); // un objeto nuevo hace que el efecto corra otra vez
    onRefresh().catch((err: Error) => setError(err.message));
  };

  const hasFilters = Boolean(query.day || query.serviceSlug || query.apiKeyId);
  const keyName = (id: string) => keys.find((key) => key._id === id)?.name ?? '-';

  return (
    <section className="mt-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">Historial de gastos</h2>
        <button
          onClick={handleRefresh}
          className="text-xs text-slate-400 hover:text-white transition-colors"
        >
          Actualizar
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <input
          type="date"
          aria-label="Día"
          value={query.day}
          onChange={(e) => handleFilter({ day: e.target.value })}
          className={FIELD}
        />
        <select
          aria-label="Servicio"
          value={query.serviceSlug}
          onChange={(e) => handleFilter({ serviceSlug: e.target.value })}
          className={FIELD}
        >
          <option value="">Todos los servicios</option>
          {services.map((service) => (
            <option key={service.slug} value={service.slug}>
              {service.name}
            </option>
          ))}
        </select>
        <select
          aria-label="API Key"
          value={query.apiKeyId}
          onChange={(e) => handleFilter({ apiKeyId: e.target.value })}
          className={FIELD}
        >
          <option value="">Todas las claves</option>
          {keys.map((key) => (
            <option key={key._id} value={key._id}>
              {key.name} ({key.keyPrefix}...)
            </option>
          ))}
        </select>
        {hasFilters && (
          <button
            onClick={() => setQuery(FIRST_PAGE)}
            className="text-xs text-slate-400 hover:text-white transition-colors"
          >
            Limpiar filtros
          </button>
        )}
        {data && (
          <span className="ml-auto text-xs text-slate-500">
            {data.total} {data.total === 1 ? 'gasto' : 'gastos'}
          </span>
        )}
      </div>

      {error && <p className="mb-4 text-sm text-rose-400">{error}</p>}

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-300">
          <thead className="bg-slate-950/50 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-800">
            <tr>
              <th className="px-6 py-4">Fecha</th>
              <th className="px-6 py-4">Servicio</th>
              <th className="px-6 py-4">API Key</th>
              <th className="px-6 py-4">Estado</th>
              <th className="px-6 py-4 text-right">Créditos</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {!data || data.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                  {!data
                    ? 'Cargando...'
                    : hasFilters
                      ? 'No hay gastos con esos filtros.'
                      : 'Todavía no gastaste créditos.'}
                </td>
              </tr>
            ) : (
              data.items.map((item) => (
                <tr key={item._id}>
                  <td className="px-6 py-4 text-xs text-slate-400">
                    {new Date(item.createdAt).toLocaleString('es-AR', { hourCycle: 'h23' })}
                  </td>
                  <td className="px-6 py-4 text-white">{item.serviceSlug}</td>
                  <td className="px-6 py-4 text-xs text-slate-400">{keyName(item.apiKeyId)}</td>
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

      {data && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          onChange={(page) => setQuery((prev) => ({ ...prev, page }))}
        />
      )}
    </section>
  );
};