import React, { useEffect, useState } from 'react';
import type { AdminActionPage } from '../types';
import { fetchWithAuth } from '../services/api';
import { Pagination } from './Pagination';

const ACTION_LABEL = {
  create: 'Agregó',
  update: 'Modificó',
  disable: 'Deshabilitó',
  enable: 'Habilitó',
  reset_password: 'Cambió la contraseña de',
};
const ENTITY_LABEL = { service: 'el servicio', pack: 'el pack', user: 'la cuenta' };

const FIELD_LABEL: Record<string, string> = {
  slug: 'Slug',
  name: 'Nombre',
  description: 'Descripción',
  targetUrl: 'Dirección',
  costPerCall: 'Costo por uso',
  credits: 'Créditos',
  amount: 'Precio',
  enabled: 'Habilitado',
  keysRevokeAt: 'Revocación de claves',
};

const formatValue = (field: string, value: unknown): string => {
  if (value === undefined || value === null || value === '') return 'vacío';
  if (field === 'amount') return `$ ${(Number(value) / 100).toLocaleString('es-AR')}`;
  if (field === 'keysRevokeAt') return new Date(String(value)).toLocaleString('es-AR', { hourCycle: 'h23' });
  if (typeof value === 'boolean') return value ? 'sí' : 'no';
  return String(value);
};

interface AdminHistoryProps {
  version: number; // cambia cada vez que se guarda algo
}

export const AdminHistory: React.FC<AdminHistoryProps> = ({ version }) => {
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminActionPage | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let current = true;

    fetchWithAuth(`/admin/actions?page=${page}`)
      .then((result: AdminActionPage) => {
        if (!current) return; // ya se pidió otra cosa: esta respuesta quedó vieja
        setData(result);
        setError(null);
      })
      .catch((err: Error) => {
        if (current) setError(err.message);
      });

    return () => {
      current = false;
    };
  }, [page, version]);

  return (
    <section>
      <h2 className="text-lg font-semibold text-white mb-4">Historial de cambios</h2>
      {error && <p role="alert" className="mb-4 text-sm text-rose-400">{error}</p>}
      {data?.items.length === 0 && <p className="text-sm text-slate-500">Todavía no hay cambios.</p>}

      <ul className="space-y-3">
        {data?.items.map((item) => (
          <li key={item._id} className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-sm">
            <p className="text-white">
              {ACTION_LABEL[item.action]} {ENTITY_LABEL[item.entity]} <strong>{item.entityName}</strong>
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {item.adminEmail}, {new Date(item.createdAt).toLocaleString('es-AR', { hourCycle: 'h23' })}
            </p>
            <ul className="mt-2 text-xs text-slate-300 space-y-1">
              {item.changes.map(({ field, from, to }) => (
                <li key={field}>
                  {FIELD_LABEL[field] ?? field}:{' '}
                  {item.action !== 'create' && <s className="text-slate-500">{formatValue(field, from)}</s>}{' '}
                  {formatValue(field, to)}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      {data && <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />}
    </section>
  );
};